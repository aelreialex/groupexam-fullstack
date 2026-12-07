import User from '../models/user.model';
import mongoose from 'mongoose';
import createError from 'http-errors';
import type { UpdateUser } from '@app/shared';
import { disconnectStaffUser } from '../socket';
// import type { RegisterRequestBody } from "../controllers/auth.controller"

export const getUser = async (username: string) => {
	const result = await User.findOne({
		username,
	});
	return {
		success: true,
		user: result,
	};
};

export const getUsers = async () => {
	return await User.find().select('_id username role isActive');
};

export const updateUser = async (id: string, changes: UpdateUser) => {
	if (!mongoose.isObjectIdOrHexString(id)) {
		throw createError(400, 'Ogiltigt användar-id.');
	}

	const updatedUser = await mongoose.connection.transaction(async (session) => {
		// Samtidiga ändringar får en konflikt och kan köras om.
		await User.updateMany(
			{ role: 'admin', isActive: true },
			{ $inc: { __v: 1 } },
			{ session },
		);

		const user = await User.findById(id).session(session);

		if (!user) {
			throw createError(404, 'Användaren finns inte.');
		}

		const removesActiveAdmin =
			user.role === 'admin' &&
			user.isActive &&
			(changes.role === 'staff' || changes.isActive === false);

		if (removesActiveAdmin) {
			const activeAdmins = await User.countDocuments({
				role: 'admin',
				isActive: true,
			}).session(session);

			if (activeAdmins <= 1) {
				throw createError(
					409,
					'Den sista aktiva administratören kan inte inaktiveras eller få personalrollen.',
				);
			}
		}

		return await User.findByIdAndUpdate(
			id,
			{ $set: changes },
			{
				new: true,
				runValidators: true,
				session,
			},
		).select('_id username role isActive');
	});

	// Körs först när databastransaktionen har lycktas.
	if (
		updatedUser &&
		(changes.isActive === false || changes.role !== undefined)
	) {
		disconnectStaffUser(updatedUser.username);
	}

	return updatedUser;
};
