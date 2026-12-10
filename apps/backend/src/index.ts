import 'dotenv/config';
import { createServer } from 'node:http';
import cookieParser from 'cookie-parser';
import cors, { type CorsOptions } from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { errorHandler } from './middlewares/errorHandler.middleware';
import aiRouter from './routes/ai.route';
import authRouter from './routes/auth.routes';
import menuRouter from './routes/menu.route';
import ordersRouter from './routes/orders.route';
import userRouter from './routes/user.route';
import { initSocket } from './socket';
import { getActiveUserFromToken } from './services/auth.service';
import stripeWebhookRouter from './routes/stripeWebhook.route';

// config
const test = process.env.CONNECTION_STRING;

if (!test) {
	throw new Error('No connection string found no connection to the database');
}

mongoose.connect(test);

const database = mongoose.connection;
const PORT = process.env.PORT || 8080;

const app = express();
const httpServer = createServer(app);
const frontendAdress = process.env.FRONTEND_ADDRESS;
if (!frontendAdress) {
	throw new Error('FRONTEND_ADDRESS not set in .env');
}

const allowedOrigins = [
	frontendAdress?.replace(/\/$/, ''),
	'http://localhost:5173',
].filter(Boolean);

const corsOptions: CorsOptions = {
	origin: (origin, callback) => {
		if (
			!origin ||
			allowedOrigins.includes(origin) ||
			origin.endsWith('.vercel.app')
		) {
			callback(null, true);
		} else {
			callback(new Error('Not allowed by CORS'));
		}
	},
	credentials: true,
};

initSocket(httpServer, corsOptions, getActiveUserFromToken);

// middlewares
app.use('/api/stripe/webhook', stripeWebhookRouter);

app.use(cookieParser());
app.use(express.json());
app.use(cors(corsOptions));
// app.use(
// 	cors({
// 		origin: frontendAdress,
// 		credentials: true,
// 	}),
// );

//routes

app.use('/api/menu', menuRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/auth', authRouter);
app.use('/api/ai', aiRouter);
app.use('/api/users', userRouter);

// database connection and port
database.on('error', (error) => console.log(error));
database.once('connected', () => {
	console.log("We're live!");
	httpServer.listen(PORT, () => {
		console.log(`API running on ${PORT}`);
	});
});

app.use(errorHandler);
