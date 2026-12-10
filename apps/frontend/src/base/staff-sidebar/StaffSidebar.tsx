import { useState, useEffect, useRef } from "react";
import {
    ClipboardList,
    LayoutDashboard,
    Package,
    TrendingUp,
    Users,
    UtensilsCrossed,
    X,
    type LucideIcon,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import type { AuthenticatedUser } from "@app/shared";
import { logout as logoutUser } from "../../core/auth/auth.api";
import { Button } from "@app/button";

type Role = AuthenticatedUser["role"];
type NavGroup = "drift" | "admin";

// setting it up so we can cleanly add, edit, regroup the nav links and the .map() can just do its thing
type NavItem = {
    label: string;
    to: string;
    icon: LucideIcon;
    group: NavGroup;
    roles: Role[];
    enabled: boolean;
    end?: boolean;
};

const NAV_GROUPS: { id: NavGroup; label: string }[] = [
    { id: "drift", label: "Drift" },
    { id: "admin", label: "Administration" },
];

// one array for all the header links to easily be able to edit roles and grouping
const NAV_ITEMS: NavItem[] = [
    {
        label: "Orderhantering",
        to: "/staff/orders",
        icon: ClipboardList,
        group: "drift",
        roles: ["staff", "admin"],
        enabled: true,
    },
    {
        label: "Lager",
        to: "/staff/stock",
        icon: Package,
        group: "drift",
        roles: ["staff", "admin"],
        enabled: false,
    },
    {
        label: "Översikt",
        to: "/staff/admin",
        icon: LayoutDashboard,
        group: "admin",
        roles: ["admin"],
        enabled: true,
        end: true,
    },
    {
        label: "Personal",
        to: "/staff/admin/staff",
        icon: Users,
        group: "admin",
        roles: ["admin"],
        enabled: false,
    },
    {
        label: "Meny & lunch",
        to: "/staff/admin/menu",
        icon: UtensilsCrossed,
        group: "admin",
        roles: ["admin"],
        enabled: true,
    },
    {
        label: "Försäljning",
        to: "/staff/admin/sales",
        icon: TrendingUp,
        group: "admin",
        roles: ["admin"],
        enabled: false,
    },
];

type StaffSidebarProps = {
    user: AuthenticatedUser;
    isOpen: boolean;
    isDesktop: boolean;
    onClose: () => void;
};

export function StaffSidebar({
    user,
    isOpen,
    onClose,
    isDesktop,
}: StaffSidebarProps) {
    const navigate = useNavigate();
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    const visibleItems = NAV_ITEMS.filter((item) =>
        item.roles.includes(user.role),
    );

    // AI written helper function to handle the sidebar with a keyboard in both desktop and mobile view
    useEffect(() => {
        if (!isOpen) return;

        const previousFocus = document.activeElement;
        closeButtonRef.current?.focus();

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);

            if (previousFocus instanceof HTMLElement) {
                previousFocus.focus();
            }
        };
    }, [isOpen, onClose]);

    const handleLogout = async () => {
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
                    : "Utloggning misslyckades.",
            );
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <>
            {/* the backdrop that dims the content behind and handles outside clicks to close the menu */}
            {isOpen && (
                <div
                    onClick={onClose}
                    aria-hidden="true"
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                />
            )}

            <aside
                id="staff-sidebar"
                inert={!isDesktop && !isOpen}
                aria-label="Personalnavigering"
                className={`
					fixed inset-y-0 left-0 z-50 flex w-60 flex-col
					border-r border-border-strong bg-bg-staff-header
					transition-transform duration-200 ease-in-out
					lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:translate-x-0
					${isOpen ? "translate-x-0" : "-translate-x-full"}
				`}
            >
                <div className="flex items-center justify-between px-5 py-4">
                    <div className="leading-tight">
                        <p className="font-alfa-slab-one text-sm tracking-wide text-brand-primary">
                            NISSES
                        </p>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                            {user.role === "admin"
                                ? "Administration"
                                : "Personal"}
                        </p>
                    </div>

                    <button
                        type="button"
                        ref={closeButtonRef}
                        onClick={onClose}
                        aria-label="Stäng meny"
                        className="cursor-pointer rounded-sm p-1.5 text-text-primary hover:bg-bg-surface lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                {/* middle main area, all links grouped */}
                <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
                    {NAV_GROUPS.map((group) => {
                        const groupItems = visibleItems.filter(
                            (item) => item.group === group.id,
                        );

                        // dont render empty group titles
                        if (groupItems.length === 0) return null;

                        return (
                            <div key={group.id}>
                                <p className="mb-2 px-2.5 text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                                    {group.label}
                                </p>

                                <ul className="space-y-1">
                                    {groupItems.map((item) => {
                                        const Icon = item.icon;

                                        return (
                                            <li key={item.to}>
                                                {item.enabled ? (
                                                    <NavLink
                                                        to={item.to}
                                                        end={item.end}
                                                        onClick={onClose}
                                                        className={({
                                                            isActive,
                                                        }) =>
                                                            `flex items-center gap-3 rounded-sm px-2.5 py-2 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong ${
                                                                isActive
                                                                    ? "border border-border-strong bg-bg-surface font-bold text-brand-primary shadow-[2px_2px_0_var(--color-border-strong)]"
                                                                    : "border border-transparent text-text-primary hover:bg-bg-surface/60 hover:text-brand-primary"
                                                            }`
                                                        }
                                                    >
                                                        <Icon
                                                            size={18}
                                                            aria-hidden="true"
                                                            className="shrink-0"
                                                        />
                                                        <span>
                                                            {item.label}
                                                        </span>
                                                    </NavLink>
                                                ) : (
                                                    <span
                                                        aria-disabled="true"
                                                        title="Kommer snart"
                                                        className="flex cursor-not-allowed items-center gap-3 rounded-sm border border-transparent px-2.5 py-2 text-base font-medium text-text-secondary/50"
                                                    >
                                                        <Icon
                                                            size={18}
                                                            aria-hidden="true"
                                                            className="shrink-0"
                                                        />
                                                        <span>
                                                            {item.label}
                                                        </span>
                                                    </span>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        );
                    })}
                </nav>

                {/* bottom part, user info + logout */}
                <div className="mt-auto border-t border-border-subtle p-4">
                    {logoutError && (
                        <p
                            role="alert"
                            className="mb-2 text-xs font-semibold text-brand-primary"
                        >
                            {logoutError}
                        </p>
                    )}

                    <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 leading-tight">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
                                Inloggad som
                            </p>
                            <p className="truncate text-sm font-bold text-text-primary">
                                {user.username}
                            </p>
                        </div>

                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            title="Logga ut"
                            aria-label="Logga ut"
                        >
                            <span>{isLoggingOut ? "..." : "Logga ut"}</span>
                        </Button>
                    </div>
                </div>
            </aside>
        </>
    );
}
