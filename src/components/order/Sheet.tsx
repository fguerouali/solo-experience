import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type SheetProps = {
  label: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  side?: "end" | "center";
};

/** Panneau modal : bas de l'écran sur mobile, côté droit (ou centré) sur desktop. */
export function Sheet({ label, closeLabel, onClose, children, footer, side = "end" }: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      // Empêche les flèches de faire défiler le carrousel derrière le panneau
      const target = event.target as HTMLElement | null;
      if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && !target?.closest("input, textarea")) {
        event.stopPropagation();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-stretch" role="presentation">
      <button
        type="button"
        aria-label={closeLabel}
        className="sheet-fade absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`sheet-in relative flex max-h-[92dvh] w-full flex-col border-white/10 bg-solo text-ink outline-none md:max-h-none md:w-[440px] ${
          side === "center" ? "md:m-auto md:max-h-[88dvh] md:border" : "md:ms-auto md:border-s"
        } rounded-t-2xl border-t md:rounded-none md:border-t-0`}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <p className="text-[11px] tracking-[0.28em] text-white/45 uppercase">{label}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="focus-ring grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white hover:border-white/55"
          >
            <X size={16} strokeWidth={1.25} />
          </button>
        </div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
        {footer ? <div className="border-t border-white/10 px-6 py-4">{footer}</div> : null}
      </div>
    </div>
  );
}

export function PrimaryButton({
  children,
  disabled,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="focus-ring w-full rounded-full bg-ink px-5 py-3.5 text-[13px] font-medium tracking-[0.12em] text-solo uppercase transition-opacity hover:opacity-90 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-[11px] tracking-[0.18em] text-white/45 uppercase">{label}</span>
      <input
        {...props}
        className="focus-ring mt-2 w-full rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-[15px] text-white placeholder:text-white/30 focus:border-white/50 focus:outline-none"
      />
    </label>
  );
}

export function Stepper({
  value,
  onChange,
  min = 0,
  less,
  more,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  less: string;
  more: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-label={less}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="focus-ring grid h-8 w-8 place-items-center rounded-full border border-white/15 text-white hover:border-white/55 disabled:opacity-25"
      >
        −
      </button>
      <span className="w-5 text-center text-sm tabular-nums">{value}</span>
      <button
        type="button"
        aria-label={more}
        onClick={() => onChange(value + 1)}
        className="focus-ring grid h-8 w-8 place-items-center rounded-full border border-white/15 text-white hover:border-white/55"
      >
        +
      </button>
    </div>
  );
}
