import type { Product } from "@app/shared";
type ProductCardProps = {
    product: Product;
    imageSrc: string;
    imageAlt: string;
    menu: string;
    onMoveToLunch: (itemId: string) => Promise<void>;
    onMoveToMenu: (itemId: string) => Promise<void>;
    onMoveToInactive: (itemId: string) => Promise<void>;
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
    console.log(menu);

    return (
        <article className="border-t border-border-dark-section-alternate bg-bg-surface px-6 py-5">
            <div className="grid w-full grid-cols-1 min-[720px]:grid-cols-[minmax(0,2.5fr)_1fr_1fr_1.5fr] min-[720px]:items-center">
                {/* 1. Rätt: bild + titel + beskrivning i samma kolumn */}
                <div className="flex min-w-0 items-center gap-4 ">
                    <img
                        src={imageSrc}
                        alt={imageAlt}
                        className="h-20 w-24 shrink-0 rounded-md object-cover shadow-xs"
                    />
                    <div className="flex min-w-0 flex-col items-baseline justify-center gap-1">
                        <h2 className="break-words font-alfa-slab-one text-lg">
                            {name}
                        </h2>
                        <p className="break-words text-xs leading-relaxed">
                            {description}
                        </p>
                    </div>
                </div>

                {/* 2. Kategori */}
                <div className="flex text-center justify-center">
                    <p className="p-2 border text-xs rounded-sm">{category}</p>
                </div>

                {/* 3. Pris */}
                <div className="min-w-0 text-center">
                    <p>
                        <span className="font-bold">{price}</span>
                        <span className="text-xs"> kr</span>
                    </p>
                </div>

                {/* 4. Flytta rätt */}
                <div className="flex items-center justify-center gap-2">
                    {menu === "Menu" && (
                        <>
                            <button
                                type="button"
                                onClick={() => onMoveToLunch(product._id)}
                                className="border p-2 text-xs rounded-sm bg-lightgreen text-[#4E5D38] bg-[#DCE2C4]"
                            >
                                Till lunch
                            </button>
                            <button
                                type="button"
                                onClick={() => onMoveToInactive(product._id)}
                                className="border p-2 text-xs rounded-sm"
                            >
                                Inaktiv meny
                            </button>
                        </>
                    )}

                    {menu === "Lunch" && (
                        <>
                            <button
                                type="button"
                                onClick={() => onMoveToMenu(product._id)}
                                className="border p-2 text-xs bg-interactive-primary rounded-sm"
                            >
                                Till meny
                            </button>
                            <button
                                type="button"
                                onClick={() => onMoveToInactive(product._id)}
                                className="border p-2 text-xs rounded-sm"
                            >
                                Inaktiv meny
                            </button>
                        </>
                    )}

                    {menu === "Inactive menu" && (
                        <>
                            <button
                                type="button"
                                onClick={() => onMoveToMenu(product._id)}
                                className="border p-2 text-xs bg-interactive-primary rounded-sm"
                            >
                                Till meny
                            </button>
                            <button
                                type="button"
                                onClick={() => onMoveToLunch(product._id)}
                                className="border p-2 text-xs rounded-sm text-[#4E5D38] bg-[#DCE2C4]"
                            >
                                Till lunch
                            </button>
                        </>
                    )}
                </div>
            </div>
        </article>
    );
}
