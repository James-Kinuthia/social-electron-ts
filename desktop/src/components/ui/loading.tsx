export function Loading() {
    return (
        <div className="w-full max-w-80 flex flex-col gap-lg">
            <h1 data-component-id="typography-display" data-component-type="typography" data-component-variant="display" data-design-text-token="headline-lg" className="font-headline text-headline-lg text-foreground">Quiet Ledger</h1>

            <div className="flex flex-col gap-sm">
                <div className="w-full h-xs bg-border" aria-hidden="true">
                    <div className="w-1/3 h-full bg-primary"></div>
                </div>

                <span data-component-id="typography-meta" data-component-type="typography" data-component-variant="meta" data-design-text-token="label-sm" className="font-label text-label-sm text-foreground">Loading…</span>
            </div>
        </div>
    );
}