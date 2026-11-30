import { useMutation } from '@tanstack/react-query';
import { confirmOrder } from './orders.api';
import type { ConfirmOrder } from '@app/shared';

type ConfirmOrderVariables = {
	orderId: string;
	body: ConfirmOrder;
};

export function usePaymentResult() {
	return useMutation({
		mutationFn: ({ orderId, body }: ConfirmOrderVariables) =>
			confirmOrder(orderId, body),
	});
}
