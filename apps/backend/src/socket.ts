import type { IncomingMessage, Server as HttpServer } from "node:http";
import cookieParser from "cookie-parser";
import type { CorsOptions } from "cors";
import { Server, type Namespace } from "socket.io";
import {
	authenticatedUserSchema,
	SOCKET_NAMESPACES,
	type AuthenticatedUser,
	type CustomerClientToServerEvents,
	type CustomerServerToClientEvents,
	type StaffClientToServerEvents,
	type StaffServerToClientEvents,
	type Order,
} from "@app/shared";
import { verifyToken } from "./utils/jwt.utils";

// instead of putting socket.io in index.ts, we keep it here as a neutral helper.
// that way index.ts can import routes -> controllers -> services, and services can
// import getIO/getStaffRoom from here without creating a circular import loop.

type RequestWithCookies = IncomingMessage & {
	cookies?: Record<string, string>;
};

// types for "/staff"
type StaffNamespace = Namespace<
	StaffClientToServerEvents,
	StaffServerToClientEvents,
	Record<string, never>,
	{ user: AuthenticatedUser }
>;

// types for "/orders"
type OrdersNamespace = Namespace<
	CustomerClientToServerEvents,
	CustomerServerToClientEvents
>;

// placeholders that start as null when Node first loads the files
// they get filled in once index.ts creates httpServer and calls initSocket()
let staffNamespace: StaffNamespace | null = null;
let ordersNamespace: OrdersNamespace | null = null;

const getOrderRoom = (orderId: string) => `order-${orderId}`;

// setup
export const initSocket = (
	httpServer: HttpServer,
	corsOptions: CorsOptions,
) => {
	// attach socket.io to the same httpServer Express uses so both share port 8080
	const io = new Server<
		CustomerClientToServerEvents,
		CustomerServerToClientEvents
	>(httpServer, {
		cors: corsOptions,
	});

	io.engine.use(cookieParser());

	// ("/orders")
	// no login/JWT required, customers connect here to track their own order
	ordersNamespace = io.of(
		SOCKET_NAMESPACES.ORDERS,
	) as unknown as OrdersNamespace;

	ordersNamespace.on("connection", (socket) => {
		console.log("Kund uppkopplad genom socket.io, socket id: ", socket.id);

		// customer sends their orderId after payment, putting them in a private room
		socket.on("order:track", (orderId: string) => {
			socket.join(getOrderRoom(orderId));
		});
	});

	// ("/staff")
	// separate entrance from "/", every connection here gets checked for a valid JWT cookie
	staffNamespace = io.of(
		SOCKET_NAMESPACES.STAFF,
	) as unknown as StaffNamespace;

	staffNamespace.use((socket, next) => {
		const req = socket.request as RequestWithCookies;
		const token = req.cookies?.token;

		if (!token) {
			return next(new Error("Saknas token"));
		}

		try {
			const parsed = authenticatedUserSchema.safeParse(
				verifyToken(token),
			);
			if (!parsed.success) {
				return next(new Error("Ogiltig token"));
			}
			socket.data.user = parsed.data;
			next();
		} catch {
			next(new Error("Ogiltig token"));
		}
	});

	// only runs if the JWT middleware above called next() without an error
	staffNamespace.on("connection", (socket) => {
		console.log(
			`${socket.data.user.username} uppkopplad genom socket.io med rollen ${socket.data.user.role}`,
		);
	});
};

// moved emits here so that the service orders.service.ts is cleaner
export const emitNewOrder = (order: Order) => {
	if (!staffNamespace) throw new Error("Socket.IO /staff är inte initierad.");
	staffNamespace.emit("order:new", order);
};

export const emitOrderUpdated = (order: Order) => {
	if (!staffNamespace) throw new Error("Socket.IO /staff är inte initierad.");
	if (!ordersNamespace)
		throw new Error("Socket.IO /orders är inte initierad.");

	staffNamespace.emit("order:updated", order);
	ordersNamespace.to(getOrderRoom(order._id)).emit("order:status", {
		orderId: order._id,
		orderNumber: order.orderNumber,
		status: order.status,
	});
};
