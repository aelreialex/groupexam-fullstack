import { Outlet, useMatch } from "react-router-dom";
import { StaffHeader } from "@app/staff-header";

function StaffLayout() {
    const isOrdersPage = useMatch("/staff/orders") !== null;
    const isAdminPage = useMatch("/staff/admin") !== null;
    const isMenuPage = useMatch("/staff/menu") !== null;
    return (
        <div className="flex flex-col min-h-screen">
            <StaffHeader
                showUserInfo={isOrdersPage || isAdminPage || isMenuPage}
                showCustomerLink={isAdminPage}
            />

            <main className="w-full flex-1">
                <Outlet />
            </main>
        </div>
    );
}

export default StaffLayout;
