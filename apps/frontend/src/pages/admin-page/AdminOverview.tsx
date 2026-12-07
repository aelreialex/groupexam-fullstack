import { useQuery } from '@tanstack/react-query';
import { getMenu } from '../../core/menu/menu.api';
import { getMenuIngredients } from '../../core/menu/menu.utils';
import { AdminStatCard } from './AdminStatCard';

import salesIcon from '../../assets/images/admin/sales.svg';
import paidOrdersIcon from '../../assets/images/admin/paid-orders.svg';
import stockIcon from '../../assets/images/admin/stock.svg';

export function AdminOverview() {
	const {
		data: menu,
		isPending,
		isError,
	} = useQuery({
		queryKey: ['menu'],
		queryFn: getMenu,
	});

	const outOfStockCount = menu
		? getMenuIngredients(menu).filter((ingredient) => !ingredient.inStock)
				.length
		: null;

	return (
		<div className='mb-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3'>
			<AdminStatCard
				title='Försäljning idag'
				value='4 250 kr'
				iconSrc={salesIcon}
				note='Planerad funktion · Exempeldata'
			/>

			<AdminStatCard
				title='Betalda beställningar'
				value='38'
				iconSrc={paidOrdersIcon}
				note='Planerad funktion · Exempeldata'
			/>

			<AdminStatCard
				title='Slut i lager'
				value={isPending || isError ? '-' : `${outOfStockCount} ingredienser`}
				iconSrc={stockIcon}
				note={
					isPending
						? 'Hämtar lagerstatus...'
						: isError
							? 'Kunde inte hämta lagerstatus'
							: 'Ingredienser i den aktuella menyn'
				}
			/>
		</div>
	);
}
