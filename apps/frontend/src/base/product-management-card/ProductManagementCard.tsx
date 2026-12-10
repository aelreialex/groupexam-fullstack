import type { Product } from "@app/shared";
import { ArrowLeftRight, Coffee, CirclePause } from "lucide-react";

type ProductCardProps = {
    product: Product;
    imageSrc: string;
    imageAlt: string;
    menu: string;
    onMoveToLunch: (itemId: string) => void;
    onMoveToMenu: (itemId: string) => void;
    onMoveToInactive: (itemId: string) => void;
};

export function ProductManagementCard({
    product,
    menu,
    onMoveToInactive,
    onMoveToLunch,
    onMoveToMenu,
    imageSrc,
    imageAlt,
}: ProductCardProps) {
    const { name, price, description, category } = product; // description, nisseQuote
    // console.log(menu);

    return (
        <article className="border-t border-border-dark-section-alternate bg-bg-surface px-6 py-5">
            <div className="grid w-full grid-cols-1 max-[720px]:gap-2 min-[720px]:grid-cols-[minmax(0,2.5fr)_1fr_1fr_1.5fr] min-[720px]:items-center">
                <div className="flex min-w-0 items-center gap-4 ">
                    <img
                        src={imageSrc}
                        alt={imageAlt}
                        className="h-20 w-24 shrink-0 rounded-md object-cover shadow-xs border border-border-dark-section-alternate"
                    />
                    <div className="flex min-w-0 flex-col items-baseline justify-center gap-1">
                        <h2 className="break-words  font-alfa-slab-one text-lg">
                            {name}
                        </h2>
                        <p className="break-words text-xs leading-relaxed">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="hidden text-center justify-center min-[720px]:flex">
                    <p className="p-2 font-semibold border bg-bg-staff-header border-border-dark-section-alternate text-xs rounded-sm text-text-primary">
                        {category}
                    </p>
                </div>

                <div className="min-w-0 text-center">
                    <p>
                        <span className="font-bold">{price}</span>
                        <span className="text-xs"> kr</span>
                    </p>
                </div>

                <div className="flex items-center justify-center gap-2">
                    {menu === "Menu" && (
                        <>
                            <button
                                type="button"
                                onClick={() => onMoveToLunch(product._id)}
                                className="flex cursor-pointer items-center justify-center gap-1 border p-2 text-xs rounded-sm font-medium text-[#4E5D38] bg-[#DCE2C4] active:scale-[0.98]"
                            >
                                <Coffee className="h-4 w-4 shrink-0" />
                                Till lunch
                            </button>
                            <button
                                type="button"
                                onClick={() => onMoveToInactive(product._id)}
                                className="flex cursor-pointer items-center justify-center gap-1 border p-2 text-xs rounded-sm font-medium border-text-secondary text-text-primary active:scale-[0.98]"
                            >
                                <CirclePause className="h-4 w-4 shrink-0" />
                                Inaktiv meny
                            </button>
                        </>
                    )}

                    {menu === "Lunch" && (
                        <>
                            <button
                                type="button"
                                onClick={() => onMoveToMenu(product._id)}
                                className="flex cursor-pointer items-center justify-center gap-1 border p-2 text-xs font-medium border-text-secondary bg-interactive-primary rounded-sm active:scale-[0.98]"
                            >
                                <ArrowLeftRight className="h-4 w-4 shrink-0" />
                                Till meny
                            </button>
                            <button
                                type="button"
                                onClick={() => onMoveToInactive(product._id)}
                                className="flex cursor-pointer items-center justify-center gap-1 border p-2 text-xs font-medium rounded-sm border-text-secondary text-text-primary active:scale-[0.98]"
                            >
                                <CirclePause className="h-4 w-4 shrink-0" />
                                Inaktiv meny
                            </button>
                        </>
                    )}

                    {menu === "Inactive menu" && (
                        <>
                            <button
                                type="button"
                                onClick={() => onMoveToMenu(product._id)}
                                className="flex cursor-pointer items-center justify-center gap-1 border p-2 text-xs font-medium border-text-secondary bg-interactive-primary rounded-sm active:scale-[0.98]"
                            >
                                <ArrowLeftRight className="h-4 w-4 shrink-0" />
                                Till meny
                            </button>
                            <button
                                type="button"
                                onClick={() => onMoveToLunch(product._id)}
                                className="flex cursor-pointer items-center justify-center gap-1 border p-2 text-xs font-medium rounded-sm text-[#4E5D38] bg-[#DCE2C4] active:scale-[0.98]"
                            >
                                <Coffee className="h-4 w-4 shrink-0" />
                                Till lunch
                            </button>
                        </>
                    )}
                </div>
            </div>
        </article>
    );
}
