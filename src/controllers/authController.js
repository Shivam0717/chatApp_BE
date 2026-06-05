import * as authSvc from '../services/authService.js';
import asyncHandler from '../utils/asyncHandler.js';

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000
};

export const signup = asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await authSvc.create(req.body);
    res.cookie('refreshToken', refreshToken, cookieOptions);
    res.status(201).json({ status: 'success', data: { user, accessToken } });
});

export const signin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await authSvc.authenticate(email, password);
    res.cookie('refreshToken', refreshToken, cookieOptions);
    res.status(200).json({ status: 'success', data: { user, accessToken } });
});

export const refresh = asyncHandler(async (req, res) => {
    const token = req.body.refreshToken || req.cookies?.refreshToken;
    const { accessToken, refreshToken } = await authSvc.refreshSession(token);
    res.cookie('refreshToken', refreshToken, cookieOptions);
    res.status(200).json({ status: 'success', data: { accessToken } });
});

export const signout = asyncHandler(async (req, res) => {
    await authSvc.clearSession(req.user._id);
    res.clearCookie('refreshToken');
    res.status(204).send();
});
