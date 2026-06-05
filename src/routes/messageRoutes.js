import express from 'express';
import * as msg from '../controllers/messageController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { msgVal } from '../middlewares/validatorMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', msgVal, msg.send);
router.get('/:conversationId', msg.list);
router.patch('/:conversationId/read', msg.markRead);

export default router;
