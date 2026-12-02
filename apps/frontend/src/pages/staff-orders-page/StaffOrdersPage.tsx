import { Section } from "@app/section";
import { SectionTitle } from "@app/section-title";
import { OrderCard } from "./OrderCard";
import { changeOrderStatus, fetchOrders } from "../../core/orders/orders.api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { io } from "socket.io-client";
// Hämta riktigt data
// const test = await orders();
// console.log(test)
// Kolla emptystate

export function StaffOrdersPage() {
    const apiUrl = import.meta.env.VITE_API_URL;

    function todaysDay(date = new Date()) {
        return new Intl.DateTimeFormat("sv-SE", { weekday: "long" }).format(
            date,
        );
    }

    const dag = todaysDay() + " • Lunchservering ";

    const queryClient = useQueryClient();

    const {
        data: allOrders = [],
        isPending,
        isError,
    } = useQuery({
        queryKey: ["orders"],
        queryFn: fetchOrders,
        // refetchInterval: 20000, vill vi ha att den refreshar automatiskt eller websocket?
    });

    const statusMutation = useMutation({
        mutationFn: ({ id, nextStatus }: { id: string; nextStatus: string }) =>
            changeOrderStatus(id, nextStatus),
        //   onSuccess: () => {
        //     queryClient.invalidateQueries({ queryKey: ['orders'] });
        // },
    });

    const handleMoveOrder = (orderId: string, nextStatus: string) => {
        statusMutation.mutate({ id: orderId, nextStatus });
    };

    useEffect(() => {
        console.log("useEffect is on!");
        const socket = io(`${apiUrl}/staff`, {
            withCredentials: true,
        });

        console.log(socket);

        socket.on("order:new", () => {
            console.log("We are active order:new is on!");
            queryClient.invalidateQueries({ queryKey: ["orders"] });
        });

        socket.on("order:updated", () => {
            console.log("We are active order:updated!");
            queryClient.invalidateQueries({ queryKey: ["orders"] });
        });

        return () => {
            socket.disconnect();
            console.log("Socket has been disconnected Staffsocket", socket);
        };
    }, []);

    if (isPending) return <p>Laddar beställningar...</p>;
    if (isError) return <p>Något gick fel vid hämtning.</p>;

    // const paidOrders = allOrders.filter((o) => o.paymentStatus === 'paid') behövs ej hämtar bara paid på api anropet

    const pendingOrders = allOrders.filter((o) => o.status === "pending");
    const preparingOrders = allOrders.filter((o) => o.status === "preparing");
    const readyOrders = allOrders.filter((o) => o.status === "ready");

    return (
        <>
            <Section>
                <SectionTitle eyebrow={dag} as="h1">
                    Inkommande beställningar
                </SectionTitle>

                <div className="flex flex-col md:flex-row gap-4 justify-between mt-6">
                    {/* PENDING COLUMN */}
                    <div
                        className="
            bg-bg-surface 
            rounded-md border-2 border-border-subtle
            overflow-hidden
            flex-1
          "
                    >
                        {/* PANEL HEADER */}
                        <div
                            className="
              flex items-center gap-2 
              justify-between
              bg-status-new-order
              p-4
              border-b-3             
            "
                        >
                            <h2
                                className=" 
                text-text-on-status
                font-alfa-slab-one
                text-xl
              "
                            >
                                Ny order
                            </h2>
                            <span
                                className="
                flex size-9 items-center justify-center 
                rounded-full border-2 border-black 
                bg-bg-surface
                font-bold
                text-xl
                aspect-square
              "
                            >
                                {pendingOrders.length}
                            </span>
                        </div>

                        {/* ORDER CARDS */}
                        <div className="flex flex-col gap-4 p-4">
                            {pendingOrders.length > 0 ? (
                                pendingOrders.map((order) => (
                                    <OrderCard
                                        order={order}
                                        key={order._id}
                                        onNextStatus={() =>
                                            handleMoveOrder(
                                                order._id,
                                                "preparing",
                                            )
                                        }
                                    />
                                ))
                            ) : (
                                <p className="flex justify-center text-text-secondary">
                                    Inga beställningar
                                </p>
                            )}
                        </div>
                    </div>

                    {/* PREPARING COLUMN */}
                    <div
                        className="
            bg-bg-surface 
            rounded-md border-2 border-border-subtle
            overflow-hidden
            flex-1
          "
                    >
                        {/* PANEL HEADER */}
                        <div
                            className="
              flex items-center gap-2 
              justify-between
              bg-status-preparing
              p-4
              border-b-3             
            "
                        >
                            <h2
                                className=" 
                text-text-primary
                font-alfa-slab-one
                text-xl
              "
                            >
                                Tillagas
                            </h2>
                            <span
                                className="
                flex size-9 items-center justify-center 
                rounded-full border-2 border-black 
                bg-bg-surface
                font-bold
                text-xl
                aspect-square
              "
                            >
                                {preparingOrders.length}
                            </span>
                        </div>

                        {/* ORDER CARDS */}
                        <div className="flex flex-col gap-4 p-4">
                            {preparingOrders.length > 0 ? (
                                preparingOrders.map((order) => (
                                    <OrderCard
                                        order={order}
                                        key={order._id}
                                        onNextStatus={() =>
                                            handleMoveOrder(order._id, "ready")
                                        }
                                    />
                                ))
                            ) : (
                                <p className="flex justify-center text-text-secondary">
                                    Inga beställningar som behöver tillagas
                                </p>
                            )}
                        </div>
                    </div>

                    {/* READY COLUMN */}
                    <div
                        className="
            bg-bg-surface 
            rounded-md border-2 border-border-subtle
            overflow-hidden
            flex-1
          "
                    >
                        {/* PANEL HEADER */}
                        <div
                            className="
              flex items-center gap-2 
              justify-between 
              bg-status-ready
              p-4
              border-b-3             
            "
                        >
                            <h2
                                className=" 
                text-text-on-status
                font-alfa-slab-one
                text-xl
              "
                            >
                                Klar för hämtning
                            </h2>
                            <span
                                className="
                flex size-9 items-center justify-center 
                rounded-full border-2 border-black 
                bg-bg-surface
                font-bold
                text-xl
                aspect-square
              "
                            >
                                {readyOrders.length}
                            </span>
                        </div>

                        {/* ORDER CARDS */}
                        <div className="flex flex-col gap-4 p-4">
                            {readyOrders.length > 0 ? (
                                readyOrders.map((order) => (
                                    <OrderCard
                                        order={order}
                                        key={order._id}
                                        onNextStatus={() =>
                                            handleMoveOrder(
                                                order._id,
                                                "completed",
                                            )
                                        }
                                    />
                                ))
                            ) : (
                                <p className="flex justify-center text-text-secondary">
                                    Inga beställningar klara för hämtning
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </Section>
        </>
    );
}
