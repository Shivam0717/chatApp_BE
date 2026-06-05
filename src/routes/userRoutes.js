import express from 'express';
import * as user from '../controllers/userController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', user.list);
router.get('/:id', user.get);

export default router;
