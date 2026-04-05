function StatCard({ title, value, helper, icon: Icon }) {
  return (
    <article className="glass-panel p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
        {Icon ? <Icon size={18} className="text-brand-300" /> : null}
      </div>
      <p className="font-display text-3xl font-semibold text-slate-900 dark:text-white">{value}</p>
      <p className="mt-2 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {helper}
      </p>
    </article>
  );
}

export default StatCard;
