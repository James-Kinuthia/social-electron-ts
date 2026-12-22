export interface ListProps {
    title: string;
    description: string;
}

export function List({ title, description }: ListProps) {
    return (
        <ul className="divide-y divide-border border-t border-b border-border">
            <li className="flex flex-col items-start h-row">
                <span className='font-semibold text-body-md text-foreground'>{title}</span>
                <p className="text-label-sm text-popover-foreground tabular-nums">{description}</p>
            </li>
        </ul>
    );
};