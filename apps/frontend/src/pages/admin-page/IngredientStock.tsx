import { useQuery } from '@tanstack/react-query';
import { getMenu } from '../../core/menu/menu.api';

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

	return (
		<p className='text-sm text-text-secondary'>
			Hämtade {menu.meals.length} maträtter att läsa ingredienser från.
		</p>
	);
}
