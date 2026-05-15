import express from 'express';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import {
  createOrder,
  getUserOrders,
  getOrderById
} from '../controllers/orderController.js';

const router = express.Router();

router.post('/', authenticateToken, createOrder);
router.get('/my-orders', authenticateToken, getUserOrders);
router.get('/:id', authenticateToken, getOrderById);

export default router;
