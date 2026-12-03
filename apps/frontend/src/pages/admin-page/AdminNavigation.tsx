import { Link } from 'react-router-dom';

const plannesPages = ['Personal', 'Lager', 'Meny & lunch', 'Försäljning'];

export function AdminNavigation() {
	return (
		<nav
			aria-label='Administration'
			className='mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border-strong pb-4'>
			<div className='flex flex-wrap items-center gap-6 gap-y-3'></div>
		</nav>
	);
}
