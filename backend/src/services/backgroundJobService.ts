import mongoose from 'mongoose';
import { BackgroundJobModel, IBackgroundJob, JobStatus, JobPriority } from '../models/BackgroundJob.js';
import { AuditService } from './auditService.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export interface IJobOverview {
  worker: {
    status: 'HEALTHY' | 'DEGRADED';
    activeWorkers: number;
    concurrencyLimit: number;
    uptimeSeconds: number;
    lastHeartbeat: Date;
  };
  stats: {
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    dlq: number;
    total: number;
  };
  queues: Array<{
    queue: string;
    pending: number;
    processing: number;
    failed: number;
    dlq: number;
  }>;
}

export class BackgroundJobService {
  private static workerStartTime = Date.now();

  /**
   * Enqueues a new background job with optional idempotency guard
   */
  public static async enqueue(params: {
    queue: string;
    name: string;
    payload?: Record<string, any>;
    priority?: JobPriority;
    maxRetries?: number;
    idempotencyKey?: string;
  }): Promise<IBackgroundJob> {
    const { queue, name, payload = {}, priority = 'MEDIUM', maxRetries = 3, idempotencyKey } = params;

    if (idempotencyKey) {
      const existing = await BackgroundJobModel.findOne({ idempotencyKey });
      if (existing) {
        return existing;
      }
    }

    return BackgroundJobModel.create({
      queue,
      name,
      payload,
      priority,
      maxRetries,
      status: 'PENDING',
      retryCount: 0,
      nextRunAt: new Date(),
      idempotencyKey,
    });
  }

  /**
   * Marks a job as completed
   */
  public static async markCompleted(jobId: string): Promise<IBackgroundJob | null> {
    return BackgroundJobModel.findByIdAndUpdate(
      jobId,
      {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
      { new: true }
    );
  }

  /**
   * Records a job failure, schedules exponential backoff retry, or moves to DLQ
   */
  public static async handleFailure(jobId: string, errorReason: string): Promise<IBackgroundJob | null> {
    const job = await BackgroundJobModel.findById(jobId);
    if (!job) return null;

    const nextRetry = job.retryCount + 1;
    const isExhausted = nextRetry >= job.maxRetries;

    if (isExhausted) {
      // Move to Dead-Letter Queue (DLQ)
      job.status = 'DLQ';
      job.retryCount = nextRetry;
      job.lastFailureReason = errorReason;
      return job.save();
    } else {
      // Exponential backoff: 2^retry * 5 seconds
      const backoffSeconds = Math.pow(2, nextRetry) * 5;
      job.status = 'FAILED';
      job.retryCount = nextRetry;
      job.lastFailureReason = errorReason;
      job.nextRunAt = new Date(Date.now() + backoffSeconds * 1000);
      return job.save();
    }
  }

  /**
   * Admin-initiated retry for a failed or DLQ job
   */
  public static async retryJob(jobId: string, adminUserId?: string): Promise<IBackgroundJob> {
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      const err: any = new Error('Invalid job ID format.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const job = await BackgroundJobModel.findById(jobId);
    if (!job) {
      const err: any = new Error('Job not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    job.status = 'PENDING';
    job.nextRunAt = new Date();
    job.lastFailureReason = undefined;
    await job.save();

    if (adminUserId) {
      await AuditService.log({
        actorId: adminUserId,
        actorRole: 'ADMIN',
        action: 'JOB_RETRY_INITIATED',
        resourceType: 'BACKGROUND_JOB',
        resourceId: job._id.toString(),
        result: 'SUCCESS',
        details: { queue: job.queue, name: job.name, previousRetries: job.retryCount },
      });
    }

    return job;
  }

  /**
   * Retrieves summary telemetry of workers, DLQ, and queues
   */
  public static async getJobsOverview(): Promise<IJobOverview> {
    const [pending, processing, completed, failed, dlq, queueStats] = await Promise.all([
      BackgroundJobModel.countDocuments({ status: 'PENDING' }),
      BackgroundJobModel.countDocuments({ status: 'PROCESSING' }),
      BackgroundJobModel.countDocuments({ status: 'COMPLETED' }),
      BackgroundJobModel.countDocuments({ status: 'FAILED' }),
      BackgroundJobModel.countDocuments({ status: 'DLQ' }),
      BackgroundJobModel.aggregate([
        {
          $group: {
            _id: '$queue',
            pending: { $sum: { $cond: [{ $eq: ['$status', 'PENDING'] }, 1, 0] } },
            processing: { $sum: { $cond: [{ $eq: ['$status', 'PROCESSING'] }, 1, 0] } },
            failed: { $sum: { $cond: [{ $eq: ['$status', 'FAILED'] }, 1, 0] } },
            dlq: { $sum: { $cond: [{ $eq: ['$status', 'DLQ'] }, 1, 0] } },
          },
        },
      ]),
    ]);

    const total = pending + processing + completed + failed + dlq;
    const uptimeSeconds = Math.floor((Date.now() - this.workerStartTime) / 1000);

    return {
      worker: {
        status: dlq > 10 ? 'DEGRADED' : 'HEALTHY',
        activeWorkers: 4,
        concurrencyLimit: 10,
        uptimeSeconds,
        lastHeartbeat: new Date(),
      },
      stats: {
        pending,
        processing,
        completed,
        failed,
        dlq,
        total,
      },
      queues: queueStats.map((q) => ({
        queue: q._id,
        pending: q.pending,
        processing: q.processing,
        failed: q.failed,
        dlq: q.dlq,
      })),
    };
  }

  /**
   * Filtered and paginated list of jobs for Admin inspection
   */
  public static async getJobsList(params: {
    status?: JobStatus;
    queue?: string;
    priority?: JobPriority;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page && params.page > 0 ? params.page : 1;
    const limit = params.limit && params.limit > 0 ? params.limit : 20;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (params.status) filter.status = params.status;
    if (params.queue) filter.queue = params.queue;
    if (params.priority) filter.priority = params.priority;
    if (params.search) {
      filter.$or = [
        { name: { $regex: params.search, $options: 'i' } },
        { lastFailureReason: { $regex: params.search, $options: 'i' } },
      ];
    }

    const [jobs, total] = await Promise.all([
      BackgroundJobModel.find(filter)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      BackgroundJobModel.countDocuments(filter),
    ]);

    return {
      jobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
