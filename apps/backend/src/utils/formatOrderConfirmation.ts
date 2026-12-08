import type { Order } from '@app/shared';

type ConfirmationOrder = Pick<
	Order,
	'orderNumber' | 'customerName' | 'cart' | 'price' | 'paymentStatus'
>;

const paymentMethodLabels: Record<string, string> = {
	card: 'Kort',
	link: 'Link',
	klarna: 'Klarna',
	swish: 'Swish',
};

export function formatOrderConfirmation(
	order: ConfirmationOrder,
	paymentMethod: string,
): string {
	if (order.paymentStatus !== 'paid') {
		throw new Error('Ordern måste vara betald före orderbekräftelsen');
	}

	const formatPrice = (price: number) =>
		new Intl.NumberFormat('sv-SE', {
			style: 'currency',
			currency: 'SEK',
		}).format(price);

	const itemLines = order.cart.flatMap((item) => {
		const lines = [
			`${item.quantity} x ${item.name} à ${formatPrice(item.itemPrice)} = ${formatPrice(item.totalItemPrice)}`,
		];

		if (item.extras.length > 0) {
			lines.push(
				` Tillval: ${item.extras.map((extra) => extra.name).join(', ')}`,
			);
		}

		if (item.condiments.length > 0) {
			lines.push(
				` Såser: ${item.condiments.map((condiment) => condiment.name).join(', ')}`,
			);
		}

		return lines;
	});

	return [
		`Hej ${order.customerName || 'kund'}!`,
		'',
		`Ordernummer: ${order.orderNumber}`,
		'',
		...itemLines,
		'',
		`Totalt: ${formatPrice(order.price)}`,
		'Betalstatus: Betald',
		`Betalsätt: ${paymentMethodLabels[paymentMethod] ?? paymentMethod}`,
		'',
		'Tack för din beställning!',
		'Nisses Korvmoj',
	].join('\n');
}
