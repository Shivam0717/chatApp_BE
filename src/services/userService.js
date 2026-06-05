import User from '../models/userModel.js';
import AppError from '../utils/appError.js';

export const getAllUsers = async (page = 1, limit = 20) => {
    const skip = (page - 1) * limit;
    return await User.find()
        .select('-password -refreshToken')
        .skip(skip)
        .limit(limit);
};

export const getUserById = async (id) => {
    const user = await User.findById(id).select('-password -refreshToken');
    if (!user) {
        throw new AppError('User not found.', 404, 'NOT_FOUND');
    }
    return user;
};
