import {
	createOrderSchema,
	confirmOrderSchema,
	type ApiResponse,
	type CreateOrder,
	type Order,
	type ConfirmOrder,
} from "@app/shared";

const API_URL = import.meta.env.VITE_API_URL;

export async function createOrder(body: CreateOrder): Promise<Order> {
	const validatedBody = createOrderSchema.parse(body);

	const response = await fetch(`${API_URL}/api/orders`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(validatedBody),
	});

	const result: ApiResponse<Order> = await response.json();

	if (!response.ok || !result.success || !result.data) {
		throw new Error(result.message ?? "Kunde inte skapa beställningen");
	}

	return result.data;
}

export async function confirmOrder(
	orderId: string,
	body: ConfirmOrder,
): Promise<Order> {
	const validatedBody = confirmOrderSchema.parse(body);

	const response = await fetch(`${API_URL}/api/orders/${orderId}/confirm`, {
		method: "PATCH",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(validatedBody),
	});

	const result: ApiResponse<Order> = await response.json();

	if (!response.ok || !result.success || !result.data) {
		throw new Error(result.message ?? "Kunde inte bekräfta beställningen");
	}

	return result.data;
}

export async function requestOrderConfirmationEmail(
	orderId: string,
	body: ConfirmOrder,
): Promise<Order> {
	const validatedBody = confirmOrderSchema.parse(body);

	const response = await fetch(
		`${API_URL}/api/orders/${orderId}/confirmation-email`,
		{
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(validatedBody),
		},
	);

	const result: ApiResponse<Order> = await response.json();

	if (!response.ok || !result.success || !result.data) {
		throw new Error(
			result.message ?? "Kunde inte skicka orderbekräftelsen",
		);
	}

	return result.data;
}

export async function fetchOrders(): Promise<Order[]> {
	console.log("test");
	const response = await fetch(`${API_URL}/api/orders?paymentStatus=paid`, {
		method: "GET",
		credentials: "include",
	});

	if (!response.ok) {
		throw new Error("Gick inte att hämta ordrar");
	}

	const json: ApiResponse<{ orderslist: Order[] }> = await response.json();

	if (!json.data?.orderslist) {
		throw new Error("Saknar orderlist i svaret från servern");
	}
	console.log(json.data.orderslist);
	return json.data?.orderslist;
}

export async function changeOrderStatus(
	orderId: string,
	orderStatus: string,
): Promise<Order> {
	console.log(orderId, orderStatus);
	const response = await fetch(`${API_URL}/api/orders/${orderId}`, {
		method: "PATCH",
		headers: {
			"Content-Type": "application/json",
		},
		credentials: "include",
		body: JSON.stringify({ orderStatus }),
	});
	if (!response.ok) {
		throw new Error("Kunde inte uppdatera orderstatus");
	}

	const json: ApiResponse<Order> = await response.json();

	if (!json.data) {
		throw new Error("Saknar orderlist i svaret från servern");
	}

	return json.data;
}

// separate from fetchOrders so we dont mess with StaffOrdersPage, only grabs todays paid orders for the admin stats
export async function fetchTodaysPaidOrders(): Promise<Order[]> {
	// sv-SE gives us YYYY-MM-DD which is what the backend date filter expects
	const today = new Date().toLocaleDateString("sv-SE");
	const params = new URLSearchParams({
		paymentStatus: "paid",
		startDate: today,
		endDate: today,
	});

	const response = await fetch(`${API_URL}/api/orders?${params}`, {
		credentials: "include",
	});

	if (!response.ok) {
		throw new Error("Kunde inte hämta dagens beställningar.");
	}

	const result: ApiResponse<{ orderslist: Order[] }> = await response.json();

	if (!result.success || !result.data?.orderslist) {
		throw new Error(result.message ?? "Saknar orderlista i svaret.");
	}

	return result.data.orderslist;
}
