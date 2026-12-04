import { useState, type SubmitEvent } from 'react';
import { createUserSchema } from '@app/shared';
import { registerUser } from '@app/auth';
import { Button } from '@app/button';

export function AddStaffForm() {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState('');
	const [success, setSuccess] = useState('');

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (isSubmitting) return;

		const form = event.currentTarget;
		const formData = new FormData(form);

		setError('');
		setSuccess('');

		const result = createUserSchema.safeParse({
			username: formData.get('username'),
			password: formData.get('password'),
			role: formData.get('role'),
		});

		if (!result.success) {
			setError(result.error.issues[0]?.message ?? 'Kontrollera uppgifterna.');
			return;
		}

		setIsSubmitting(true);

		try {
			await registerUser(result.data);
			setSuccess(
				`Kontot för ${result.data.username} har skapats. Exempellistan uppdateras inte ännu.`,
			);
			form.reset();
		} catch (error) {
			setError(
				error instanceof Error
					? error.message
					: 'Kunde inte skapa personalkontot.',
			);
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<form onSubmit={handleSubmit} className='mt-4 space-y-4'>
			<div className='space-y-2'>
				<label htmlFor='staff-username' className='block font-bold'>
					Användarnamn
				</label>

				<input
					id='staff-username'
					name='username'
					type='text'
					autoComplete='off'
					required
					minLength={4}
					pattern='[a-zA-Z0-9]+'
					aria-describedby='staff-username-help'
					className='w-full rounded-sm border-2 border-border-strong bg-bg-surface px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-strong'
				/>

				<p id='staff-username-help' className='text-sm text-text-secondary'>
					Minst fyra tecken. Använd bokstäver a-z och siffror.
				</p>
			</div>

			<div className='space-y-2'>
				<label htmlFor='staff-password' className='block font-bold'>
					Lösenord
				</label>

				<input
					id='staff-password'
					name='password'
					type='password'
					autoComplete='new-password'
					required
					minLength={6}
					pattern='\S+'
					aria-describedby='staff-password-help'
					className='w-full rounded-sm border-2 border-border-strong bg-bg-surface px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-strong'
				/>

				<p id='staff-password-help' className='text-sm text-text-secondary'>
					Minst sex tecken och inga blanksteg.
				</p>

				<div className='space-y-2'>
					<label htmlFor='staff-role' className='block font-bold'>
						Behörighet
					</label>

					<select
						id='staff-role'
						name='role'
						defaultValue='staff'
						className='w-full rounded-sm border-2 border-border-strong bg-bg-surface px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-strong'>
						<option value='staff'>Personal</option>
						<option value='admin'>Admin</option>
					</select>
				</div>

				{error && (
					<p role='alert' className='text-sm text-brand-primary'>
						{error}
					</p>
				)}

				{success && (
					<p role='status' className='text-sm font-bold'>
						{success}
					</p>
				)}

				<Button type='submit' disabled={isSubmitting}>
					{isSubmitting ? 'Skapar konto...' : 'Skapa konto'}
				</Button>
			</div>
		</form>
	);
}
