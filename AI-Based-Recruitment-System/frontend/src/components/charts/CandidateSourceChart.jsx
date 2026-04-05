import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const palette = ["#06b6d4", "#0284c7", "#22c55e", "#f59e0b", "#a855f7", "#ef4444"];

function CandidateSourceChart({ data }) {
  return (
    <section className="glass-panel h-80 p-5">
      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
        Candidate Sources
      </h3>
      <div className="mt-5 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="candidates"
              nameKey="source"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={2}
            >
              {data.map((entry, index) => (
                <Cell key={entry.source} fill={palette[index % palette.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default CandidateSourceChart;
