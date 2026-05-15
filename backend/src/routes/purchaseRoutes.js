import express from 'express';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import {
  purchaseTicket,
  getUserPurchases,
  getPurchaseById,
  getEventSales,
  cancelPurchase
} from '../controllers/purchaseController.js';

const router = express.Router();

router.post('/', authenticateToken, purchaseTicket);
router.get('/my-purchases', authenticateToken, getUserPurchases);
router.get('/:id', authenticateToken, getPurchaseById);
router.get('/event/:eventId/sales', authenticateToken, getEventSales);
router.put('/:id/cancel', authenticateToken, cancelPurchase);

export default router;
