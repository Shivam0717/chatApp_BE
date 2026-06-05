import http from 'http';
import dotenv from 'dotenv';
import app from './app.js';
import connect from './config/db.js';
import setupSockets from './sockets/index.js';

dotenv.config();
connect();

const server = http.createServer(app);
const io = setupSockets(server);
app.set('io', io);

const port = process.env.PORT || 3000;
server.listen(port);

