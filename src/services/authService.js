import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/userModel.js';
import AppError from '../utils/appError.js';

export const tokens = (user) => {
    const access = jwt.sign(
        { id: user._id },
        process.env.ACCESS_SECRET,
        { expiresIn: process.env.ACCESS_EXPIRY }
    );

    const refresh = jwt.sign(
        { id: user._id },
        process.env.REFRESH_SECRET,
        { expiresIn: process.env.REFRESH_EXPIRY }
    );

    return { accessToken: access, refreshToken: refresh };
};

export const create = async (data) => {
    const exists = await User.findOne({ email: data.email });
    if (exists) {
        throw new AppError('That email is already registered.', 400, 'EMAIL_EXISTS');
    }

    if (data.password) {
        data.password = await bcrypt.hash(data.password, 12);
    }

    const user = await User.create(data);
    const auth = tokens(user);

    await User.findByIdAndUpdate(user._id, { refreshToken: auth.refreshToken });

    user.password = undefined;
    return { user, ...auth };
};

export const authenticate = async (email, password) => {
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new AppError('Incorrect email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const auth = tokens(user);
    await User.findByIdAndUpdate(user._id, { refreshToken: auth.refreshToken });

    user.password = undefined;
    return { user, ...auth };
};

export const refreshSession = async (token) => {
    if (!token) {
        throw new AppError('Session expired.', 401, 'TOKEN_REQUIRED');
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.REFRESH_SECRET);
    } catch {
        throw new AppError('Session expired.', 401, 'INVALID_TOKEN');
    }

    const user = await User.findById(decoded.id);
    const stored = await User.findOne({ refreshToken: token });

    if (!user || !stored) {
        if (user) await User.findByIdAndUpdate(user._id, { refreshToken: null });
        throw new AppError('Session expired.', 401, 'INVALID_SESSION');
    }

    const auth = tokens(user);
    await User.findByIdAndUpdate(user._id, { refreshToken: auth.refreshToken });

    return auth;
};

export const clearSession = async (uid) => {
    await User.findByIdAndUpdate(uid, { refreshToken: null });
};
