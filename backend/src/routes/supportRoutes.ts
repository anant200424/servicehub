import { Router } from 'express';
import { SupportController } from '../controllers/supportController.js';
import { authenticate } from '../middlewares/auth.js';

export const supportRouter = Router();

supportRouter.use(authenticate);

supportRouter.post('/tickets', SupportController.createTicket);
supportRouter.get('/tickets', SupportController.getTickets);
supportRouter.get('/tickets/summary', SupportController.getSummary);
supportRouter.get('/tickets/:id', SupportController.getTicketById);
supportRouter.post('/tickets/:id/messages', SupportController.addMessage);
supportRouter.patch('/tickets/:id/status', SupportController.updateStatus);
supportRouter.patch('/tickets/:id/priority', SupportController.updatePriority);
supportRouter.patch('/tickets/:id/assign', SupportController.assignTicket);
