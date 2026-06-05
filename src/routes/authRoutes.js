import express from 'express';
import * as auth from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { signupVal, loginVal } from '../middlewares/validatorMiddleware.js';

const router = express.Router();

router.post('/register', signupVal, auth.signup);
router.post('/login', loginVal, auth.signin);
router.post('/refresh', auth.refresh);

router.use(protect);
router.post('/logout', auth.signout);

export default router;
