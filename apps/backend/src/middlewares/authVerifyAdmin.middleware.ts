import type { Request, Response, NextFunction } from 'express';
import { getActiveUserFromToken } from '../services/auth.service';
//import { verifyToken } from '../utils/jwt.utils';
//import type { JwtPayload } from '../types/types';

export const requireAdmin = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const token = req.cookies?.token;
	//   console.log('Req:', req.cookies);
	//   console.log("Token from cookie:", token);

	if (typeof token !== 'string' || !token) {
		res.status(401).json({ message: 'Saknas token' });
		return;
	}

	try {
		const user = await getActiveUserFromToken(token);

		if (user.role !== 'admin') {
			res.status(403).json({
				message: 'Du saknar behörighet. Endast administratörer har åtkomst.',
			});
			return;
		}
		next();
	} catch (error) {
		next(error);
	}
};

//	if (!token) {
//		res.status(401).json({ message: 'Saknas token' });
//		return;
//	}

//	try {
//		const payload = verifyToken(token) as JwtPayload;
// console.log("Decoded JWT payload:", payload);

//		if (
//			typeof payload !== 'object' ||
//			payload === null ||
//			payload.role !== 'admin'
//		) {
//			res.status(403).json({
//				message: 'Du saknar behörighet. Endast administratörer har åtkomst.',
//			});
//			return;
//		}

//		next();
//	} catch {
//		res.status(401).json({ message: 'Ogiltig eller gammal token' });
//	}
//};
