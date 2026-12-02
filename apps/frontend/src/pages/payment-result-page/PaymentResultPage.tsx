import { Check, X } from "lucide-react";
import { Section } from "@app/section";
import { Pamphlet } from "@app/pamphlet";
import { useNavigate } from "react-router-dom";
import { Button } from "@app/button";
import { useParams, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { OrderSummary } from "./OrderSummary";
import { usePaymentResult } from "../../core/orders/usePaymentResults";
import { OrderStatus } from "./OrderStatus";
import { io, Socket } from "socket.io-client";
import { type OrderStatus as OrderStatusType } from "@app/shared";

export function PaymentResultPage() {
    const navigate = useNavigate();
    const { orderId } = useParams();
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get("session_id");
    const [orderStatus, setOrderStatus] = useState<OrderStatusType>("pending");

    const apiUrl = import.meta.env.VITE_API_URL;

    const {
        mutate,
        data: order,
        isPending,
        isIdle,
        isError,
    } = usePaymentResult();

    const hasRequiredParams = Boolean(orderId && sessionId);

    const isLoading = hasRequiredParams && (isIdle || isPending);
    const hasError = !hasRequiredParams || isError;

    useEffect(() => {
        if (!orderId || !sessionId) return;

        mutate({
            orderId,
            body: { sessionId },
        });
    }, [orderId, sessionId, mutate]);

    const isSuccess = order?.paymentStatus === "paid";
    const StatusIcon = isSuccess ? Check : X;

    // Sätter orderStatus till aktuella värdet från det första api anropet 'pending, preparing, ready'

    useEffect(() => {
        if (!order?.status) {
            return;
        }

        setOrderStatus(order.status);
    }, [order?.status]);

    // Websocket implementering för live förändringar exempel. Kunden kan se statusen på sin order Mottagen, Tillagas, Klar att hämtas

    useEffect(() => {
        if (order?.paymentStatus !== "paid") {
            return;
        }

        const socket = io(apiUrl, {
            withCredentials: true,
        });

        console.log(socket);
        socket.emit("order:track", orderId);

        socket.on("order:status", (order) => {
            console.log("We are active order:updated!");
            const status: OrderStatusType = order.status;
            setOrderStatus(status);
        });

        return () => {
            socket?.disconnect();
            console.log("Socket has been disconnected Ordersocket", socket);
        };
    }, [isSuccess]);

    if (isLoading) {
        return <Section>Laddar...</Section>;
    }

    return (
        <Section>
            <div className="flex min-h-[65vh] items-center justify-center py-6">
                <div className="relative w-full max-w-lg">
                    <div
                        className={`absolute left-1/2 top-0 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-border-strong shadow-[3px_3px_0_var(--color-border-strong)]
						${
                            isSuccess && !hasError
                                ? "bg-interactive-primary text-text-primary"
                                : "bg-bg-surface text-brand-primary"
                        }`}
                    >
                        <StatusIcon
                            size={26}
                            strokeWidth={3}
                            aria-hidden="true"
                        />
                    </div>

                    <Pamphlet variant="result">
                        <div className="space-y-4 pt-2 text-center">
                            <div className="space-y-2 font-alfa-slab-one text-brand-primary">
                                <p className="text-xs uppercase tracking-wider">
                                    {isSuccess
                                        ? "Beställningen är klar"
                                        : "Ingen fara"}
                                </p>
                                <h1 className="text-3xl leading-tight sm:text-4xl">
                                    {isSuccess && !hasError ? (
                                        <>
                                            Tack för din
                                            <br />
                                            beställning!
                                        </>
                                    ) : (
                                        <>
                                            Betalningen
                                            <br />
                                            avbröts
                                        </>
                                    )}
                                </h1>
                            </div>

                            <p className="text-sm">
                                {isSuccess && !hasError
                                    ? "Betalningen har genomförts och din beställning är bekräftad."
                                    : "Beställningen har inte slutförts och du har inte blivit debiterad."}
                            </p>

                            {isSuccess && !hasError ? (
                                <>
                                    <div className="border-y border-dashed border-border-subtle py-4">
                                        <p className="text-xs font-bold uppercase tracking-wider">
                                            Ordernummer
                                        </p>

                                        <p className="font-alfa-slab-one text-2xl text-brand-primary">
                                            #{order.orderNumber}
                                        </p>
                                    </div>

                                    <OrderStatus status={orderStatus} />

                                    <OrderSummary order={order} />

                                    <p className="font-kalam text-sm">
                                        Vi har tagit emot beställningen och
                                        börjar grilla.
                                    </p>
                                    <Button onClick={() => navigate("/")}>
                                        Till startsidan
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <div className="space-y-2 border-y border-dashed border-border-subtle py-4">
                                        <h2 className="font-alfa-slab-one text-sm text-brand-primary">
                                            Din beställning väntar kvar.
                                        </h2>
                                        <p className="text-sm">
                                            Du kan gå tillbaka till checkout och
                                            återuppta betalningen när du vill.
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap justify-center gap-3">
                                        <Button
                                            onClick={() =>
                                                navigate("/checkout")
                                            }
                                        >
                                            Tillbaka till checkout
                                        </Button>

                                        <Button
                                            variant="secondary"
                                            onClick={() => navigate("/menu")}
                                        >
                                            Tillbaka till menyn
                                        </Button>
                                    </div>
                                </>
                            )}
                        </div>
                    </Pamphlet>
                </div>
            </div>
        </Section>
    );
}
