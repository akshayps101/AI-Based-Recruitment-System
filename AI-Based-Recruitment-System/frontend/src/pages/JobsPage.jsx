import { useEffect, useState } from "react";

import { recruitmentApi } from "../api/recruitmentApi";
import JobForm from "../components/forms/JobForm";
import { formatDateTime } from "../utils/formatters";

function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchJobs = async () => {
    try {
      const response = await recruitmentApi.getJobs();
      setJobs(response);
    } catch (requestError) {
      setError(requestError.message || "Unable to load jobs.");
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleCreateJob = async (payload) => {
    setLoading(true);
    setError("");
    try {
      await recruitmentApi.createJob(payload);
      await fetchJobs();
    } catch (requestError) {
      setError(requestError.message || "Failed to create job.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {error ? (
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </p>
      ) : null}

      <JobForm onCreate={handleCreateJob} loading={loading} />

      <section className="glass-panel p-6">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">Job Listings</h2>
        <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
          Current openings and role requirements.
        </p>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => (
            <article key={job.id} className="rounded-xl border border-slate-300 p-4 dark:border-slate-800">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {job.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {job.department} - {job.location}
                  </p>
                </div>
                <span className="rounded-lg bg-brand-500/15 px-2 py-1 text-xs font-medium text-brand-300">
                  {job.status}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {job.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {job.required_skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-slate-300 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-700 dark:text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <p className="mt-4 text-xs text-slate-500">
                Posted {formatDateTime(job.created_at)} | {job.employment_type}
              </p>
            </article>
          ))}
          {!jobs.length ? (
            <p className="rounded-xl border border-dashed border-slate-400 p-6 text-sm text-slate-500 dark:border-slate-700">
              No jobs available. Create your first listing above.
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}

export default JobsPage;
