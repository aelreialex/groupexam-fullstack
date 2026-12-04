import type { CreateOrder, Product, ValidatedGeneratedDish } from '@app/shared';
import type { CartItem, CustomCartItem } from './cart.types';

export function createCustomCartItem(
	dish: ValidatedGeneratedDish,
): CustomCartItem {
	return {
		id: crypto.randomUUID(),
		type: 'custom',
		dish,
		quantity: 1,
	};
}

export function toggleSelection(ids: string[], id: string, max: number) {
	if (ids.includes(id)) {
		return ids.filter((selectedId) => selectedId !== id);
	}

	return ids.length < max ? [...ids, id] : ids;
}

export function getUnitPrice(item: CartItem | CustomCartItem) {
	if ('dish' in item) {
		return item.dish.price;
	}

	const extrasPrice = item.selectedExtras.reduce(
		(sum, extra) => sum + extra.price,
		0,
	);

	const condimentsPrice = item.selectedCondiments.reduce(
		(sum, condiment) => sum + condiment.price,
		0,
	);

	return item.product.price + extrasPrice + condimentsPrice;
}

export function getCartTotal(items: (CartItem | CustomCartItem)[]) {
	return items.reduce(
		(total, item) => total + getUnitPrice(item) * item.quantity,
		0,
	);
}

export function getSelectionKey(
	productId: string,
	extras: Product['extras'],
	condiments: Product['condiments'],
) {
	return JSON.stringify([
		productId,
		extras.map((extra) => extra._id).sort(),
		condiments.map((condiment) => condiment._id).sort(),
	]);
}

export function createOrderBody(
	items: (CartItem | CustomCartItem)[],
): CreateOrder {
	return {
		cart: items.map((item) => {
			if ('dish' in item) {
				return {
					type: 'custom',
					name: item.dish.name,
					quantity: item.quantity,
					ingredients: item.dish.ingredients.map(
						(ingredient) => ingredient._id,
					),
					extras: item.dish.extras.map((ingredient) => ingredient._id),
					condiments: item.dish.condiments.map((ingredient) => ingredient._id),
				};
			}

			return {
				type: 'product',
				productId: item.product._id,
				quantity: item.quantity,
				extras: item.selectedExtras.map((extra) => extra._id),
				condiments: item.selectedCondiments.map((condiment) => condiment._id),
			};
		}),
	};
}

// createOrderBody behöver ändras så beroende på type (product/custom) konverterar lite olika
// Vanlig produkt:
// {
//   type: "product",
//   productId: "...",
//   quantity: 1,
//   extras: ["..."],
//   condiments: ["..."]
// }
// AI-genererad rätt:
// {
//   type: "custom",
//   name: "Min specialkorv",
//   quantity: 1,
//   ingredients: ["..."],
//   extras: ["..."],
//   condiments: ["..."]
// }
