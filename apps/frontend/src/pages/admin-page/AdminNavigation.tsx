import { Link } from 'react-router-dom';

const plannedPages = ['Personal', 'Lager', 'Meny & lunch', 'Försäljning'];

export function AdminNavigation() {
	return (
		<nav
			aria-label='Administration'
			className='mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border-strong pb-4'>
			<div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
				<Link
					to='/staff/admin'
					aria-current='page'
					className='border-b-4 border-brand-primary pb-2 font-alfa-slab-one text-brand-primary'>
					Översikt
				</Link>

				{plannedPages.map((label) => (
					<button
						key={label}
						type='button'
						disabled
						title='Planerad funktion'
						className='cursor-default pb-2 font-alfa-slab-one text-text-primary'>
						{label}
					</button>
				))}
			</div>

			<Link
				to='/staff/orders'
				className='inline-flex items-center justify-center rounded-sm border-2 border-border-strong bg-bg-surface px-4 py-2 font-alfa-slab-one text-sm shadow-[3px_3px_0_var(--color-border-strong)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-strong'>
				Öppna orderhantering
			</Link>
		</nav>
	);
}
