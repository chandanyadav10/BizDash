export default function Button({ children, onClick, variant = "primary", disabled = false, className = "", type = "button" }) {
  const base = "inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-accent hover:bg-blue-600 text-white",
    danger: "bg-red-500/10 hover:bg-red-500/20 text-red-400",
    ghost: "bg-white/5 hover:bg-white/10 text-gray-300",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}
