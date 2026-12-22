import { NavLink } from "react-router-dom";

export interface SidebarListProps {
    label: string;
    route: string;
};

export function SidebarList({ label, route }: SidebarListProps) {
    return (
        <nav className="flex flex-col w-full gap-xl">
            <NavLink
                to={route}
                className={({ isActive }) =>
                    `flex items-center w-full mb-2 h-9 bg-background text-body-md focus-visible:outline-none focus-visible:border-b-2 focus-visible:border-b-primary ${isActive ?
                        'font-label text-label-lg text-primary border-b-2 border-b-primary'
                        : 'text-foreground border-none text-body-md'
                    }`
                }
            >
                <span>{label}</span>
            </NavLink>
        </nav>
    );
};