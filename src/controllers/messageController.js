import * as msgSvc from '../services/messageService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const send = asyncHandler(async (req, res) => {
    const { conversationId, text } = req.body;
    const doc = await msgSvc.push(req.user, conversationId, text);
    res.status(201).json({ status: 'success', data: doc });
});

export const list = asyncHandler(async (req, res) => {
    const { conversationId } = req.params;
    const limit = parseInt(req.query.limit) || 50;
    const messages = await msgSvc.getMessages(conversationId, req.user._id, limit, req.query.before);
    res.status(200).json({ status: 'success', data: messages });
});

export const markRead = asyncHandler(async (req, res) => {
    const { conversationId } = req.params;
    await msgSvc.seen(conversationId, req.user._id);
    res.status(200).json({ status: 'success' });
});
