type EmailMessage = {
	to: string;
	subject: string;
	text: string;
};

export async function sendEmail({ to, subject, text }: EmailMessage) {
	const apiKey = process.env.BREVO_API_KEY;
	const senderEmail = process.env.BREVO_SENDER_EMAIL;
	const senderName = process.env.BREVO_SENDER_NAME;

	if (!apiKey || !senderEmail || !senderName) {
		throw new Error('Brevo-inställningar saknas i .env');
	}

	const response = await fetch('https://api.brevo.com/v3/smtp/email', {
		method: 'POST',
		signal: AbortSignal.timeout(15_000),
		headers: {
			'api-key': apiKey,
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
		body: JSON.stringify({
			sender: {
				name: senderName,
				email: senderEmail,
			},
			to: [{ email: to }],
			subject,
			textContent: text,
		}),
	});

	if (!response.ok) {
		throw new Error(
			`Brevo svarade med ${response.status}: ${await response.text()}`,
		);
	}

	return response.json();
}
