import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Product, ValidatedGeneratedDish } from '@app/shared';
import type { CartItem, CustomCartItem } from './cart.types';
import { MAX_DRINK_QUANTITY, MAX_MEAL_QUANTITY } from './cart.constants';
import { createCustomCartItem, getSelectionKey } from './cart.utils';

type CartState = {
	items: (CartItem | CustomCartItem)[];
	addCustomItem: (dish: ValidatedGeneratedDish) => void;
	addItem: (
		product: Product,
		selectedExtras?: Product['extras'],
		selectedCondiments?: Product['condiments'],
	) => void;
	changeQuantity: (id: string, quantity: number) => void;
	updateItemOptions: (
		id: string,
		selectedExtras: Product['extras'],
		selectedCondiments: Product['condiments'],
	) => void;
	clearCart: () => void;
};

export const useCartStore = create<CartState>()(
	persist(
		(set) => ({
			items: [],

			addCustomItem: (dish) => {
				const newItem = createCustomCartItem(dish);

				set((state) => ({
					items: [...state.items, newItem],
				}));
			},

			addItem: (product, selectedExtras = [], selectedCondiments = []) => {
				// Skapa en unik nyckel baserad på produkten och dess valda tillbehör.
				// Används för att avgöra om samma kombination redan finns i varukorgen.
				const selectionKey = getSelectionKey(
					product._id,
					selectedExtras,
					selectedCondiments,
				);

				// Förbered en ny varukorgsrad med ett unikt ID och startkvantitet 1.
				const newItem: CartItem = {
					id: crypto.randomUUID(),
					product,
					quantity: 1,
					selectedExtras: [...selectedExtras],
					selectedCondiments: [...selectedCondiments],
				};

				set((state) => {
					// Kontrollera om samma produkt med samma tillbehör redan finns i varukorgen.
					const existingItem = state.items.find(
						(item) =>
							'product' in item &&
							getSelectionKey(
								item.product._id,
								item.selectedExtras,
								item.selectedCondiments,
							) === selectionKey,
					);

					// Om kombinationen redan finns, öka kvantiteten istället för att skapa en ny rad.
					if (existingItem) {
						return {
							items: state.items.map((item) =>
								item.id === existingItem.id
									? {
											...item,
											// Begränsa antalet till 5 för drycker och 10 för övriga produkter.
											quantity: Math.min(
												'product' in item && item.product.category === 'drink'
													? MAX_DRINK_QUANTITY
													: MAX_MEAL_QUANTITY,
												item.quantity + 1,
											),
										}
									: item,
							),
						};
					}

					// Om kombinationen inte finns, lägg till den som en ny rad i varukorgen.
					return {
						items: [...state.items, newItem],
					};
				});
			},

			changeQuantity: (id, quantity) => {
				set((state) => {
					// Hitta varukorgsraden och uppdatera dess kvantitet.
					return {
						items: state.items
							.map((item) => {
								// Lämna övriga varukorgsrader oförändrade.
								if (item.id !== id) return item;

								// Bestäm maxgräns: 5 för drycker och 10 för övriga produkter.
								const max =
									'product' in item && item.product.category === 'drink'
										? MAX_DRINK_QUANTITY
										: MAX_MEAL_QUANTITY;

								// Begränsa kvantiteten till intervallet 0–max.
								return {
									...item,
									quantity: Math.max(0, Math.min(max, quantity)),
								};
							})
							// Ta bort varukorgsrader vars kvantitet är 0.
							.filter((item) => item.quantity > 0),
					};
				});
			},

			updateItemOptions: (id, selectedExtras, selectedCondiments) => {
				set((state) => ({
					items: state.items.map((item) =>
						item.id === id && 'product' in item
							? { ...item, selectedExtras, selectedCondiments }
							: item,
					),
				}));
			},

			clearCart: () => set({ items: [] }),
		}),
		{
			name: 'cart-storage',
			storage: createJSONStorage(() => sessionStorage),
		},
	),
);
