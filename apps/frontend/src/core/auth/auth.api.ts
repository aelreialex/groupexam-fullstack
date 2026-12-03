import {
	createUserSchema,
	type User,
	authenticatedUserSchema,
	type AuthenticatedUser,
} from '@app/shared';

const API_URL = import.meta.env.VITE_API_URL ?? '';

type LoginCredentials = {
    username: string;
    password: string;
};

export async function login(credentials: LoginCredentials): Promise<void> {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
            "Content-type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(credentials),
    });

    if (!response.ok) {
        throw new Error("Inloggningen misslyckades.");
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

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
	const response = await fetch(`${API_URL}/api/auth/me`, {
		credentials: 'include',
		cache: 'no-store',
	});

	if (response.status === 401) {
		return null;
	}

	if (!response.ok) {
		throw new Error('Kunde inte kontrollera din inloggning.');
	}

	const result = await response.json();

	if (!result.success || !result.data) {
		throw new Error('Svaret saknar användaruppgifter.');
	}

	return authenticatedUserSchema.parse(result.data);

export async function logout(): Promise<void> {
    const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        headers: {
            "Content-type": "application/json",
        },
        credentials: "include",
    });

    if (!response.ok) {
        throw new Error("Utloggning misslyckad");
    }
}
