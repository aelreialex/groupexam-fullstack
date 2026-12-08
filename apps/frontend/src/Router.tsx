import {
    createBrowserRouter,
    RouterProvider,
    redirect,
} from "react-router-dom";

import CustomerLayout from "./layouts/CustomerLayout";
import StaffLayout from "./layouts/StaffLayout";

import { getCurrentUser } from "@app/auth";
import { HomePage } from "@app/home-page";
import { MenuPage } from "@app/menu-page";
import { MenuManagementPage } from "@app/menu-management-page";
import { CheckoutPage } from "@app/checkout-page";
import { PaymentResultPage } from "@app/payment-result-page";
import { StaffPage } from "@app/staff-page";
import { StaffOrdersPage } from "@app/staff-orders-page";
import { AdminPage } from "@app/admin-page";

async function adminLoader() {
    const user = await getCurrentUser();

    if (!user) {
        return redirect("/staff");
    }

    if (user.role !== "admin") {
        return redirect("/staff/orders");
    }

    return user;
}

const router = createBrowserRouter([
    {
        path: "/",
        element: <CustomerLayout />,
        children: [
            {
                index: true,
                element: <HomePage />,
            },
            {
                path: "/menu",
                element: <MenuPage />,
            },
            {
                path: "/checkout",
                element: <CheckoutPage />,
            },
            {
                path: "/order/:orderId",
                element: <PaymentResultPage />,
            },
            // {
            //   path: "/checkout/cancel",
            //   element: <PaymentResultPage />,
            // },
        ],
    },
    {
        path: "/staff",
        element: <StaffLayout />,
        children: [
            {
                index: true,
                element: <StaffPage />,
            },
            {
                path: "orders",
                element: <StaffOrdersPage />,
            },
            {
                path: "admin",
                loader: adminLoader,
                element: <AdminPage />,
            },
            {
                path: "menu",
                element: <MenuManagementPage />,
            },
        ],
    },
]);

function Router() {
    return <RouterProvider router={router} />;
}

export default Router;
