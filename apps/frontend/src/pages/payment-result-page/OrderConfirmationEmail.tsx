import type { Order } from '@app/shared';
import { Button } from '@app/button';
import { useOrderConfirmationEmail } from '../../core/orders/useOrderConfirmationEmail';

type OrderConfirmationEmailProps = {
	order: Order;
	sessionId: string;
};

export function OrderConfirmationEmail({
	order,
	sessionId,
}: OrderConfirmationEmailProps) {
	const emailRequest = useOrderConfirmationEmail();

	const emailSent = Boolean(
		order.confirmationEmailSentAt || emailRequest.data?.confirmationEmailSentAt,
	);

	return (
		<div className='space-y-2'>
			{order.customerEmail ? (
				<>
					<p className='text-sm'>
						Vill du ha orderbekräftelsen till {order.customerEmail}?
					</p>
					<Button
						variant='secondary'
						disabled={emailRequest.isPending || emailSent}
						onClick={() =>
							emailRequest.mutate({
								orderId: order._id,
								sessionId,
							})
						}>
						{emailSent
							? 'Orderbekräftelsen är skickad'
							: emailRequest.isPending
								? 'Skickar...'
								: 'Skicka orderbekräftelsen via mejl'}
					</Button>
				</>
			) : (
				<p className='text-sm'>
					Beställningen saknar en mejladress för orderbekräftelsen.
				</p>
			)}

			<p role='status' className='text-sm'>
				{emailSent && 'Kontrollera din inkorg och skräppost'}
			</p>

			{emailRequest.isError && (
				<p role='alert' className='text-sm text-red-700'>
					{emailRequest.error.message}
				</p>
			)}
		</div>
	);
}
