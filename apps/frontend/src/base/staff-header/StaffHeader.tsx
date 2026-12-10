import { useState } from "react";
import { ArrowLeft, LogOut } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import type { AuthenticatedUser } from "@app/shared";
import logo from "../../assets/images/Logo.svg";
import { logout as logoutUser } from "../../core/auth/auth.api";

type StaffHeaderProps = {
	user?: AuthenticatedUser;
};

type Role = AuthenticatedUser["role"];

type NavItem = {
	label: string;
	to: string;
	roles: Role[];
	enabled: boolean;
	end?: boolean;
};

// Single source of truth for both staff and admin navigation.
// Add a role to `roles` to share a view; flip `enabled: true` once its route exists.
const NAV_ITEMS: NavItem[] = [
	{
		label: "Översikt",
		to: "/staff/admin",
		roles: ["admin"],
		enabled: true,
		end: true,
	},
	{
		label: "Orderhantering",
		to: "/staff/orders",
		roles: ["staff", "admin"],
		enabled: true,
	},
	{
		label: "Lager",
		to: "/staff/stock",
		roles: ["staff", "admin"],
		enabled: false,
	},
	{
		label: "Personal",
		to: "/staff/admin/staff",
		roles: ["admin"],
		enabled: false,
	},
	{
		label: "Meny & lunch",
		to: "/staff/admin/menu",
		roles: ["admin"],
		enabled: false,
	},
	{
		label: "Försäljning",
		to: "/staff/admin/sales",
		roles: ["admin"],
		enabled: false,
	},
];

export function StaffHeader({ user }: StaffHeaderProps) {
	const navigate = useNavigate();
	const [isLoggingOut, setIsLoggingOut] = useState(false);
	const [logoutError, setLogoutError] = useState("");

	const isAdmin = user?.role === "admin";
	const visibleNavItems = user
		? NAV_ITEMS.filter((item) => item.roles.includes(user.role))
		: [];

	async function handleLogout() {
		if (isLoggingOut) return;

		setIsLoggingOut(true);
		setLogoutError("");

		try {
			await logoutUser();
			navigate("/staff", { replace: true });
		} catch (error) {
			setLogoutError(
				error instanceof Error
					? error.message
					: "Utloggning misslyckades. Försök igen.",
			);
		} finally {
			setIsLoggingOut(false);
		}
	}

	return (
		<header className="sticky top-0 z-30 w-full border-b border-border-strong bg-bg-staff-header">
			<div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
				{/* 1. LEFT: Logo (links to customer site) + Role label */}
				<div className="flex items-center gap-4">
					<Link
						to="/"
						title="Till kundsidan"
						aria-label="Nisses Korvmoj – till kundsidan"
						className="shrink-0 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-strong"
					>
						<img src={logo} alt="Nisses Korvmoj" className="w-28" />
					</Link>

					<span
						aria-hidden="true"
						className="hidden h-7 border-l border-border-subtle sm:block"
					/>

					<span className="hidden font-alfa-slab-one text-xs tracking-wider text-brand-primary uppercase sm:inline">
						{isAdmin ? "Admin" : "Personal"}
					</span>
				</div>

				{/* 2. MIDDLE (Desktop) / SECOND ROW (Mobile & Tablet): Role-based Nav */}
				{visibleNavItems.length > 0 && (
					<nav
						aria-label="Personalnavigering"
						className="order-3 flex w-full items-center gap-x-5 gap-y-2 overflow-x-auto border-t border-border-subtle pt-2.5 lg:order-none lg:w-auto lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6"
					>
						{visibleNavItems.map((item) =>
							item.enabled ? (
								<NavLink
									key={item.to}
									to={item.to}
									end={item.end}
									className={({ isActive }) =>
										`whitespace-nowrap border-b-2 py-1 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-strong ${
											isActive
												? "border-brand-primary text-brand-primary"
												: "border-transparent text-text-primary hover:text-brand-primary"
										}`
									}
								>
									{item.label}
								</NavLink>
							) : (
								<span
									key={item.to}
									aria-disabled="true"
									title="Kommer snart"
									className="cursor-not-allowed whitespace-nowrap border-b-2 border-transparent py-1 text-sm font-medium text-text-secondary/50"
								>
									{item.label}
								</span>
							),
						)}
					</nav>
				)}

				{/* 3. RIGHT: Back link (logged out) OR User info + Logout (logged in) */}
				<div className="ml-auto flex items-center gap-4">
					{!user ? (
						<Link
							to="/"
							className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary underline-offset-4 hover:text-brand-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-strong"
						>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Till kundsidan</span>
						</Link>
					) : (
						<>
							<div className="text-right leading-tight sm:block">
								<p className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
									Inloggad som
								</p>
								<p className="text-sm font-bold text-text-primary">
									{user.username}
								</p>
							</div>

							<button
								type="button"
								onClick={handleLogout}
								disabled={isLoggingOut}
								aria-label="Logga ut"
								className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border-l border-border-subtle py-1.5 pl-4 text-sm font-semibold text-text-primary transition-colors hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-strong"
							>
								<LogOut size={16} aria-hidden="true" />
								<span className="hidden sm:inline">
									{isLoggingOut ? "Loggar ut..." : "Logga ut"}
								</span>
							</button>
						</>
					)}
				</div>
			</div>

			{logoutError && (
				<div
					role="alert"
					className="border-t border-border-subtle bg-bg-surface px-4 py-1.5 text-center text-xs font-semibold text-brand-primary"
				>
					{logoutError}
				</div>
			)}
		</header>
	);
}
