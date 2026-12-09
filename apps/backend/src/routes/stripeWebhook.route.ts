import express, { Router } from 'express';
import Stripe from 'stripe';
import { confirmOrder } from '../services/orders.service';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

router.post(
	'/',
	express.raw({ type: 'application/json' }),
	async (req, res) => {
		const signature = req.get('stripe-signature');
		const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

		if (!webhookSecret) {
			res.status(500).json({ message: 'Webhook-inställningar saknas' });
			return;
		}

		if (!signature) {
			res.status(400).json({ message: 'Stripe-signatur saknas' });
			return;
		}

		let event: Stripe.Event;

		try {
			event = stripe.webhooks.constructEvent(
				req.body,
				signature,
				webhookSecret,
			);
		} catch {
			res.status(400).json({ message: 'Ogiltig Stripe-signatur' });
			return;
		}

		if (
			event.type !== 'checkout.session.completed' &&
			event.type !== 'checkout.session.async_payment_succeeded'
		) {
			res.sendStatus(200);
			return;
		}

		const session = event.data.object;

		if (session.payment_status !== 'paid') {
			res.sendStatus(200);
			return;
		}

		const orderId = session.metadata?.orderId;

		if (!orderId) {
			console.error(`Stripe-händelse ${event.id} saknar orderId`);
			res.status(500).json({ message: 'Orderreferens saknas' });
			return;
		}

		try {
			await confirmOrder(orderId, session.id, true);
			res.sendStatus(200);
		} catch {
			console.error(`Stripe-händelse ${event.id} kunde inte behandlas`);
			res.status(500).json({ message: 'Betalningsbekräftelsen misslyckades' });
		}
	},
);

export default router;
