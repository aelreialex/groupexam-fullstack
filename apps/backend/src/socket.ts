import type { IncomingMessage, Server as HttpServer } from "node:http";
import cookieParser from "cookie-parser";
import type { CorsOptions } from "cors";
import { Server, type Namespace } from "socket.io";
import type {
	CustomerClientToServerEvents,
	CustomerServerToClientEvents,
	StaffClientToServerEvents,
	StaffServerToClientEvents,
	User,
} from "@app/shared";
import { verifyToken } from "./utils/jwt.utils";

// instead of putting socket.io in index.ts, we keep it here as a neutral helper.
// that way index.ts can import routes -> controllers -> services, and services can
// import getIO/getStaffRoom from here without creating a circular import loop.

type RequestWithCookies = IncomingMessage & {
	cookies?: Record<string, string>;
};

type StaffSocketData = {
	user: Omit<User, "password">;
};

// types for "/"
type IOServer = Server<
	CustomerClientToServerEvents,
	CustomerServerToClientEvents
>;

// types for "/staff"
type StaffNamespace = Namespace<
	StaffClientToServerEvents,
	StaffServerToClientEvents,
	Record<string, never>,
	StaffSocketData
>;

// placeholders that start as null when Node first loads the files
// they get filled in once index.ts creates httpServer and calls initSocket()
let io: IOServer | null = null;
let staffRoom: StaffNamespace | null = null;

// setup
export const initSocket = (
	httpServer: HttpServer,
	corsOptions: CorsOptions,
) => {
	// attach socket.io to the same httpServer Express uses so both share port 8080
	io = new Server<CustomerClientToServerEvents, CustomerServerToClientEvents>(
		httpServer,
		{
			cors: corsOptions,
		},
	);

	io.engine.use(cookieParser());

	// ("/")
	// no login/JWT required, customers connect here to track their own order
	io.on("connection", (socket) => {
		console.log("Kund uppkopplad genom socket.io, socket id: ", socket.id);

		// customer sends their orderId after payment, putting them in a private room
		socket.on("order:track", (orderId: string) => {
			socket.join(`order-${orderId}`);
		});
	});

	// ("/staff")
	// separate entrance from "/", every connection here gets checked for a valid JWT cookie
	staffRoom = io.of("/staff") as unknown as StaffNamespace;

	staffRoom.use((socket, next) => {
		const req = socket.request as RequestWithCookies;
		const token = req.cookies?.token;

		// can't reuse  requireAuth middleware here
		if (!token) {
			return next(new Error("Saknas token"));
		}

		try {
			const decoded = verifyToken(token) as Omit<User, "password">;
			// save decoded user onto this socket so we can use it in listeners below
			socket.data.user = decoded;
			next();
		} catch {
			next(new Error("Ogiltig token"));
		}
	});

	// only runs if the JWT middleware above called next() without an error
	staffRoom.on("connection", (socket) => {
		console.log(
			`${socket.data.user.username} uppkopplad genom socket.io med rollen ${socket.data.user.role}`,
		);
	});
};

// because io and staffRoom start as null, TS won't let us call .emit() directly
// these functions check that initSocket() has already run and return the non-null instances
export const getIO = (): IOServer => {
	if (!io) {
		throw new Error("Socket.IO är inte initierad.");
	}
	return io;
};

export const getStaffRoom = (): StaffNamespace => {
	if (!staffRoom) {
		throw new Error("Socket.IO /staff är inte initierad.");
	}
	return staffRoom;
};
