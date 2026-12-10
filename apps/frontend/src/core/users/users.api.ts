import {
	updateUserSchema,
	type ApiResponse,
	type UpdateUser,
} from "@app/shared";

const API_URL = import.meta.env.VITE_API_URL ?? "";

// what the backend sends back for each user in GET /api/users (no password included)
export type StaffUser = {
	_id: string;
	username: string;
	role: "staff" | "admin";
	isActive: boolean;
};

export async function getUsers(): Promise<StaffUser[]> {
	// credentials include makes sure the httpOnly jwt cookie gets sent along so requireAdmin lets us through
	const response = await fetch(`${API_URL}/api/users`, {
		credentials: "include",
	});

	const result: ApiResponse<StaffUser[]> = await response.json();

	if (!response.ok || !result.success || !result.data) {
		throw new Error(result.message ?? "Kunde inte hämta personallistan.");
	}

	return result.data;
}

export async function updateUser(
	id: string,
	changes: UpdateUser,
): Promise<StaffUser> {
	// validate against the shared zod schema before sending so we catch bad payloads early
	const validatedBody = updateUserSchema.parse(changes);

	const response = await fetch(`${API_URL}/api/users/${id}`, {
		method: "PATCH",
		headers: {
			"Content-Type": "application/json",
		},
		credentials: "include",
		body: JSON.stringify(validatedBody),
	});

	const result: ApiResponse<StaffUser> = await response.json();

	// backend throws 409 if you try to deactivate or demote the last active admin, that message bubbles up here
	if (!response.ok || !result.success || !result.data) {
		throw new Error(result.message ?? "Kunde inte uppdatera användaren.");
	}

	return result.data;
}
