import type { DishPreview } from './NissesLabModal';

type NissesLabDishProps = {
	dish: DishPreview;
};

export function NissesLabDish({ dish }: NissesLabDishProps) {
	const ingredients = dish.ingredients
		.map((ingredient) => ingredient.name)
		.join(', ');

	const toppings = [...dish.extras, ...dish.condiments]
		.map((ingredient) => ingredient.name)
		.join(', ');

	return (
		<div className='mb-6 space-y-4 border-y border-dashed border-border-subtle py-5'>
			<h3 className='font-alfa-slab-one text-xl'>{dish.name}</h3>

			<p>{ingredients}</p>

			{toppings && <p>{toppings}</p>}

			<div className='flex items-center justify-between gap-4'>
				<span>Pris</span>

				<span className='font-alfa-slab-one text-2xl text-brand-primary'>
					{dish.price} kr
				</span>
			</div>

			<p className='font-kalam text-xl'>{dish.description}</p>
		</div>
	);
}
