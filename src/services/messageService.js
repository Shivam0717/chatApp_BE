import Message from '../models/messageModel.js';
import Conversation from '../models/conversationModel.js';
import AppError from '../utils/appError.js';
import * as convSvc from './conversationService.js';

export const push = async (sender, cid, text) => {
    const members = await convSvc.getMembers(cid);
    if (!members.includes(sender._id.toString())) {
        throw new AppError('Not a participant', 403, 'FORBIDDEN');
    }

    const msg = await Message.create({
        conversationId: cid,
        senderId: sender._id,
        text
    });

    await Conversation.findByIdAndUpdate(cid, { $set: { updatedAt: new Date() } });

    const doc = msg.toObject();
    doc.senderId = {
        _id: sender._id,
        name: sender.name,
        email: sender.email
    };

    return doc;
};

export const getMessages = async (cid, uid, limit = 50, before) => {
    const members = await convSvc.getMembers(cid);
    if (!members.includes(uid.toString())) {
        throw new AppError('Not a participant', 403, 'FORBIDDEN');
    }

    const filter = { conversationId: cid };
    if (before) filter.createdAt = { $lt: before };

    return await Message.find(filter)
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('senderId', 'name email');
};

export const seen = async (cid, uid) => {
    return await Message.updateMany(
        { conversationId: cid, readBy: { $ne: uid } },
        { $addToSet: { readBy: uid } }
    );
};
