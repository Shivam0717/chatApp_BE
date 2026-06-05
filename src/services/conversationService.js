import Conversation from '../models/conversationModel.js';
import AppError from '../utils/appError.js';
import redis from '../config/redis.js';

const CACHE_TTL = 86400;

export const findOrCreateDM = async (u1, u2) => {
    if (u1.toString() === u2.toString()) {
        throw new AppError('Cannot create DM with yourself', 400, 'INVALID_PARTICIPANTS');
    }

    let conv = await Conversation.findOne({
        type: 'dm',
        participants: { $all: [u1, u2], $size: 2 }
    }).populate('participants', 'name email');

    if (!conv) {
        conv = await Conversation.create({
            type: 'dm',
            participants: [u1, u2]
        });
        conv = await conv.populate('participants', 'name email');
    }

    return conv;
};

export const startGroup = async (admin, name, members, bio) => {
    const all = [...new Set([...members, admin.toString()])];

    return await Conversation.create({
        type: 'group',
        participants: all,
        adminId: admin,
        groupName: name,
        groupDescription: bio
    });
};

export const getUserChats = async (uid, page = 1, limit = 20) => {
    const skip = (page - 1) * limit;
    return await Conversation.find({ participants: uid })
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('participants', 'name email');
};

export const join = async (admin, cid, uid) => {
    const conv = await Conversation.findOneAndUpdate(
        { _id: cid, type: 'group', adminId: admin },
        { $addToSet: { participants: uid } },
        { new: true }
    );

    if (!conv) {
        throw new AppError('Not found or access denied', 403, 'FORBIDDEN');
    }

    await redis.del(`conv:${cid}:members`);
    return conv;
};

export const leave = async (admin, cid, uid) => {
    const conv = await Conversation.findOneAndUpdate(
        { _id: cid, type: 'group', adminId: admin },
        { $pull: { participants: uid } },
        { new: true }
    );

    if (!conv) {
        throw new AppError('Not found or access denied', 403, 'FORBIDDEN');
    }

    await redis.del(`conv:${cid}:members`);
    return conv;
};

export const getMembers = async (cid) => {
    const key = `conv:${cid}:members`;

    const cached = await redis.smembers(key);
    if (cached.length) return cached;

    const conv = await Conversation.findById(cid).select('participants');
    if (!conv) throw new AppError('Conversation not found', 404, 'NOT_FOUND');

    const ids = conv.participants.map(id => id.toString());
    if (ids.length) {
        await redis.sadd(key, ...ids);
        await redis.expire(key, CACHE_TTL);
    }

    return ids;
};
