import { useEffect, useMemo, useState } from "react";

import { recruitmentApi } from "../api/recruitmentApi";
import { formatDateTime } from "../utils/formatters";

const initialCandidateForm = {
  name: "",
  email: "",
  phone: "",
  location: "",
  source: "Direct",
  years_experience: 0,
  skills: "",
  summary: "",
};

function CandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [form, setForm] = useState(initialCandidateForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const totalCandidates = useMemo(() => candidates.length, [candidates]);

  const fetchCandidates = async () => {
    try {
      const response = await recruitmentApi.getCandidates();
      setCandidates(response);
    } catch (requestError) {
      setError(requestError.message || "Unable to load candidates.");
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await recruitmentApi.createCandidate({
        ...form,
        years_experience: Number(form.years_experience),
        skills: form.skills
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      });
      setForm(initialCandidateForm);
      await fetchCandidates();
    } catch (requestError) {
      setError(requestError.message || "Failed to create candidate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[380px,1fr]">
      <form className="glass-panel h-fit space-y-4 p-6" onSubmit={handleSubmit}>
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Add Candidate
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create candidate profiles to track sourcing and scoring.
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Name</label>
          <input className="field" name="name" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Email</label>
          <input
            className="field"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Phone</label>
            <input className="field" name="phone" value={form.phone} onChange={handleChange} />
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Location</label>
            <input className="field" name="location" value={form.location} onChange={handleChange} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Source</label>
            <select className="field" name="source" value={form.source} onChange={handleChange}>
              <option>Direct</option>
              <option>LinkedIn</option>
              <option>Referral</option>
              <option>Website</option>
              <option>Agency</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">
              Experience (years)
            </label>
            <input
              className="field"
              type="number"
              min="0"
              step="0.5"
              name="years_experience"
              value={form.years_experience}
              onChange={handleChange}
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">
            Skills (comma-separated)
          </label>
          <input className="field" name="skills" value={form.skills} onChange={handleChange} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Summary</label>
          <textarea className="field min-h-24" name="summary" value={form.summary} onChange={handleChange} />
        </div>
        <button className="primary-btn w-full" type="submit" disabled={loading}>
          {loading ? "Saving..." : "Create Candidate"}
        </button>
        {error ? (
          <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2 text-sm text-rose-300">
            {error}
          </p>
        ) : null}
      </form>

      <section className="glass-panel p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Candidate Pipeline
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {totalCandidates} profiles in system
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-300 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Candidate</th>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Skills</th>
                <th className="px-3 py-2">Experience</th>
                <th className="px-3 py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((candidate) => (
                <tr
                  key={candidate.id}
                  className="border-b border-slate-200 text-slate-700 dark:border-slate-800/60 dark:text-slate-200"
                >
                  <td className="px-3 py-3">
                    <p className="font-medium text-slate-900 dark:text-white">{candidate.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{candidate.email}</p>
                  </td>
                  <td className="px-3 py-3">{candidate.source}</td>
                  <td className="px-3 py-3">
                    <div className="flex max-w-xs flex-wrap gap-1">
                      {candidate.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-brand-500/15 px-2 py-0.5 text-xs text-brand-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3">{candidate.years_experience} yrs</td>
                  <td className="px-3 py-3">{formatDateTime(candidate.created_at)}</td>
                </tr>
              ))}
              {!candidates.length ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-slate-500">
                    No candidates added yet.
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

export default CandidatesPage;
