import type { Ingredient, Menu } from '@app/shared';

export function getMenuIngredients(menu: Menu): Ingredient[] {
	const allIngredients = [...menu.meals, ...menu.drinks].flatMap((product) => [
		...product.ingredients,
		...product.extras,
		...product.condiments,
	]);

	return [
		...new Map(
			allIngredients.map((ingredient) => [ingredient._id, ingredient]),
		).values(),
	].sort((a, b) => a.name.localeCompare(b.name, 'sv'));
}
