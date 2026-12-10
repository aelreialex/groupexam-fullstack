import {
    createBrowserRouter,
    RouterProvider,
    redirect,
} from "react-router-dom";

import CustomerLayout from "./layouts/CustomerLayout";
import {
    ProtectedStaffLayout,
    RequireAdmin,
    PublicStaffLayout,
} from "./layouts/StaffLayout";

import { getCurrentUser } from "@app/auth";
import { HomePage } from "@app/home-page";
import { MenuPage } from "@app/menu-page";
import { MenuManagementPage } from "@app/menu-management-page";
import { CheckoutPage } from "@app/checkout-page";
import { PaymentResultPage } from "@app/payment-result-page";
import { StaffPage } from "@app/staff-page";
import { StaffOrdersPage } from "@app/staff-orders-page";
import { AdminPage } from "@app/admin-page";

// react loader, runs async functions before rendering begins
// guards our auth paths and redirects to login page on fail
const staffLoader = async () => {
    const user = await getCurrentUser();

    if (!user) {
        return redirect("/staff");
    }

    return user;
};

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
        children: [
            // login page
            {
                element: <PublicStaffLayout />,
                children: [{ index: true, element: <StaffPage /> }],
            },
            // staff + admin see these
            {
                // the loader itself, children has access to the data with useLoaderData()
                loader: staffLoader,
                element: <ProtectedStaffLayout />,
                children: [
                    {
                        path: "orders",
                        element: <StaffOrdersPage />,
                    },
                    // admin only, using the RequireAdmin as a middleware (since it's not returning any html) and setting the actual element to be displayed as a child with index true
                    {
                        path: "admin",
                        element: <RequireAdmin />,
                        children: [
                            {
                                index: true,
                                element: <AdminPage />,
                            },
                            {
                                path: "menu",
                                element: <MenuManagementPage />,
                            },
                        ],
                    },
                ],
            },
        ],
    },
]);

function Router() {
    return <RouterProvider router={router} />;
}

export default Router;
