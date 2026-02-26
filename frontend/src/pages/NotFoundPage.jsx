import { Link } from "react-router-dom";

export default function NotFoundPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950">
            <h1 className="text-6xl font-bold text-brand-600">404</h1>
            <p className="text-xl font-semibold text-gray-700 dark:text-gray-300 mt-4">Page not found</p>
            <p className="text-gray-500 mt-2">The page you're looking for doesn't exist.</p>
            <Link to="/" className="btn-primary mt-6">Go to Dashboard</Link>
        </div>
    );
}
