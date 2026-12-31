import { Link } from 'react-router-dom';
import { ArrowLeft, Rocket } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-linear-to-br from-indigo-100 to-white p-4 text-center">
      <div className="flex flex-col items-center gap-4">
        <span className="grid h-24 w-24 place-items-center rounded-3xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-xl">
          <Rocket size={48} strokeWidth={1.5} />
        </span>
        <p className="text-8xl font-black text-indigo-600">404</p>
        <h1 className="text-2xl font-bold">Page not found</h1>
        <p className="max-w-xs text-sm text-slate-500">The page you are looking for does not exist, or it has moved.</p>
        <Link to="/" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-indigo-700">
          <ArrowLeft size={16} /> Go back home
        </Link>
      </div>
    </main>
  );
}
