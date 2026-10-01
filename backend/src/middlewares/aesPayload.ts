import { Request, Response, NextFunction } from 'express';
import { decryptAES, encryptAES } from '../utils/crypto.js';

/**
 * Enterprise Single-Line AES-256-GCM Payload Middleware
 * Automatically transparently decrypts incoming payloads if sent under `encryptedPayload`
 * and supports single-line AES encrypted responses when requested.
 */
export function aesPayloadMiddleware(req: Request, res: Response, next: NextFunction): void {
  const cipher = req.body && (
    (typeof req.body.encryptedPayload === 'string' && req.body.encryptedPayload) ||
    (typeof req.body.payload === 'string' && req.body.encrypted && req.body.payload)
  );

  if (cipher) {
    try {
      const decryptedString = decryptAES(cipher);
      req.body = JSON.parse(decryptedString);
    } catch {
      res.status(400).json({
        success: false,
        error: {
          code: 'PAYLOAD_DECRYPTION_FAILED',
          message: 'Malformed or invalid single-line AES encrypted payload.',
        },
      });
      return;
    }
  }

  const originalJson = res.json.bind(res);
  res.json = function (body: any) {
    if (req.headers['x-encrypt-response'] === 'true' && body) {
      const encryptedLine = encryptAES(JSON.stringify(body));
      return originalJson({ encryptedPayload: encryptedLine });
    }
    return originalJson(body);
  };

  next();
}
