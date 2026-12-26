export default function PennyLogo({ className = "" }) {
  return (
    <span
      role="img"
      aria-label="Penny logo"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#E5B567] font-extrabold text-[#193B2D] shadow-sm ${className}`}
      style={{ color: "#193B2D" }}
    >
      P
    </span>
  );
}
