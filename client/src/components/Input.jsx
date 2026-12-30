const FIELD = 'w-full rounded-lg border border-slate-300 bg-white py-2 text-sm text-slate-900 focus:outline-2 focus:outline-indigo-500';

// The label is hidden on screen but read aloud by screen readers.
// "trailing" is anything shown inside the right edge, such as a show-password button.
export function Input({ label, icon: Icon, trailing, className = '', ...props }) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{label}</span>
      {Icon && <Icon size={16} className="absolute top-2.75 left-3 text-slate-400" />}
      <input className={`${FIELD} ${Icon ? 'pl-10' : 'pl-3'} ${trailing ? 'pr-11' : 'pr-3'}`} {...props} />
      {trailing && <span className="absolute top-0.5 right-1">{trailing}</span>}
    </label>
  );
}

export function Select({ label, className = '', children, ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="sr-only">{label}</span>
      <select className={`${FIELD} px-3`} {...props}>{children}</select>
    </label>
  );
}
