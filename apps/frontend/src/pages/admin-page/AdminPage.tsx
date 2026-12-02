import { Section } from '@app/section';

export function AdminPage() {
	return (
		<Section>
			<h1 className='font-alfa-slab-one text-4xl text-brand-primary'>
				Administration
			</h1>
			<p className='mt-3 text-text-secondary'>
				Här håller du koll på korvmojen.
			</p>
		</Section>
	);
}
