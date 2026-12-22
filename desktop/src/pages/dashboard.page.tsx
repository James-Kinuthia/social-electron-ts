import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { List, type ListProps } from "../components/ui/list";

const NOTES: ListProps[] = [
    { title: "Template Stack", description: "React (with compiler), TypeScript, TailwindCSS" },
    { title: "Folder Structure", description: "there are folders for components, hooks, providers, context, apis, types and utils" },
    { title: "Packages Included", description: "better-auth(^1.7.30), react(^19.3.0), react-dom(^19.3.1), react-hot-toast('^2.6.1'), react-router-dom(^7.18.7) and TailwindCSS v4" },
    { title: "Authentication providers", description: "Users can sign in using Google or GitHub. The data is connected to the backend database" },
    { title: "Backend Structure", description: "The backend is made with Bun and Express and follows a folder structure inspired by NestJS with a src folder enclosing the modules, types, config, migrations, utils and lib folders" },
    { title: "About Google", description: "Google's OAuth's policy rejects localhost requests and will return an error if you choose to use it as a provider. Use a working or valid URL for Google OAuth" },
    { title: "Template Features", description: "The template comes with Neon object configuration with a bucket for handling file uploads with Multer, a better Auth social authentication, PostgreSQL for user handling along with their preferred preferences and logs for backend and client requests." }
];

export default function DashboardPage() {
    const { user } = useAuth();
    if (!user) return <Navigate to='/login' replace />;

    return (
        <>
            <header className="flex items-start justify-between gap-lg">
                <div className="flex flex-col gap-sm">
                    <h1 className="font-headline text-headline-lg text-foreground">Dashboard</h1>
                    <span className="font-label text-label-sm text-foreground">Signed in as {user.name}</span>
                </div>
            </header>
            {NOTES.map((note) => (
                <List
                    key={note.title}
                    title={note.title}
                    description={note.description}
                />

            ))}
        </>
    );
};