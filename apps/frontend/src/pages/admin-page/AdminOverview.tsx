import { useQuery } from "@tanstack/react-query";
import { getAllIngredients } from "../../core/menu/menu.api";
import { fetchTodaysPaidOrders } from "../../core/orders/orders.api";
import { AdminStatCard } from "./AdminStatCard";

import salesIcon from "../../assets/images/admin/sales.svg";
import paidOrdersIcon from "../../assets/images/admin/paid-orders.svg";
import stockIcon from "../../assets/images/admin/stock.svg";

export function AdminOverview() {
	// fetches todays paid orders for the first two stat cards
	const ordersQuery = useQuery({
		queryKey: ["admin", "orders", "today"],
		queryFn: fetchTodaysPaidOrders,
	});

	// uses the same queryKey as IngredientStock so react-query only makes one request and shares the cache
	const ingredientsQuery = useQuery({
		queryKey: ["admin", "ingredients"],
		queryFn: getAllIngredients,
	});

	// skip cancelled orders so they dont inflate todays sales numbers
	const paidOrders = (ordersQuery.data ?? []).filter(
		(order) => order.status !== "cancelled",
	);

	const totalSales = paidOrders.reduce((sum, order) => sum + order.price, 0);

	const outOfStockCount = (ingredientsQuery.data ?? []).filter(
		(ingredient) => !ingredient.inStock,
	).length;

	// show loading dots or a dash on error so the cards stay stable instead of jumping around
	const salesValue = ordersQuery.isPending
		? "..."
		: ordersQuery.isError
			? "-"
			: `${totalSales.toLocaleString("sv-SE")} kr`;

	const orderCountValue = ordersQuery.isPending
		? "..."
		: ordersQuery.isError
			? "-"
			: String(paidOrders.length);

	const stockValue = ingredientsQuery.isPending
		? "..."
		: ingredientsQuery.isError
			? "-"
			: `${outOfStockCount} ${outOfStockCount === 1 ? "ingrediens" : "ingredienser"}`;

	return (
		<div className="mb-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
			<AdminStatCard
				title="Försäljning idag"
				value={salesValue}
				iconSrc={salesIcon}
				note={
					ordersQuery.isError
						? "Kunde inte hämta försäljning"
						: "Betalda beställningar idag"
				}
			/>

			<AdminStatCard
				title="Betalda beställningar"
				value={orderCountValue}
				iconSrc={paidOrdersIcon}
				note={
					ordersQuery.isError
						? "Kunde inte hämta beställningar"
						: "Genomförda idag"
				}
			/>

			<AdminStatCard
				title="Slut i lager"
				value={stockValue}
				iconSrc={stockIcon}
				note={
					ingredientsQuery.isError
						? "Kunde inte hämta lagerstatus"
						: "Av alla registrerade ingredienser"
				}
			/>
		</div>
	);
}
