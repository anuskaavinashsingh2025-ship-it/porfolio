import { useEffect, useId, useRef } from 'react';
import { extras } from '../content';

/** A paper card over the page: native dialog, so focus, Escape and the backdrop behave. Contents mount only while open. */
export default function Popup({ open, onClose, title, hint, className = '', children }: {
  open: boolean; onClose: () => void; title: string; hint?: string; className?: string; children: React.ReactNode;
}) {
  const dlg = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = dlg.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={dlg} className={`net ${className}`} aria-labelledby={id} data-lenis-prevent onClose={onClose} onClick={(e) => e.target === dlg.current && onClose()}>
      {open && (
        <div className="net__in">
          <h3 id={id}>{title}</h3>
          {hint && <p>{hint}</p>}
          {children}
          <button type="button" className="popup__close" onClick={onClose} aria-label={extras.close}>×</button>
        </div>
      )}
    </dialog>
  );
}
