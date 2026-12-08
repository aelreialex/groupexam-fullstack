import { z } from 'zod';

export const createUserSchema = z.object({
	username: z
		.string()
		.min(4, 'Du behöver ha minst 4 tecken i ditt användarnamn')
		.trim()
		.regex(
			/^[a-zA-Z0-9]+$/,
			'Användarnamnet får bara innehålla bokstäver och nummer',
		),
	password: z
		.string()
		.min(6, 'Ditt lösenord behöver minst 6 tecken')
		.trim()
		.regex(/^\S+$/, 'Lösenordet får inte ha blank spaces'),
	role: z.enum(['staff', 'admin']).default('staff'),
});

export type CreateUser = z.infer<typeof createUserSchema>;
export type User = CreateUser & {
	isActive: boolean;
};

export const loginUserSchema = z.object({
	username: z
		.string({ error: 'Användarnamn måste finnas med!' })
		.min(1, 'Användarnamn måste finnas med!'),
	password: z
		.string({ error: 'Lösenord måste finnas med!' })
		.min(1, 'Lösenord måste anges!'),
});

export const authenticatedUserSchema = z.object({
	username: z.string().min(1),
	role: z.enum(['staff', 'admin']),
});

export type AuthenticatedUser = z.infer<typeof authenticatedUserSchema>;

export const updateUserSchema = z
	.strictObject({
		role: z.enum(['staff', 'admin']).optional(),
		isActive: z.boolean().optional(),
	})
	.refine((data) => data.role !== undefined || data.isActive !== undefined, {
		message: 'Ange role eller isActive för att uppdatera användaren.',
	});

export type UpdateUser = z.infer<typeof updateUserSchema>;
