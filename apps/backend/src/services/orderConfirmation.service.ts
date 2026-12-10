import type { Order } from '@app/shared';
import { formatOrderConfirmation } from '../utils/formatOrderConfirmation';
import { sendEmail } from './email.service';

export async function sendOrderConfirmation(order: Order) {
	if (!order.customerEmail) {
		throw new Error('Ordern saknar kundens mejladress');
	}

	const text = formatOrderConfirmation(
		order,
		order.paymentMethod || 'Ej angivet',
	);

	return sendEmail({
		to: order.customerEmail,
		subject: `Orderbekräftelse #${order.orderNumber} - Nisses Korvmoj`,
		text,
	});
}
