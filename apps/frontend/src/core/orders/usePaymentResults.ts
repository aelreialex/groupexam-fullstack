import { useMutation } from '@tanstack/react-query';
import { confirmOrder } from './orders.api';
import type { ConfirmOrder } from '@app/shared';
import { useCartStore } from '../cart/cart.store';

type ConfirmOrderVariables = {
	orderId: string;
	body: ConfirmOrder;
};

export function usePaymentResult() {
	const clearCart = useCartStore((state) => state.clearCart);

	return useMutation({
		mutationFn: ({ orderId, body }: ConfirmOrderVariables) =>
			confirmOrder(orderId, body),
		onSuccess: (order) => {
			if (order.paymentStatus === 'paid') {
				clearCart();
			}
		},
	});
}
