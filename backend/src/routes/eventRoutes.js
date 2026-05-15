import express from 'express';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import {
  createEvent,
  getAllEvents,
  getEventById,
  getUserEvents,
  updateEvent,
  deleteEvent,
  uploadEventImage,
  getEventStats
} from '../controllers/eventController.js';
import { upload } from '../utils/imageUpload.js';

const router = express.Router();

router.post('/', authenticateToken, createEvent);
router.post('/upload-image', authenticateToken, upload.single('image'), uploadEventImage);
router.get('/', getAllEvents);
router.get('/my-events', authenticateToken, getUserEvents);
router.get('/:id', getEventById);
router.get('/:id/stats', authenticateToken, getEventStats);
router.put('/:id', authenticateToken, updateEvent);
router.delete('/:id', authenticateToken, deleteEvent);

export default router;
