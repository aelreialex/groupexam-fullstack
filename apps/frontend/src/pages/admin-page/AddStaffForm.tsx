export function AddStaffForm() {
	return (
		<div className='mt-4 space-y-4'>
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
			</div>
		</div>
	);
}
