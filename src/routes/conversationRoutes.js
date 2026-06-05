import express from 'express';
import * as conv from '../controllers/conversationController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', conv.list);
router.post('/dm', conv.dm);
router.post('/group', conv.group);
router.post('/group/add', conv.add);
router.post('/group/remove', conv.remove);

export default router;
