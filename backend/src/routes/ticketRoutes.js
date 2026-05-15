import express from 'express';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import {
  createTicket,
  getEventTickets,
  updateTicket,
  deleteTicket
} from '../controllers/ticketController.js';

const router = express.Router();

router.post('/', authenticateToken, createTicket);
router.get('/event/:eventId', getEventTickets);
router.put('/:id', authenticateToken, updateTicket);
router.delete('/:id', authenticateToken, deleteTicket);

export default router;
