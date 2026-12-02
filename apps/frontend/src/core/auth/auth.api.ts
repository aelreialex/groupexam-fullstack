import { createUserSchema, type User } from '@app/shared';

const API_URL = import.meta.env.VITE_API_URL ?? '';

type LoginCredentials = {
	username: string;
	password: string;
};

export async function login(credentials: LoginCredentials): Promise<void> {
	const response = await fetch(`${API_URL}/api/auth/login`, {
		method: 'POST',
		headers: {
			'Content-type': 'application/json',
		},
		credentials: 'include',
		body: JSON.stringify(credentials),
	});

	if (!response.ok) {
		throw new Error('Inloggningen misslyckades.');
	}
}

export async function registerUser(user: User): Promise<void> {
	const body = createUserSchema.parse(user);

	const response = await fetch(`${API_URL}/api/auth/register`, {
		method: 'POST',
		headers: {
			'Content-type': 'application/json',
		},
		credentials: 'include',
		body: JSON.stringify(body),
	});

	const result: { success?: boolean; message?: string } = await response.json();

	if (!response.ok || !result.success) {
		throw new Error(result.message ?? 'Kunde inte skapa personalkontot.');
	}
}
