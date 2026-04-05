import { useState } from "react";

const initialState = {
  title: "",
  department: "Engineering",
  location: "Remote",
  employment_type: "Full-time",
  description: "",
  required_skills: "",
  min_experience: 0,
  status: "open",
};

function JobForm({ onCreate, loading }) {
  const [form, setForm] = useState(initialState);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      min_experience: Number(form.min_experience),
      required_skills: form.required_skills
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };
    await onCreate(payload);
    setForm(initialState);
  };

  return (
    <form className="glass-panel grid gap-4 p-6" onSubmit={handleSubmit}>
      <div>
        <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Job title</label>
        <input className="field" name="title" value={form.title} onChange={handleChange} required />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Department</label>
          <input className="field" name="department" value={form.department} onChange={handleChange} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Location</label>
          <input className="field" name="location" value={form.location} onChange={handleChange} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Employment type</label>
          <select
            className="field"
            name="employment_type"
            value={form.employment_type}
            onChange={handleChange}
          >
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Contract</option>
            <option>Internship</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Min. experience</label>
          <input
            className="field"
            name="min_experience"
            type="number"
            min="0"
            step="0.5"
            value={form.min_experience}
            onChange={handleChange}
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Required skills</label>
        <input
          className="field"
          name="required_skills"
          value={form.required_skills}
          onChange={handleChange}
          placeholder="Python, FastAPI, SQL"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Description</label>
        <textarea
          className="field min-h-28"
          name="description"
          value={form.description}
          onChange={handleChange}
          required
        />
      </div>

      <button type="submit" className="primary-btn w-fit" disabled={loading}>
        {loading ? "Saving..." : "Create Job"}
      </button>
    </form>
  );
}

export default JobForm;
