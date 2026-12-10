import 'dotenv/config';
import { sendEmail } from '../services/email.service';
import { formatOrderConfirmation } from '../utils/formatOrderConfirmation';

async function sendTestEmail() {
	const recipientEmail = process.env.BREVO_TEST_EMAIL;

	if (!recipientEmail) {
		throw new Error('BREVO_TEST_EMAIL saknas i .env');
	}

	const text = formatOrderConfirmation(
		{
			orderNumber: 123,
			customerName: 'Sara',
			paymentStatus: 'paid',
			price: 115,
			cart: [
				{
					type: 'product',
					name: 'Grillad korv',
					basePrice: 40,
					quantity: 2,
					baseIngredients: [],
					extras: [
						{
							ingredientId: 'test-onion',
							name: 'Rostad lök',
							price: 5,
						},
					],
					condiments: [],
					itemPrice: 45,
					totalItemPrice: 90,
				},
				{
					type: 'product',
					name: 'Läsk',
					basePrice: 25,
					quantity: 1,
					baseIngredients: [],
					extras: [],
					condiments: [],
					itemPrice: 25,
					totalItemPrice: 25,
				},
			],
		},
		'Kort (testdata)',
	);

	const result = await sendEmail({
		to: recipientEmail,
		subject: 'Orderbekräftelse #123 - TEST',
		text: `TEST - påhittad order, ingen betalning har gjorts.\n\n${text}`,
	});

	console.log('Brevo har tagit emot mejlet:', result);
}

sendTestEmail().catch((error: unknown) => {
	console.error(
		error instanceof Error ? error.message : 'Mejltestet misslyckades',
	);
	process.exitCode = 1;
});
