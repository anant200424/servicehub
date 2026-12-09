import { Request, Response, NextFunction } from 'express';
import { UserRole, Permission, ROLE_PERMISSIONS, ROLES } from '../constants/roles.js';
import { sendError } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401, ERROR_CODES.UNAUTHORIZED);
    }

    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        'Access denied. Your role is not authorized to perform this action.',
        403,
        ERROR_CODES.FORBIDDEN
      );
    }

    next();
  };
}

export function requirePermission(...permissions: Permission[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401, ERROR_CODES.UNAUTHORIZED);
    }

    // Super Admin has all permissions
    if (req.user.role === ROLES.SUPER_ADMIN) {
      return next();
    }

    const userPermissions = ROLE_PERMISSIONS[req.user.role] || [];
    const hasAllPermissions = permissions.every((p) => userPermissions.includes(p));

    if (!hasAllPermissions) {
      return sendError(
        res,
        'Permission denied. You lack the required permissions for this operation.',
        403,
        ERROR_CODES.FORBIDDEN
      );
    }

    next();
  };
}

/**
 * Validates whether the authenticated actor is the owner of the resource or administrative staff.
 */
export function isOwnerOrStaff(resourceUserId: string, req: Request): boolean {
  if (!req.user) return false;
  if (req.user.role === ROLES.SUPER_ADMIN || req.user.role === ROLES.ADMIN) {
    return true;
  }
  return req.user.id === resourceUserId;
}
