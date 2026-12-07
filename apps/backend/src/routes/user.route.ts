import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { requireAdmin } from '../middlewares/authVerifyAdmin.middleware';

const router = Router();

router.get('/', requireAdmin, userController.getUsers);

export default router;
