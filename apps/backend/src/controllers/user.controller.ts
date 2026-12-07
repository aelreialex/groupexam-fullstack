import type { Request, Response, NextFunction } from 'express';
import * as userService from '../services/user.service';

export const getUsers = async (
	_req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> => {
	try {
		const users = await userService.getUsers();

		res.status(200).json({
			success: true,
			data: users,
		});
	} catch (error) {
		next(error);
	}
};
