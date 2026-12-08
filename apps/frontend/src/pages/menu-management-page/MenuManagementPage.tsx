import type { Menu } from "@app/shared";
import { useEffect, useState } from "react";
import { ProductManagementCard } from "@app/product-management-card";
import { ProductCardManagementGrid } from "@app/product-card-management-grid";
import { Section } from "@app/section";
import { SectionTitle } from "@app/section-title";
import { getMenu } from "../../core/menu/menu.api";

type MenuSection = "Menu" | "Lunch" | "Inactive menu";

export function MenuManagementPage() {
    const [menu, setMenu] = useState<Menu>();
    const [activeMenu, setActiveMenu] = useState<MenuSection>("Menu");

    useEffect(() => {
        async function loadMenu() {
            const data = await getMenu();
            console.log("Hämtad meny:", data);
            setMenu(data);
        }

        loadMenu();
    }, []);

    async function handleMoveToLunch(itemId: string) {
        console.log(itemId, "lunch");
    }

    async function handleMoveToMenu(itemId: string) {
        console.log(itemId, "menu");
    }

    async function handleMoveToInactive(itemId: string) {
        console.log(itemId, "inactive");
    }

    // Filtrera ut menyn efter islunch-boolean onmenu-boolean
    if (!menu) {
        return;
    }

    const filteredItems = menu.meals.filter((item) => {
        if (activeMenu === "Menu") return item.onMenu === true && !item.isLunch;
        if (activeMenu === "Lunch") return item.isLunch === true;
        if (activeMenu === "Inactive menu") return !item.onMenu;
        return false;
    });

    console.log(filteredItems);
    return (
        <Section>
            <div className="mb-6 flex flex-col">
                <SectionTitle as="h1" eyebrow="">
                    Meny & Lunch
                </SectionTitle>
                <p>korv, mos och allt däremellan</p>
            </div>

            <ul className="flex border-b border-interactive-disabled mb-20 gap-5">
                <li>
                    <button
                        type="button"
                        onClick={() => setActiveMenu("Menu")}
                        className={`inline-flex items-center justify-center gap-2 px-4 py-2 ${
                            activeMenu === "Menu"
                                ? "text-brand-primary border-b-2 pb-2"
                                : "text-text-secondary"
                        }`}
                    >
                        Meny
                    </button>
                </li>
                <li>
                    <button
                        type="button"
                        onClick={() => setActiveMenu("Lunch")}
                        className={`inline-flex items-center justify-center gap-2 px-4 py-2 ${
                            activeMenu === "Lunch"
                                ? "text-brand-primary border-b-2 pb-2"
                                : "text-text-secondary"
                        }`}
                    >
                        Lunch
                    </button>
                </li>
                <li>
                    <button
                        type="button"
                        onClick={() => setActiveMenu("Inactive menu")}
                        className={`inline-flex items-center justify-center gap-2 px-4 py-2 ${
                            activeMenu === "Inactive menu"
                                ? "text-brand-primary border-b-2 pb-2"
                                : "text-text-secondary"
                        }`}
                    >
                        Inactive meny
                    </button>
                </li>
            </ul>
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
                    <p className="flex justify-center text-text-secondary">
                        Finns inget under denna kategori
                    </p>
                )}
            </ProductCardManagementGrid>
        </Section>
    );
}
