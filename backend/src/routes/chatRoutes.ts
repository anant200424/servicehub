import { Router, Request, Response, NextFunction } from 'express';
import { ChatController } from '../controllers/chatController.js';
import { verifyAccessToken } from '../utils/token.js';

export const chatRouter = Router();

// Optional authentication middleware: Populates req.user if a valid token is provided
function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    let token: string | undefined;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      const payload = verifyAccessToken(token);
      (req as any).user = {
        id: payload.sub,
        role: payload.role,
        email: payload.email,
        sessionId: payload.sessionId,
      };
    }
  } catch {
    // Non-blocking: proceed as anonymous guest session
  }
  next();
}

// Chat API Routes
chatRouter.post('/', optionalAuth, ChatController.sendMessage);
chatRouter.get('/conversations', optionalAuth, ChatController.getConversations);
chatRouter.get('/conversations/:id', optionalAuth, ChatController.getConversationMessages);
chatRouter.delete('/conversations/:id', optionalAuth, ChatController.deleteConversation);
