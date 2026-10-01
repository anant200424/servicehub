import { Router } from 'express';
import multer from 'multer';
import { KnowledgeController } from '../controllers/knowledgeController.js';
import { authenticate } from '../middlewares/auth.js';
import { requireRole } from '../middlewares/rbac.js';
import { ROLES } from '../constants/roles.js';
import { env } from '../config/env.js';

export const knowledgeRouter = Router();

// Configure Multer for in-memory file uploads with strict size limit
const maxSizeBytes = (env.MAX_DOCUMENT_SIZE_MB || 10) * 1024 * 1024;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxSizeBytes,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'text/plain',
      'text/markdown',
      'application/json',
      'application/octet-stream', // often returned for plain text/md on some OS
    ];
    const allowedExts = /\.(pdf|txt|md|json)$/i;

    if (allowedMimes.includes(file.mimetype) || allowedExts.test(file.originalname)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Supported document formats are PDF, TXT, MD, and JSON.'));
    }
  },
});

// 1. Public Chatbot Health Check
knowledgeRouter.get('/health', KnowledgeController.getHealth);

// 2. Admin Knowledge Management Routes (Strict RBAC: ADMIN or SUPER_ADMIN required)
knowledgeRouter.post(
  '/knowledge/upload',
  authenticate,
  requireRole(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  upload.single('file'),
  KnowledgeController.uploadDocument
);

knowledgeRouter.get(
  '/knowledge',
  authenticate,
  requireRole(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  KnowledgeController.listDocuments
);

knowledgeRouter.get(
  '/knowledge/:id',
  authenticate,
  requireRole(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  KnowledgeController.getDocumentById
);

knowledgeRouter.post(
  '/knowledge/:id/reindex',
  authenticate,
  requireRole(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  KnowledgeController.reindexDocument
);

knowledgeRouter.delete(
  '/knowledge/:id',
  authenticate,
  requireRole(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  KnowledgeController.deleteDocument
);
