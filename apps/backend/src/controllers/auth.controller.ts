import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { authenticatedUserSchema } from '@app/shared';
import { verifyToken } from '../utils/jwt.utils';

const isProd = process.env.NODE_ENV === 'production';

export interface RegisterRequestBody {
	username: string;
	password: string;
	role: 'staff' | 'admin';
}

export interface LoginRequestBody {
	username: string;
	password: string;
}

export const registerUser = async (
	req: Request<{}, {}, RegisterRequestBody>,
	res: Response,
	next: NextFunction,
): Promise<void> => {
	if (!req.body.username || !req.body.password) {
		return next({
			status: 400,
			message: 'Användarnamn och lösenord måste vara ifyllda',
		});
	}

	const result = await authService.registerUser({
		username: req.body.username,
		password: req.body.password,
		role: req.body.role,
	});

	res.status(201).json({
		success: true,
		message: 'Användaren registrerad',
		user: result.user,
	});
};

export const loginUser = async (
	req: Request<{}, {}, LoginRequestBody>,
	res: Response,
	_next: NextFunction,
): Promise<void> => {
	// if (!req.body.username || !req.body.password) {
	//     return next({
	//         status: 400,
	//         message: "Användarnamn och lösenord måste vara ifyllda",
	//     });
	// }

	const result = await authService.loginUser({
		username: req.body.username,
		password: req.body.password,
	});

	const isProd = process.env.NODE_ENV === 'production';

	res.cookie('token', result.token, {
		httpOnly: true,
		secure: isProd,
		sameSite: isProd ? 'none' : 'lax',
		maxAge: 24 * 60 * 60 * 1000,
	});

	res.status(200).json({
		success: true,
		message: 'Logged in successfully',
	});
};

export const getCurrentUser = (req: Request, res: Response): void => {
	res.setHeader('Cache-Control', 'no-store');

	const token = req.cookies?.token;

	if (typeof token !== 'string' || !token) {
		res.status(401).json({
			success: false,
			message: 'Du är inte inloggad.',
		});
		return;
	}

	try {
		const payload = verifyToken(token);
		const result = authenticatedUserSchema.safeParse(payload);

		if (!result.success) {
			res.status(401).json({
				success: false,
				message: 'Inloggningen innehåller ogiltiga användaruppgifter.',
			});
			return;
		}

		res.json({
			success: true,
			data: result.data,
		});
	} catch {
		res.status(401).json({
			successs: false,
			message: 'Din inloggning är ogiltig eller har gått ut.',
		});
	}
};

export const logoutUser = async (
	_req: Request,
	res: Response,
	_next: NextFunction,
): Promise<void> => {
	res.clearCookie('token', {
		httpOnly: true,
		secure: isProd,
		sameSite: isProd ? 'none' : 'lax',
	});

	res.status(200).json({
		success: true,
		message: 'Logged out successfully',
	});
};
