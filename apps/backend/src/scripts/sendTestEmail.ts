import 'dotenv/config';

const apiKey = process.env.BREVO_API_KEY;
const senderEmail = process.env.BREVO_SENDER_EMAIL;
const senderName = process.env.BREVO_SENDER_NAME;
const recipientEmail = process.env.BREVO_TEST_EMAIL;

if (!apiKey || !senderEmail || !senderName || !recipientEmail) {
	throw new Error('Brevo-inställningar saknas i .env');
}

async function sendTestEmail() {
	const response = await fetch('https://api.brevo.com/v3/smtp/email', {
		method: 'POST',
		headers: {
			'api-key': apiKey!,
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
		body: JSON.stringify({
			sender: {
				name: senderName,
				email: senderEmail,
			},
			to: [{ email: recipientEmail }],
			subject: 'Orderbekräftelsee #123 - TEST',
			textContent: [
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
		}),
	});

	if (!response.ok) {
		throw new Error(
			`Brevo svarade med ${response.status}: ${await response.text()}`,
		);
	}

	const result = await response.json();
	console.log('Brevo har tagit emot mejlet:', result);
}

sendTestEmail().catch((error: unknown) => {
	console.error(
		error instanceof Error ? error.message : 'Mejltestet misslyckades',
	);
	process.exitCode = 1;
});
