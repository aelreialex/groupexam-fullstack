import { useState, type SubmitEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createUserSchema } from "@app/shared";
import { registerUser } from "@app/auth";
import { Button } from "@app/button";

type AddStaffFormProps = {
	// optional callback so AdminPage can close the form once a user is created
	onSuccess?: () => void;
};

// keeping the shared input classes in one variable so username, password and select always match
const inputClasses =
	"w-full rounded-sm border-2 border-border-strong bg-bg-surface px-3 py-2 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong";

export function AddStaffForm({ onSuccess }: AddStaffFormProps) {
	// gives us access to react-query's global cache so we can tell other components to refetch
	const queryClient = useQueryClient();

	// co coded with AI to learn new way to handle forms without useState
	// this is an "uncontrolled" form, the browser keeps track of what the user types,
	// and we only read the values once when they click submit
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();

		if (isSubmitting) return;

		// event.currentTarget is the <form> element itself.
		// we save it in a variable right away so we can still call form.reset() after the await below
		const form = event.currentTarget;

		// built-in browser API: grabs every input/select inside the form that has a "name" attribute
		const formData = new FormData(form);

		// clear out old messages from any previous submit attempt
		setError("");
		setSuccess("");

		// safeParse validates the data against our shared zod schema without throwing an exception.
		// instead it returns an object: { success: true, data: ... } OR { success: false, error: ... }
		// the strings inside .get('...') MUST match the name="..." attributes on the inputs below
		const result = createUserSchema.safeParse({
			username: formData.get("username"),
			password: formData.get("password"),
			role: formData.get("role"),
		});

		// if zod validation failed, grab the first readable error message and stop before calling the API
		if (!result.success) {
			setError(
				result.error.issues[0]?.message ?? "Kontrollera uppgifterna.",
			);
			return;
		}

		setIsSubmitting(true);

		try {
			// result.data is now guaranteed to be valid & properly typed by zod (matches CreateUser)
			await registerUser(result.data);

			// marks the ['admin', 'users'] cache as outdated, which makes StaffList automatically refetch
			// so the new user shows up in the table without a manual refresh
			await queryClient.invalidateQueries({
				queryKey: ["admin", "users"],
			});

			setSuccess(`Kontot för ${result.data.username} har skapats.`);

			// built-in form method that clears all inputs back to their default values (like defaultValue="staff")
			form.reset();

			// the ?.() means "only call onSuccess if the parent actually passed one in"
			onSuccess?.();
		} catch (err) {
			setError(
				err instanceof Error
					? err.message
					: "Kunde inte skapa personalkontot.",
			);
		} finally {
			// always re-enable the submit button whether the request succeeded or failed
			setIsSubmitting(false);
		}
	}

	return (
		// using noValidate to allow our own custom zod messages through and display instead of the built in browser pop ups
		<form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
			{/* username + password side by side on bigger screens, stacked on mobile */}
			<div className="grid gap-4 sm:grid-cols-2">
				<div className="space-y-1.5">
					{/* htmlFor matches the input's id so clicking the label focuses the input */}
					<label
						htmlFor="staff-username"
						className="block text-sm font-bold"
					>
						Användarnamn
					</label>

					<input
						id="staff-username"
						// name is what FormData uses as the key when we do formData.get('username')
						name="username"
						type="text"
						// tells the browser not to autofill the admin's own saved username into this field
						autoComplete="off"
						// native browser validation — acts as a first line of defense before handleSubmit even runs
						required
						minLength={4}
						pattern="[a-zA-Z0-9]+"
						// links the helper <p> below to this input for screen readers
						aria-describedby="staff-username-help"
						className={inputClasses}
					/>

					<p
						id="staff-username-help"
						className="text-xs text-text-secondary"
					>
						Minst 4 tecken (a–z och siffror).
					</p>
				</div>

				<div className="space-y-1.5">
					<label
						htmlFor="staff-password"
						className="block text-sm font-bold"
					>
						Lösenord
					</label>

					<input
						id="staff-password"
						name="password"
						type="password"
						// tells password managers this is for a brand new account, not the admin's current login
						autoComplete="new-password"
						required
						minLength={6}
						// \S+ means "no whitespace characters allowed"
						pattern="\S+"
						aria-describedby="staff-password-help"
						className={inputClasses}
					/>

					<p
						id="staff-password-help"
						className="text-xs text-text-secondary"
					>
						Minst 6 tecken, inga blanksteg.
					</p>
				</div>
			</div>

			<div className="max-w-xs space-y-1.5">
				<label htmlFor="staff-role" className="block text-sm font-bold">
					Behörighet
				</label>

				{/* defaultValue is used instead of value because this is an uncontrolled input */}
				<select
					id="staff-role"
					name="role"
					defaultValue="staff"
					className={inputClasses}
				>
					<option value="staff">Personal</option>
					<option value="admin">Admin</option>
				</select>
			</div>

			{/* role="alert" announces errors immediately to screen readers */}
			{error && (
				<p
					role="alert"
					className="text-sm font-semibold text-brand-primary"
				>
					{error}
				</p>
			)}

			{/* role="status" announces non-urgent updates (like success) politely */}
			{success && (
				<p
					role="status"
					className="text-sm font-bold text-text-primary"
				>
					{success}
				</p>
			)}

			<Button type="submit" disabled={isSubmitting}>
				{isSubmitting ? "Skapar konto..." : "Skapa konto"}
			</Button>
		</form>
	);
}
