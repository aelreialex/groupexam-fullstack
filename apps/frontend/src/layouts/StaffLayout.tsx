import { useEffect, useState } from "react";
import { ArrowLeft, Menu } from "lucide-react";
import {
	Link,
	Navigate,
	Outlet,
	useLoaderData,
	useOutletContext,
} from "react-router-dom";
import { authenticatedUserSchema, type AuthenticatedUser } from "@app/shared";
import { StaffSidebar } from "@app/staff-sidebar";

// helper function written by AI, to help fix keyboard navigation on the sidebar between dekstop and mobile view
const useIsDesktop = () => {
	const [isDesktop, setIsDesktop] = useState(() =>
		typeof window !== "undefined"
			? window.matchMedia("(min-width: 1024px)").matches
			: true,
	);

	useEffect(() => {
		// matches the tailwinds "lg" breakpoint
		const mediaQuery = window.matchMedia("(min-width: 1024px)");

		const handleChange = (event: MediaQueryListEvent) => {
			setIsDesktop(event.matches);
		};

		mediaQuery.addEventListener("change", handleChange);
		return () => mediaQuery.removeEventListener("change", handleChange);
	}, []);

	return isDesktop;
};

// layout for the public /staff login page.
export const PublicStaffLayout = () => {
	return (
		<div className="flex min-h-screen flex-col bg-bg-staff-workspace">
			<div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
				<Link
					to="/"
					className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary underline-offset-4 hover:text-brand-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-strong"
				>
					<ArrowLeft size={16} aria-hidden="true" />
					<span>Tillbaka till Nisses Korvmoj</span>
				</Link>
			</div>

			<main className="w-full flex-1">
				<Outlet />
			</main>
		</div>
	);
};

// layout for when logged in and authenticated
export const ProtectedStaffLayout = () => {
	// retrieves the user from the staff router loader and validates it
	const user = authenticatedUserSchema.parse(useLoaderData());

	const isDesktop = useIsDesktop();
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const isDrawerOpen = !isDesktop && isSidebarOpen;

	return (
		<div className="flex min-h-screen flex-col bg-bg-staff-workspace lg:flex-row">
			<header className="sticky top-0 z-30 flex items-center justify-between border-b border-border-strong bg-bg-staff-header px-4 py-3 lg:hidden">
				<button
					type="button"
					onClick={() => setIsSidebarOpen(true)}
					aria-expanded={isDrawerOpen}
					aria-controls="staff-sidebar"
					aria-label="Öppna meny"
					className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-border-strong bg-bg-surface px-2.5 py-1.5 text-base font-bold text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong"
				>
					<Menu size={18} aria-hidden="true" />
					<span>Meny</span>
				</button>

				<span className="font-alfa-slab-one text-xs tracking-wider text-brand-primary uppercase">
					Nisses · {user.role === "admin" ? "Admin" : "Personal"}
				</span>
			</header>

			<StaffSidebar
				user={user}
				isOpen={isDrawerOpen}
				isDesktop={isDesktop}
				onClose={() => setIsSidebarOpen(false)}
			/>

			<main className="min-w-0 flex-1 2xl:pr-60">
				{/* all authenticated pages gets access to the user data that the router loader fetched */}
				<Outlet context={user} />
			</main>
		</div>
	);
};

// guard for admin-only routes, acts as a middleware inside the router
export const RequireAdmin = () => {
	const user = useOutletContext<AuthenticatedUser>();

	if (user.role !== "admin") {
		return <Navigate to="/staff/orders" replace />;
	}

	// context is used to send the user we fetched with the router loader through this middleware onto the other admin outlets, kinda like normal prop drilling but for outlets
	return <Outlet context={user} />;
};
