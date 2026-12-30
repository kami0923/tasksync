const SIZES = { sm: 'h-7 w-7 text-xs', md: 'h-9 w-9 text-sm' };

export default function Avatar({ name, size = 'md' }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-700 ${SIZES[size]}`}>
      {name?.[0]?.toUpperCase() || '?'}
    </span>
  );
}
