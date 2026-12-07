import User from '../models/user.model';
import type {
	RegisterRequestBody,
	LoginRequestBody,
} from '../controllers/auth.controller';
import * as userService from '../services/user.service';
import { hashPassword, matchPassword } from '../utils/bcrypt.utils';
import { signToken, verifyToken } from '../utils/jwt.utils';
import { authenticatedUserSchema } from '@app/shared';
import createError from 'http-errors';

export const registerUser = async (user: RegisterRequestBody) => {
	const existingUser = await userService.getUser(user.username);

	if (existingUser.user) {
		throw createError(400, 'Användarnamn upptaget');
	}

	const hashedPassword = await hashPassword(user.password);

	const result = await User.create({
		username: user.username,
		password: hashedPassword,
		role: user.role,
	});
	return {
		success: true,
		message: 'User registered',
		user: result.username,
	};
};

export const loginUser = async (user: LoginRequestBody) => {
	const existingUser = await userService.getUser(user.username);

	if (!existingUser.user) {
		throw createError(401, 'Användarnamn eller lösenord är incorrect');
	}

	const correctPassword = await matchPassword(
		user.password,
		existingUser.user.password,
	);

	if (!correctPassword) {
		throw createError(401, 'Användarnamn eller lösenord är incorrect');
	}

	if (!existingUser.user.isActive) {
		throw createError(403, 'Ditt konto är inaktiverat.');
	}

	const token = signToken({
		username: existingUser.user.username,
		role: existingUser.user.role,
	});

	return {
		success: true,
		message: 'Logged in',
		username: existingUser.user.username,
		role: existingUser.user.role,
		token,
	};
};

export const getActiveUserFromToken = async (token: string) => {
	const payload = verifyToken(token);
	const parsed = authenticatedUserSchema.safeParse(payload);

	if (!parsed.success) {
		throw createError(401, 'Ogiltiga användaruppgifter i token.');
	}

	const result = await userService.getUser(parsed.data.username);
	const user = result.user;

	if (!user) {
		throw createError(401, 'Kontot finns inte längre.');
	}

	if (!user.isActive) {
		throw createError(403, 'Ditt konto är inaktiverat.');
	}

	return {
		username: user.username,
		role: user.role,
	};
};
