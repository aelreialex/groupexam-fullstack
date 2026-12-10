import { ProductManagementCard } from "@app/product-management-card";
import { ProductCardManagementGrid } from "@app/product-card-management-grid";
import { Section } from "@app/section";
import { SectionTitle } from "@app/section-title";
import { getAllProducts, updateProductStatus } from "../../core/menu/menu.api";
import { useQueryClient, useMutation, useQuery } from "@tanstack/react-query";
import { UtensilsCrossed, Coffee, CirclePause } from "lucide-react";
import { useState } from "react";

type MealStatus = "lunch" | "menu" | "inactive";

export function MenuManagementPage() {
    const [activeMenu, setActiveMenu] = useState("Menu");
    const [error, setError] = useState<string | null>(null);
    const [lunchError, setLunchError] = useState<string | null>(null);
    const queryClient = useQueryClient();

    // Hämtar alla rätter så att de kan visas och hämtas om vid ändring

    const {
        data: allProducts,
        isPending,
        isError,
    } = useQuery({
        queryKey: ["products"],
        queryFn: getAllProducts,
    });

    // Uppdaterar status (lunch, meny eller inaktiv) och hämtar om listan vid lyckat anrop

    const statusMutation = useMutation({
        mutationFn: async ({
            itemId,
            status,
        }: {
            itemId: string;
            status: MealStatus;
        }) => {
            const updateData =
                status === "lunch"
                    ? { isLunch: true, onMenu: true }
                    : status === "menu"
                      ? { isLunch: false, onMenu: true }
                      : { isLunch: false, onMenu: false };

            return updateProductStatus(itemId, updateData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
            setError(null);
        },
        onError: (error) => {
            console.error("Kunde inte uppdatera status:", error);
            setError("Kunde inte uppdatera rätten. Försök igen.");
            scrollToTop();
        },
    });

    console.log(allProducts?.meals);

    // Filtrerar och håller koll så att inte mer än 3 st är på
    // lunchmenyn om det inte är 3 flyttar den ett meal till lunchmenyn

    const scrollToTop = (): void => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleMoveToLunch = (itemId: string): void => {
        const test = allProducts?.meals.filter((meal) => {
            return meal.isLunch;
        });

        if (!test) {
            return;
        }

        if (test.length >= 3) {
            setLunchError("Det finns redan max antal lunchrätter (3)");
            scrollToTop();
            return;
        }
        statusMutation.mutate({ itemId, status: "lunch" });
    };

    // Flyttar en rätt så att den är aktiv på menyn

    const handleMoveToMenu = (itemId: string): void => {
        statusMutation.mutate({ itemId, status: "menu" });
    };

    // Flyttar en rätt så den är inaktiv och inte med på menyn

    const handleMoveToInactive = (itemId: string): void => {
        statusMutation.mutate({ itemId, status: "inactive" });
    };

    if (isPending) return <p>Laddar rätter...</p>;
    if (isError) return <p>Något gick fel vid hämtning.</p>;

    //Filtrerar baserat på vilken meny du har aktiverat

    const filteredItems = allProducts.meals.filter((item) => {
        if (activeMenu === "Menu") return item.onMenu === true && !item.isLunch;
        if (activeMenu === "Lunch") return item.isLunch === true;
        if (activeMenu === "Inactive menu") return item.onMenu === false;
        return false;
    });

    // Håller koll på hur många rätter som finns i varje array för
    // menyn, lunchmenyn och inaktiva menyn

    const counts = allProducts.meals.reduce(
        (acc, meal) => {
            if (meal.onMenu === true && !meal.isLunch) {
                acc.menu += 1;
            } else if (meal.isLunch) {
                acc.lunch += 1;
            } else {
                acc.inactive += 1;
            }
            return acc;
        },
        { menu: 0, lunch: 0, inactive: 0 },
    );

    return (
        <Section>
            <div className="mb-6 flex flex-col">
                <SectionTitle as="h1" eyebrow="">
                    Meny & Lunch
                </SectionTitle>
                {/* <p className="">korv, mos och allt däremellan</p> */}
            </div>

            <ul className="flex border-b border-interactive-disabled mb-8 gap-7">
                <li>
                    <button
                        type="button"
                        onClick={() => setActiveMenu("Menu")}
                        className={`cursor-pointer inline-flex text-sm items-center justify-center gap-2 px-2 py-2 ${
                            activeMenu === "Menu"
                                ? "text-brand-primary font-bold border-b-3 pb-2"
                                : "text-text-secondary font-medium hover:text-text-primary transition-transform duration-155"
                        }`}
                    >
                        <UtensilsCrossed className="h-4 w-4 shrink-0 max-[550px]:hidden" />
                        <p className="">Meny</p>
                        <span
                            className={` ${
                                activeMenu === "Menu"
                                    ? "text-white text-xs rounded-sm bg-brand-primary px-2 py-1"
                                    : "text-xs bg-bg-surface px-2 py-1 rounded-sm"
                            }`}
                        >
                            {counts.menu}
                        </span>
                    </button>
                </li>
                <li>
                    <button
                        type="button"
                        onClick={() => setActiveMenu("Lunch")}
                        className={`cursor-pointer inline-flex text-sm items-center justify-center gap-2 px-2 py-2 ${
                            activeMenu === "Lunch"
                                ? "text-brand-primary font-bold border-b-3 pb-2"
                                : "text-text-secondary font-medium hover:text-text-primary transition-transform duration-55"
                        }`}
                    >
                        <Coffee className="h-4 w-4 shrink-0 max-[550px]:hidden" />
                        Lunch
                        <span
                            className={` ${
                                activeMenu === "Lunch"
                                    ? "text-white text-xs rounded-sm bg-brand-primary px-2 py-1"
                                    : "text-xs bg-bg-surface px-2 py-1 rounded-sm"
                            }`}
                        >
                            {counts.lunch}
                        </span>
                    </button>
                </li>
                <li>
                    <button
                        type="button"
                        onClick={() => setActiveMenu("Inactive menu")}
                        className={`cursor-pointer inline-flex text-sm items-center justify-center gap-2 px-2 py-2 ${
                            activeMenu === "Inactive menu"
                                ? "text-brand-primary font-bold border-b-3 pb-2"
                                : "text-text-secondary font-medium hover:text-text-primary transition-transform duration-55"
                        }`}
                    >
                        <CirclePause className="h-4 w-4 shrink-0 max-[550px]:hidden" />
                        Inaktiv meny
                        <span
                            className={` ${
                                activeMenu === "Inactive menu"
                                    ? "text-white text-xs rounded-sm bg-brand-primary px-2 py-1"
                                    : "text-xs bg-bg-surface px-2 py-1 rounded-sm"
                            }`}
                        >
                            {counts.inactive}
                        </span>
                    </button>
                </li>
            </ul>
            <p className="mb-8 text-sm text-text-secondary">
                {filteredItems.length} rätter
            </p>
            {error && (
                <div className="mb-4 flex items-center justify-between rounded-sm border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-800">
                    <p>{error}</p>
                    <button
                        type="button"
                        onClick={() => setError(null)}
                        className="cursor-pointer text-xs font-semibold"
                    >
                        Stäng
                    </button>
                </div>
            )}
            {lunchError && (
                <div
                    role="status"
                    className="mb-4 flex items-center justify-between rounded-sm border border-dark-section-alternate bg-amber-50 px-4 py-2 text-sm text-amber-900"
                >
                    <p>{lunchError}</p>
                    <button
                        type="button"
                        onClick={() => setLunchError(null)}
                        className="cursor-pointer text-xs font-semibold"
                    >
                        Stäng
                    </button>
                </div>
            )}
            <ProductCardManagementGrid>
                {filteredItems.length > 0 ? (
                    filteredItems?.map((meal) => (
                        <ProductManagementCard
                            menu={activeMenu}
                            key={meal._id}
                            product={meal}
                            imageSrc={meal.image}
                            imageAlt={meal.name}
                            onMoveToLunch={handleMoveToLunch}
                            onMoveToMenu={handleMoveToMenu}
                            onMoveToInactive={handleMoveToInactive}
                        />
                    ))
                ) : (
                    <p className="flex justify-center text-text-secondary p-5">
                        Finns inget under - {activeMenu}
                    </p>
                )}
            </ProductCardManagementGrid>
        </Section>
    );
}
