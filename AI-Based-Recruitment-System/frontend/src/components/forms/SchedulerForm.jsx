import { useMemo, useState } from "react";

const initialState = {
  candidate_id: "",
  job_id: "",
  interviewer: "",
  start_time: "",
  duration_minutes: 60,
  meeting_mode: "Video",
  notes: "",
};

function SchedulerForm({ candidates, jobs, onSchedule, loading }) {
  const [form, setForm] = useState(initialState);

  const canSubmit = useMemo(
    () => form.candidate_id && form.job_id && form.interviewer && form.start_time,
    [form],
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSchedule({
      ...form,
      duration_minutes: Number(form.duration_minutes),
      start_time: new Date(form.start_time).toISOString(),
    });
    setForm((current) => ({ ...initialState, meeting_mode: current.meeting_mode }));
  };

  return (
    <form className="glass-panel grid gap-4 p-6" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Candidate</label>
          <select
            className="field"
            name="candidate_id"
            value={form.candidate_id}
            onChange={handleChange}
            required
          >
            <option value="">Select candidate</option>
            {candidates.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Job</label>
          <select className="field" name="job_id" value={form.job_id} onChange={handleChange} required>
            <option value="">Select job</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Interviewer</label>
          <input
            className="field"
            name="interviewer"
            value={form.interviewer}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Start time</label>
          <input
            className="field"
            type="datetime-local"
            name="start_time"
            value={form.start_time}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Duration (mins)</label>
          <input
            className="field"
            name="duration_minutes"
            type="number"
            min="15"
            max="240"
            value={form.duration_minutes}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Meeting mode</label>
          <select className="field" name="meeting_mode" value={form.meeting_mode} onChange={handleChange}>
            <option>Video</option>
            <option>Phone</option>
            <option>Onsite</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Notes</label>
        <textarea className="field min-h-24" name="notes" value={form.notes} onChange={handleChange} />
      </div>

      <button type="submit" className="primary-btn w-fit" disabled={!canSubmit || loading}>
        {loading ? "Scheduling..." : "Schedule Interview"}
      </button>
    </form>
  );
}

export default SchedulerForm;
