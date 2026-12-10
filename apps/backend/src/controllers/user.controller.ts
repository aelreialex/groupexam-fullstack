import type { Request, Response, NextFunction } from 'express';
import * as userService from '../services/user.service';
import type { UpdateUser } from '@app/shared';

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

export const updateUser = async (
	req: Request<{ id: string }, {}, UpdateUser>,
	res: Response,
	next: NextFunction,
): Promise<void> => {
	try {
		const user = await userService.updateUser(req.params.id, req.body);

		res.status(200).json({
			success: true,
			data: user,
		});
	} catch (error) {
		next(error);
	}
};
