import type { ReactNode } from "react";

type ProductCardGridProps = {
    children?: ReactNode;
};

export function ProductCardManagementGrid({ children }: ProductCardGridProps) {
    return (
        <div className="border-1 border-border-dark-section-alternate rounded-md overflow-hidden">
            <div className="hidden min-[720px]:grid bg-bg-surface-muted text-text-secondary rounded-t-md grid-cols-[minmax(0,2.5fr)_1fr_1fr_0.9fr] items-center px-6 py-4 text-xs font-semibold uppercase tracking-wider">
                <p>RÄTT</p>
                <p>KATEGORI</p>
                <p>PRIS</p>
                <p>FLYTTA RÄTT</p>
            </div>
            <div className="grid grid-cols-1 ">{children}</div>
        </div>
    );
}
