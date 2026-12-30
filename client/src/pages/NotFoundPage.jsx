import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center p-4 text-center">
      <div className="flex flex-col items-center gap-3">
        <p className="text-7xl font-black text-indigo-600">404</p>
        <h1 className="text-2xl font-bold">Page not found</h1>
        <Link className="font-semibold text-indigo-600" to="/">Go back home</Link>
      </div>
    </main>
  );
}
