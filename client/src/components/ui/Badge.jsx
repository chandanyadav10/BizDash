const COLORS = {
  paid: "bg-green-500/15 text-green-400",
  pending: "bg-yellow-500/15 text-yellow-400",
  failed: "bg-red-500/15 text-red-400",
  refunded: "bg-purple-500/15 text-purple-400",
  processing: "bg-blue-500/15 text-blue-400",
  shipped: "bg-cyan-500/15 text-cyan-400",
  delivered: "bg-green-500/15 text-green-400",
  cancelled: "bg-red-500/15 text-red-400",
};

export default function Badge({ label }) {
  const color = COLORS[label?.toLowerCase()] ?? "bg-white/10 text-gray-300";
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${color}`}>
      {label}
    </span>
  );
}
