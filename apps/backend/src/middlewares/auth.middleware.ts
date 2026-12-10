import type { Request, Response, NextFunction } from 'express';
import { getActiveUserFromToken } from '../services/auth.service';
//import { verifyToken } from "../utils/jwt.utils";

export const requireAuth = async (
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> => {
	const token = req.cookies?.token;

	if (typeof token !== 'string' || !token) {
		res.status(401).json({ message: 'Saknas token' });
		return;
	}

	try {
		await getActiveUserFromToken(token);
		next();
	} catch (error) {
		next(error);
	}
};

//  if (!token) {
//    res.status(401).json({ message: "Saknas token" });
//    return;
//  }

//  try {
//    const payload = verifyToken(token);
//    console.log("Decoded JWT payload:", payload);

//    next();
//  } catch {
//    res.status(401).json({ message: "Ogiltig eller gammal token" });
//  }
//};
