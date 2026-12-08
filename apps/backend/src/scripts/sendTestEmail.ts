import 'dotenv/config';
import { sendEmail } from '../services/email.service';

async function sendTestEmail() {
	const recipientEmail = process.env.BREVO_TEST_EMAIL;

	if (!recipientEmail) {
		throw new Error('BREVO_TEST_EMAIL saknas i .env');
	}

	const result = await sendEmail({
		to: recipientEmail,
		subject: 'Orderbekräftelse #123 - TEST',
		text: [
			'Hej Sara!',
			'',
			'Detta är en exempelorder från vårt skolprojekt.',
			'',
			'Ordernummer: 123',
			'',
			'2 x Grillad korv à 45 kr = 90 kr',
			'   Tillval: rostad lök ingår i exempelpriset',
			'1 x Läsk à 25 kr = 25kr',
			'',
			'Totalt: 115 kr',
			'Betalstatus: Betald (testdata)',
			'Betalsätt: Kort (testdata)',
			'',
			'Tack för din beställning!',
			'Nisses Korvmoj',
		].join('\n'),
	});

	console.log('Brevo har tagit emot mejlet:', result);
}

sendTestEmail().catch((error: unknown) => {
	console.error(
		error instanceof Error ? error.message : 'Mejltestet misslyckades',
	);
	process.exitCode = 1;
});
