import * as convSvc from '../services/conversationService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const dm = asyncHandler(async (req, res) => {
    const { userId } = req.body;
    const chat = await convSvc.findOrCreateDM(req.user._id, userId);

    const io = req.app.get('io');
    io.in([`u:${req.user._id}`, `u:${userId}`]).socketsJoin(chat._id.toString());

    res.status(200).json({ status: 'success', data: chat });
});

export const group = asyncHandler(async (req, res) => {
    const { name, participants, description } = req.body;
    const chat = await convSvc.startGroup(req.user._id, name, participants, description);

    const io = req.app.get('io');
    const rooms = chat.participants.map(id => `u:${id}`);
    io.in(rooms).socketsJoin(chat._id.toString());

    res.status(201).json({ status: 'success', data: chat });
});

export const list = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const cats_limit = parseInt(req.query.limit) || 20;
    const chats = await convSvc.getUserChats(req.user._id, page, cats_limit);
    res.status(200).json({ status: 'success', data: chats });
});

export const add = asyncHandler(async (req, res) => {
    const { conversationId, userId } = req.body;
    const result = await convSvc.join(req.user._id, conversationId, userId);

    const io = req.app.get('io');
    io.in(`u:${userId}`).socketsJoin(conversationId);

    res.status(200).json({ status: 'success', data: result });
});

export const remove = asyncHandler(async (req, res) => {
    const { conversationId, userId } = req.body;
    const result = await convSvc.leave(req.user._id, conversationId, userId);

    const io = req.app.get('io');
    io.in(`u:${userId}`).socketsLeave(conversationId);

    res.status(200).json({ status: 'success', data: result });
});
