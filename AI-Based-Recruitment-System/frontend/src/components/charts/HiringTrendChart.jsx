import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function HiringTrendChart({ data }) {
  return (
    <section className="glass-panel h-80 p-5">
      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
        Hiring Trends
      </h3>
      <div className="mt-5 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="month" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="applied" stroke="#22d3ee" strokeWidth={2} />
            <Line type="monotone" dataKey="shortlisted" stroke="#4ade80" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default HiringTrendChart;
