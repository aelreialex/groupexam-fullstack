import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { requireAdmin } from '../middlewares/authVerifyAdmin.middleware';
import { updateUserSchema } from '@app/shared';
import { zodValidate } from '../middlewares/validateBody.middleware';

const router = Router();

router.get('/', requireAdmin, userController.getUsers);

router.patch(
	'/:id',
	requireAdmin,
	zodValidate(updateUserSchema),
	userController.updateUser,
);

export default router;
