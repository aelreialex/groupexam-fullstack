import type { Product, ValidatedGeneratedDish } from '@app/shared';

export type CartItem = {
	id: string;
	product: Product;
	quantity: number;
	selectedExtras: Product['extras'];
	selectedCondiments: Product['condiments'];
};

export type CustomCartItem = {
	id: string;
	type: 'custom';
	dish: ValidatedGeneratedDish;
	quantity: number;
};
