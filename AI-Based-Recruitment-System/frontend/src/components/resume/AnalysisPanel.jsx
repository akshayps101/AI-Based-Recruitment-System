import clsx from "clsx";

import { formatDateTime } from "../../utils/formatters";

const badgeStyles = {
  "Strong Fit": "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40",
  "Potential Fit": "bg-amber-500/20 text-amber-300 border border-amber-400/40",
  "Needs Review": "bg-rose-500/20 text-rose-300 border border-rose-400/40",
};

function AnalysisPanel({ results, activeResultId, onSelectResult, totalResumes = 0 }) {
  const activeResult = results.find((result) => result.id === activeResultId) || results[0] || null;
  const averageScore = results.length
    ? Math.round(results.reduce((sum, result) => sum + result.match_score, 0) / results.length)
    : 0;

  if (!results.length) {
    return (
      <div className="glass-panel p-6 text-sm text-slate-500 dark:text-slate-400">
        Analyze each uploaded resume to compare all candidate scores together in one ranked list.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Combined Candidate Scores
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {results.length} analyzed candidate{results.length === 1 ? "" : "s"}
              {totalResumes ? ` out of ${totalResumes} uploaded resume${totalResumes === 1 ? "" : "s"}` : ""}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-medium">
            <span className="rounded-full bg-brand-500/15 px-3 py-1 text-brand-700 dark:text-brand-300">
              Avg Score {averageScore}%
            </span>
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300">
              Top Score {results[0]?.match_score ?? 0}%
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-300 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Rank</th>
                <th className="px-3 py-2">Candidate</th>
                <th className="px-3 py-2">Resume</th>
                <th className="px-3 py-2">Score</th>
                <th className="px-3 py-2">Recommendation</th>
                <th className="px-3 py-2">Matched</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => {
                const isActive = activeResult?.id === result.id;

                return (
                  <tr
                    key={result.id}
                    className={clsx(
                      "cursor-pointer border-b border-slate-200 text-slate-700 transition dark:border-slate-800/60 dark:text-slate-200",
                      isActive && "bg-brand-500/10",
                    )}
                    onClick={() => onSelectResult?.(result)}
                  >
                    <td className="px-3 py-3 font-medium text-slate-900 dark:text-white">#{index + 1}</td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">{result.candidate_name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{result.candidate_email}</p>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-500 dark:text-slate-400">
                      {result.filename}
                    </td>
                    <td className="px-3 py-3">
                      <span className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                        {result.match_score}%
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={clsx(
                          "rounded-full px-3 py-1 text-xs font-medium",
                          badgeStyles[result.recommendation],
                        )}
                      >
                        {result.recommendation}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-slate-500 dark:text-slate-400">
                      {result.matched_skills.length}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {activeResult ? (
        <div className="glass-panel space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Selected Candidate</p>
              <p className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                {activeResult.candidate_name}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {activeResult.job_title ? `${activeResult.job_title} | ` : ""}
                {formatDateTime(activeResult.scored_at)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500 dark:text-slate-400">Match Score</p>
              <p className="font-display text-4xl font-semibold text-slate-900 dark:text-white">
                {activeResult.match_score}%
              </p>
            </div>
          </div>

          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Matched Skills</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {activeResult.matched_skills.length ? (
                activeResult.matched_skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-500">No matched skills yet.</span>
              )}
            </div>
          </div>

          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Missing Skills</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {activeResult.missing_skills.length ? (
                activeResult.missing_skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-medium text-rose-300"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-500">No missing skills.</span>
              )}
            </div>
          </div>

          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">AI Summary</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {activeResult.summary}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default AnalysisPanel;
