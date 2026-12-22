import { Outlet } from "react-router-dom";
import { Sidebar } from "../ui/navs/sidebar";

export default function AppLayout() {
    return (
        <div className="flex w-screen font-sans flex-1 bg-background text-foreground">
            <Sidebar sidebar_open={true} />
            <main className="flex flex-1 px-section pt-section pb-section">
                <div className="w-full max-w-contenr flex flex-col gap-xl">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};