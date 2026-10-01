import { UserRole } from '../constants/roles.js';

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
  email: string;
  sessionId?: string;
  providerId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
