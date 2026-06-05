import { validationResult, body } from 'express-validator';
import AppError from '../utils/appError.js';

export const validate = (req, res, next) => {
    const errs = validationResult(req);
    if (!errs.isEmpty()) {
        const msg = errs.array().map(e => e.msg).join(', ');
        return next(new AppError(msg, 400));
    }
    next();
};

export const signupVal = [
    body('name').notEmpty().withMessage('Name required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Min 8 chars'),
    validate
];

export const loginVal = [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
    validate
];

export const msgVal = [
    body('conversationId').isMongoId().withMessage('Invalid ID'),
    body('text').notEmpty().withMessage('Text required'),
    validate
];
