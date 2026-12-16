import { useRef, useEffect, type ReactNode } from "react";
import { ChevronDown, X, School } from "lucide-react";
import { schools } from "./model";

export function Modal({
  title,
  close,
  children,
  wide = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? "wide" : ""}
      aria-labelledby="dlgtitle"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modalinner">
        <div className="modalheader">
          <h2 id="dlgtitle">{title}</h2>
          <button className="icon" onClick={close} aria-label="Đóng">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Campus({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="control">
      <School />
      <select
        aria-label="Điểm trường"
        id="campus"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      >
        {schools.map((s, i) => (
          <option key={s} value={i}>
            {s}
          </option>
        ))}
      </select>
      <ChevronDown className="end" />
    </div>
  );
}
export function Logo() {
  return (
    <img
      className="seal"
      src="/logo.jpg"
      alt="Logo Trường TH & THCS Lê Văn Hiến"
    />
  );
}
