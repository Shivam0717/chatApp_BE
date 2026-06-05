import * as userSvc from '../services/userService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const users = await userSvc.getAllUsers(page, limit);
    res.status(200).json({ status: 'success', data: users });
});

export const get = asyncHandler(async (req, res) => {
    const user = await userSvc.getUserById(req.params.id);
    res.status(200).json({ status: 'success', data: user });
});
