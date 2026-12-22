import { SidebarList, type SidebarListProps } from "./sidebar.list";

interface SidebarProps {
    sidebar_open: boolean;
};

const SIDEBAR_LIST: SidebarListProps[] = [
    { label: "Dashboard", route: '/dashboard' },
    { label: "Settings", route: '/settings' }
];

export function Sidebar({ sidebar_open }: SidebarProps) {
    return (
        <aside className={`w-sidebar shrink-0 border-r h-screen gap-xl border-border transition-transform duration-200 px-lg pt-section ${sidebar_open ? 'translate-x-0' : 'translate-x-full'}`}>
            {SIDEBAR_LIST.map((item) => (
                <SidebarList
                    key={item.route}
                    label={item.label}
                    route={item.route}
                />
            ))}
        </aside>
    );
};