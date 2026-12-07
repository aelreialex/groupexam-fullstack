import { io, type Socket } from "socket.io-client";
import {
	SOCKET_NAMESPACES,
	type CustomerClientToServerEvents,
	type CustomerServerToClientEvents,
	type StaffClientToServerEvents,
	type StaffServerToClientEvents,
} from "@app/shared";

const BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export function createOrderTrackingSocket(): Socket<
	CustomerServerToClientEvents,
	CustomerClientToServerEvents
> {
	return io(`${BASE_URL}${SOCKET_NAMESPACES.ORDERS}`);
}

export function createStaffSocket(): Socket<
	StaffServerToClientEvents,
	StaffClientToServerEvents
> {
	return io(`${BASE_URL}${SOCKET_NAMESPACES.STAFF}`, {
		withCredentials: true,
	});
}
