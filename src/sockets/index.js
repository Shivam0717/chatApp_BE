import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import redis from '../config/redis.js';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import * as msgSvc from '../services/messageService.js';
import * as convSvc from '../services/conversationService.js';

export default (server) => {
    const io = new Server(server, {
        cors: {
            origin: process.env.CORS_ORIGIN || '*',
            methods: ['GET', 'POST'],
            credentials: true
        }
    });

    const pub = redis;
    const sub = pub.duplicate();
    io.adapter(createAdapter(pub, sub));

    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token
                || socket.handshake.headers.authorization?.split(' ')[1];

            if (!token) return next(new Error('No token'));

            const { id } = jwt.verify(token, process.env.ACCESS_SECRET);
            const user = await User.findById(id);
            if (!user) return next(new Error('Bad token'));

            socket.user = user;
            next();
        } catch {
            next(new Error('Auth failed'));
        }
    });

    io.on('connection', async (socket) => {
        const uid = socket.user._id.toString();
        const sessionKey = `sessions:${uid}`;

        socket.join(`user:${uid}`);
        await redis.sadd(sessionKey, socket.id);

        const sessions = await redis.scard(sessionKey);
        if (sessions === 1) {
            socket.broadcast.emit('user_online', { uid });
        }

        try {
            const convos = await convSvc.getUserChats(socket.user._id, 1, 100);
            for (const c of convos) {
                socket.join(c._id.toString());
            }
        } catch {
        }

        socket.on('send_message', async ({ cid, text }) => {
            try {
                const msg = await msgSvc.push(socket.user, cid, text);
                io.to(cid).emit('new_message', msg);
            } catch (err) {
                socket.emit('error_message', { message: err.message });
            }
        });

        socket.on('mark_read', async ({ cid }) => {
            try {
                await msgSvc.seen(cid, uid);
                io.to(cid).emit('messages_read', { cid, uid });
            } catch (err) {
                socket.emit('error_message', { message: err.message });
            }
        });

        socket.on('typing', ({ cid }) => {
            socket.to(cid).emit('user_typing', { cid, uid });
        });

        socket.on('disconnect', async () => {
            await redis.srem(sessionKey, socket.id);
            const remaining = await redis.scard(sessionKey);
            if (remaining === 0) {
                io.emit('user_offline', { uid });
                await redis.del(sessionKey);
            }
        });
    });

    return io;
};
