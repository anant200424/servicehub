import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

export interface CloudinaryUploadResult {
  publicId: string;
  url: string;
  secureUrl: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
}

/**
 * CloudinaryService
 * Central wrapper around the Cloudinary SDK for uploading, transforming
 * and deleting image/media assets (catalog images, avatars, KYC uploads).
 * Configuration comes from env: CLOUDINARY_URL or
 * CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET.
 */
export class CloudinaryService {
  private static instance: CloudinaryService | null = null;
  private configured = false;

  private constructor() {
    this.configure();
  }

  public static getInstance(): CloudinaryService {
    if (!CloudinaryService.instance) {
      CloudinaryService.instance = new CloudinaryService();
    }
    return CloudinaryService.instance;
  }

  private configure(): void {
    if (env.CLOUDINARY_URL) {
      cloudinary.config({ secure: true });
      // The SDK auto-reads CLOUDINARY_URL from process.env when present.
      if (!cloudinary.config().cloud_name) {
        try {
          const parsed = new URL(env.CLOUDINARY_URL.replace('cloudinary://', 'https://'));
          cloudinary.config({
            cloud_name: parsed.hostname,
            api_key: decodeURIComponent(parsed.username),
            api_secret: decodeURIComponent(parsed.password),
            secure: true,
          });
        } catch {
          // Ignore malformed URL; explicit values below take over.
        }
      }
    }

    if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
      cloudinary.config({
        cloud_name: env.CLOUDINARY_CLOUD_NAME,
        api_key: env.CLOUDINARY_API_KEY,
        api_secret: env.CLOUDINARY_API_SECRET,
        secure: true,
      });
    }

    const cfg = cloudinary.config();
    this.configured = Boolean(cfg.cloud_name && cfg.api_key && cfg.api_secret);
  }

  public isConfigured(): boolean {
    return this.configured;
  }

  /** Build an optimized delivery URL for a stored asset. */
  public buildUrl(publicId: string, transformation = 'f_auto,q_auto'): string {
    if (!this.configured) {
      return '';
    }
    return cloudinary.url(publicId, {
      secure: true,
      transformation,
    });
  }

  /** Upload a remote image URL to Cloudinary. */
  public async uploadFromUrl(
    remoteUrl: string,
    options: { folder?: string; publicId?: string; overwrite?: boolean; transformation?: string } = {}
  ): Promise<CloudinaryUploadResult> {
    if (!this.configured) {
      throw new Error('Cloudinary is not configured (missing CLOUDINARY_* env variables).');
    }

    const result = await cloudinary.uploader.upload(remoteUrl, {
      folder: options.folder || 'servicehub',
      public_id: options.publicId,
      overwrite: options.overwrite ?? true,
      resource_type: 'image',
      fetch_format: 'auto',
      quality: 'auto',
    });

    return this.toResult(result);
  }

  /** Upload an in-memory buffer (e.g. multer memoryStorage file) to Cloudinary. */
  public async uploadBuffer(
    buffer: Buffer,
    options: { folder?: string; publicId?: string; overwrite?: boolean; mimetype?: string } = {}
  ): Promise<CloudinaryUploadResult> {
    if (!this.configured) {
      throw new Error('Cloudinary is not configured (missing CLOUDINARY_* env variables).');
    }

    return new Promise<CloudinaryUploadResult>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: options.folder || 'servicehub',
          public_id: options.publicId,
          overwrite: options.overwrite ?? true,
          resource_type: 'auto',
          fetch_format: 'auto',
          quality: 'auto',
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error('Cloudinary upload failed'));
            return;
          }
          resolve(this.toResult(result));
        }
      );
      stream.end(buffer);
    });
  }

  /** Upload a local file path to Cloudinary. */
  public async uploadFile(
    filePath: string,
    options: { folder?: string; publicId?: string; overwrite?: boolean } = {}
  ): Promise<CloudinaryUploadResult> {
    if (!this.configured) {
      throw new Error('Cloudinary is not configured (missing CLOUDINARY_* env variables).');
    }

    const result = await cloudinary.uploader.upload(filePath, {
      folder: options.folder || 'servicehub',
      public_id: options.publicId,
      overwrite: options.overwrite ?? true,
      resource_type: 'image',
      fetch_format: 'auto',
      quality: 'auto',
    });

    return this.toResult(result);
  }

  /** Delete an asset by its public id. */
  public async deleteAsset(publicId: string): Promise<boolean> {
    if (!this.configured) {
      return false;
    }
    const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    return result.result === 'ok';
  }

  private toResult(result: any): CloudinaryUploadResult {
    return {
      publicId: result.public_id,
      url: result.url,
      secureUrl: result.secure_url,
      format: result.format,
      bytes: result.bytes,
      width: result.width,
      height: result.height,
    };
  }
}

export const cloudinaryService = CloudinaryService.getInstance();
