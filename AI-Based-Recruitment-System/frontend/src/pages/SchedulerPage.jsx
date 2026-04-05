import { useEffect, useState } from "react";

import { recruitmentApi } from "../api/recruitmentApi";
import SchedulerForm from "../components/forms/SchedulerForm";
import { formatDateTime } from "../utils/formatters";

function SchedulerPage() {
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      const [candidateRes, jobRes, interviewRes] = await Promise.all([
        recruitmentApi.getCandidates(),
        recruitmentApi.getJobs(),
        recruitmentApi.getInterviews(),
      ]);
      setCandidates(candidateRes);
      setJobs(jobRes);
      setInterviews(interviewRes);
    } catch (requestError) {
      setError(requestError.message || "Unable to load scheduler data.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSchedule = async (payload) => {
    setLoading(true);
    setError("");
    try {
      await recruitmentApi.scheduleInterview(payload);
      await fetchData();
    } catch (requestError) {
      setError(requestError.message || "Unable to schedule interview.");
    } finally {
      setLoading(false);
    }
  };

  const candidateMap = Object.fromEntries(candidates.map((candidate) => [candidate.id, candidate]));
  const jobMap = Object.fromEntries(jobs.map((job) => [job.id, job]));

  return (
    <div className="space-y-6">
      {error ? (
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </p>
      ) : null}

      <SchedulerForm
        candidates={candidates}
        jobs={jobs}
        onSchedule={handleSchedule}
        loading={loading}
      />

      <section className="glass-panel p-6">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">Scheduled Interviews</h2>
        <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
          Upcoming interview rounds and assigned interviewers.
        </p>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-300 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Candidate</th>
                <th className="px-3 py-2">Job</th>
                <th className="px-3 py-2">Interviewer</th>
                <th className="px-3 py-2">Start</th>
                <th className="px-3 py-2">Mode</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {interviews.map((interview) => (
                <tr key={interview.id} className="border-b border-slate-200 dark:border-slate-800/60">
                  <td className="px-3 py-3 text-slate-700 dark:text-slate-200">
                    {candidateMap[interview.candidate_id]?.name || interview.candidate_id}
                  </td>
                  <td className="px-3 py-3 text-slate-700 dark:text-slate-200">
                    {jobMap[interview.job_id]?.title || interview.job_id}
                  </td>
                  <td className="px-3 py-3 text-slate-700 dark:text-slate-200">{interview.interviewer}</td>
                  <td className="px-3 py-3 text-slate-700 dark:text-slate-200">
                    {formatDateTime(interview.start_time)}
                  </td>
                  <td className="px-3 py-3 text-slate-700 dark:text-slate-200">{interview.meeting_mode}</td>
                  <td className="px-3 py-3">
                    <span className="rounded-lg bg-emerald-500/15 px-2 py-1 text-xs text-emerald-300">
                      {interview.status}
                    </span>
                  </td>
                </tr>
              ))}
              {!interviews.length ? (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                    No interviews scheduled yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default SchedulerPage;
