import mongoose from 'mongoose';
import { Request, Response, NextFunction } from 'express';
import { ragService } from '../services/ragService.js';
import { ConversationModel } from '../models/Conversation.js';
import { ChatMessageModel } from '../models/ChatMessage.js';
import { ROLES } from '../constants/roles.js';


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
      const user = req.user;
      const userId = user?.id || req.body.userId;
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
      const user = req.user;
      const userId = user?.id;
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

      // Secure: Never fallback to exposing other users' conversations! Return empty array if none found.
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
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid conversation identifier format.',
          },
        });
      }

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

      // Strict Object-Level Authorization Guard (IDOR Defense)
      const user = req.user;
      const userId = user?.id;
      const callerSessionId = (req.query.sessionId as string) || (req.headers['x-session-id'] as string) || user?.sessionId;
      const isAdmin = user?.role === ROLES.ADMIN || user?.role === ROLES.SUPER_ADMIN;

      const isUserOwner = userId && conversation.userId && conversation.userId.toString() === String(userId);
      const isSessionOwner = callerSessionId && conversation.sessionId && conversation.sessionId === callerSessionId;

      if (!isAdmin && !isUserOwner && !isSessionOwner) {
        return res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Access denied: You do not have authorization to view this conversation.',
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
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid conversation identifier format.',
          },
        });
      }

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

      // Strict Object-Level Authorization Guard (IDOR Defense)
      const user = req.user;
      const userId = user?.id;
      const callerSessionId = (req.query.sessionId as string) || (req.headers['x-session-id'] as string) || user?.sessionId;
      const isAdmin = user?.role === ROLES.ADMIN || user?.role === ROLES.SUPER_ADMIN;

      const isUserOwner = userId && conversation.userId && conversation.userId.toString() === String(userId);
      const isSessionOwner = callerSessionId && conversation.sessionId && conversation.sessionId === callerSessionId;

      if (!isAdmin && !isUserOwner && !isSessionOwner) {
        return res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Access denied: You do not have authorization to delete this conversation.',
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

