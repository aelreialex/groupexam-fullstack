import type { Order, OrderStatus } from "./order";

export const SOCKET_NAMESPACES = {
	STAFF: "/staff",
	ORDERS: "/orders",
};

export interface OrderStatusUpdate {
	orderId: string;
	orderNumber: number;
	status: OrderStatus;
}

// events emitted on "/staff"
export interface StaffServerToClientEvents {
	"order:new": (order: Order) => void;
	"order:updated": (order: Order) => void;
}

export interface StaffClientToServerEvents {}

//events emitted on "/" , customer order tracking
export interface CustomerServerToClientEvents {
	"order:status": (update: OrderStatusUpdate) => void;
}

export interface CustomerClientToServerEvents {
	"order:track": (orderId: string) => void;
}
