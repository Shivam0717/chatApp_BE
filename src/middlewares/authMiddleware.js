import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import AppError from '../utils/appError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return next(new AppError('Please log in to continue.', 401, 'NOT_LOGGED_IN'));
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.ACCESS_SECRET);
    } catch {
        return next(new AppError('Session expired.', 401, 'INVALID_TOKEN'));
    }

    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
        return next(new AppError('User no longer exists.', 401, 'USER_NOT_FOUND'));
    }

    req.user = currentUser;
    next();
});
