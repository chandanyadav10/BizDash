export default function Card({ title, value, sub, icon, color = "text-accent" }) {
  return (
    <div className="card flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-400 mb-1">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
      </div>
      {icon && (
        <div className={`w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center ${color}`}>
          {icon}
        </div>
      )}
    </div>
  );
}
