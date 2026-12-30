import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import Button from './Button';

// Uses the browser's own <dialog>, which keeps keyboard focus inside and closes on Escape.
// The close button comes last in the code so the first form field gets focus.
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const cancel = (e) => {
    e.preventDefault();
    onClose();
  };

  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={cancel}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm">
      <h2 id={titleId} className="mb-4 pr-10 text-lg font-bold">{title}</h2>
      {children}
      <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose} className="absolute top-4 right-4">
        <X size={18} />
      </Button>
    </dialog>
  );
}
