const toneClasses = {
  primary: "border-primary/30 bg-primary/15 text-blue-100",
  secondary: "border-secondary/30 bg-secondary/15 text-violet-100",
  accent: "border-accent/30 bg-accent/15 text-cyan-100",
  success: "border-emerald-400/30 bg-emerald-500/15 text-emerald-100",
  warning: "border-amber-400/30 bg-amber-500/15 text-amber-100",
  danger: "border-red-400/30 bg-red-500/15 text-red-100"
};

function Badge({ children, tone = "accent", className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] ${
        toneClasses[tone] || toneClasses.accent
      } ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;
