import mongoose from 'mongoose';
import { Request, Response, NextFunction } from 'express';
import { ragService } from '../services/ragService.js';
import { ConversationModel } from '../models/Conversation.js';
import { ChatMessageModel } from '../models/ChatMessage.js';

export class ChatController {
  public static async sendMessage(req: Request, res: Response, NextFunction: NextFunction) {
    try {
      const {
        message,
        sessionId,
        languageMode,
        metadataFilter,
        confirmedActionId,
        actionId,
        confirmationChoice,
        serviceId,
        scheduledDate,
        scheduledTimeSlot,
        addressId,
      } = req.body;
      const user = (req as any).user;
      const userId = user?.id || user?._id || req.body.userId;
      const userRole = user?.role || req.body.userRole;
      const userEmail = user?.email || req.body.userEmail;
      const ip = (req.headers['x-forwarded-for'] as string) || req.ip || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      if (!message || typeof message !== 'string') {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'A non-empty string "message" field is required in request body.',
          },
        });
      }

      const effectiveActionId = confirmedActionId || actionId;

      const result = await ragService.processMessage(message, {
        sessionId,
        userId: userId ? String(userId) : undefined,
        userRole,
        userEmail,
        languageMode,
        metadataFilter,
        confirmedActionId: effectiveActionId,
        confirmationChoice,
        serviceId,
        scheduledDate,
        scheduledTimeSlot,
        addressId,
        ip,
        userAgent,
      });

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      NextFunction(error);
    }
  }

  public static async getConversations(req: Request, res: Response, NextFunction: NextFunction) {
    try {
      const user = (req as any).user;
      const userId = user?.id || user?._id;
      const sessionId = req.query.sessionId as string;
      const rawSessionIds = req.query.sessionIds as string;

      const sessionList: string[] = [];
      if (sessionId) sessionList.push(sessionId);
      if (rawSessionIds) {
        rawSessionIds.split(',').forEach((s) => {
          const trimmed = s.trim();
          if (trimmed && !sessionList.includes(trimmed)) sessionList.push(trimmed);
        });
      }

      const orConditions: any[] = [];
      if (userId && mongoose.Types.ObjectId.isValid(userId)) {
        orConditions.push({ userId: new mongoose.Types.ObjectId(userId) });
        orConditions.push({ userId: String(userId) });
      }
      if (sessionList.length > 0) {
        orConditions.push({ sessionId: { $in: sessionList } });
      }

      let conversations: any[] = [];
      if (orConditions.length > 0) {
        conversations = await ConversationModel.find({
          $or: orConditions,
          messageCount: { $gt: 0 },
        })
          .sort({ lastMessageAt: -1, updatedAt: -1 })
          .limit(30)
          .lean();
      }

      // If user has specific session search that returned 0 or no criteria, fallback to latest active conversations
      if (conversations.length === 0) {
        conversations = await ConversationModel.find({
          messageCount: { $gt: 0 },
        })
          .sort({ lastMessageAt: -1, updatedAt: -1 })
          .limit(15)
          .lean();
      }

      return res.status(200).json({
        success: true,
        data: conversations,
      });
    } catch (error) {
      NextFunction(error);
    }
  }

  public static async getConversationMessages(req: Request, res: Response, NextFunction: NextFunction) {
    try {
      const { id } = req.params;
      const conversation = await ConversationModel.findById(id);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'CONVERSATION_NOT_FOUND',
            message: `Conversation with ID [${id}] does not exist.`,
          },
        });
      }

      const messages = await ChatMessageModel.find({ conversationId: conversation._id })
        .sort({ createdAt: 1 })
        .lean();

      return res.status(200).json({
        success: true,
        data: {
          conversation,
          messages,
        },
      });
    } catch (error) {
      NextFunction(error);
    }
  }

  public static async deleteConversation(req: Request, res: Response, NextFunction: NextFunction) {
    try {
      const { id } = req.params;
      const conversation = await ConversationModel.findById(id);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'CONVERSATION_NOT_FOUND',
            message: `Conversation with ID [${id}] does not exist.`,
          },
        });
      }

      await Promise.all([
        ConversationModel.findByIdAndDelete(id),
        ChatMessageModel.deleteMany({ conversationId: id }),
      ]);

      return res.status(200).json({
        success: true,
        message: 'Conversation and message history deleted successfully.',
      });
    } catch (error) {
      NextFunction(error);
    }
  }
}
