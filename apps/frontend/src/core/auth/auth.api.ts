const API_URL = import.meta.env.VITE_API_URL ?? '';
import { type Order, type ApiResponse } from "@app/shared";


type LoginCredentials = {
	username: string;
	password: string;
};

export async function login(credentials: LoginCredentials): Promise<void> {
	const response = await fetch(`${API_URL}/api/auth/login`, {
		method: 'POST',
		headers: {
			'Content-type': 'application/json',
		},
		credentials: 'include',
		body: JSON.stringify(credentials),
	});

	if (!response.ok) {
		throw new Error('Inloggningen misslyckades.');
	}
}


export async function fetchOrders(): Promise<Order[]>{
	console.log('test')
	const response = await fetch(`${API_URL}/api/orders?paymentStatus=paid`, {
	method: 'GET',
	credentials: 'include',
});

	if(!response.ok) {
		throw new Error('Gick inte att hämta ordrar')
	}

	const json: ApiResponse<{ orderslist: Order[] }> = await response.json();

	if (!json.data?.orderslist) {
		throw new Error('Saknar orderlist i svaret från servern');
	}
	console.log(json.data.orderslist)
	return json.data?.orderslist;
}


export async function changeOrderStatus(orderId : string, orderStatus : string): Promise<Order>{
	console.log(orderId, orderStatus)
	const response = await fetch(`${API_URL}/api/orders/${orderId}`, {
		method: 'PATCH',
		headers: {
			'Content-Type': 'application/json',
		},
		credentials: 'include',
		body: JSON.stringify({ orderStatus })
	})
	if (!response.ok) {
			throw new Error('Kunde inte uppdatera orderstatus');
	}

	const json: ApiResponse<Order> = await response.json();
	
	if (!json.data) {
		throw new Error('Saknar orderlist i svaret från servern');
	}

	return json.data;
}