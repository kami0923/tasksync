const TONES = {
  High: 'bg-red-50 text-red-700',
  Medium: 'bg-amber-50 text-amber-700',
  Low: 'bg-green-50 text-green-700',
  Owner: 'bg-indigo-100 text-indigo-700'
};

// The text chooses the color, so High looks the same on every page
export default function Badge({ children }) {
  return (
    <span className={`w-fit rounded-full px-2 py-0.5 text-xs font-medium ${TONES[children] || 'bg-slate-100 text-slate-600'}`}>
      {children}
    </span>
  );
}
