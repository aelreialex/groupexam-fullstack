import { useMutation } from '@tanstack/react-query';
import { requestOrderConfirmationEmail } from './orders.api';

type EmailRequest = {
	orderId: string;
	sessionId: string;
};

export function useOrderConfirmationEmail() {
	return useMutation({
		mutationFn: ({ orderId, sessionId }: EmailRequest) =>
			requestOrderConfirmationEmail(orderId, { sessionId }),
	});
}
