import { useQuery } from '@tanstack/react-query';
import { getMenu } from '../../core/menu/menu.api';
import { getMenuIngredients } from '../../core/menu/menu.utils';

export function IngredientStock() {
	const {
		data: menu,
		isPending,
		isError,
	} = useQuery({
		queryKey: ['menu'],
		queryFn: getMenu,
	});

	if (isPending) {
		return <p role='status'>Hämtar lagerstatus...</p>;
	}

	if (isError) {
		return <p role='alert'>Kunde inte hämta lagerstatus.</p>;
	}

	const ingredients = getMenuIngredients(menu);

	return (
		<div className='space-y-3'>
			<p className='text-sm text-text-secondary'>
				Lagerstatus för ingredienser kopplade till den aktuella menyn.
			</p>

			{ingredients.length === 0 ? (
				<p>Inga ingredienser hittades i menyn.</p>
			) : (
				<ul className='divide-y divide-border-subtle'>
					{ingredients.map((ingredient) => (
						<li
							key={ingredient._id}
							className='flex items-center justify-between gap-4 py-3'>
							<span>{ingredient.name}</span>

							<span
								className={`shrink-0 text-sm font-bold ${
									ingredient.inStock
										? 'text-text-secondary'
										: 'text-brand-primary'
								}`}>
								{ingredient.inStock ? 'I lager' : 'Slut'}
							</span>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
