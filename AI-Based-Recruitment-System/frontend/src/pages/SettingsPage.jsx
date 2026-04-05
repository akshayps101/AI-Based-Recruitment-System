import { useState } from "react";

function SettingsPage() {
  const [settings, setSettings] = useState({
    organization: "Acme Talent",
    senderEmail: "recruiting@acmetalent.com",
    defaultTimezone: "UTC",
    aiProvider: "Internal Scoring Engine",
    notifications: true,
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setSettings((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setSaved(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <form className="glass-panel mx-auto max-w-3xl space-y-5 p-6" onSubmit={handleSubmit}>
      <div>
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Platform Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Configure organization defaults and hiring workflow preferences.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Organization name</label>
        <input
          className="field"
          name="organization"
          value={settings.organization}
          onChange={handleChange}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">
          Notification sender email
        </label>
        <input
          className="field"
          type="email"
          name="senderEmail"
          value={settings.senderEmail}
          onChange={handleChange}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Default timezone</label>
          <select
            className="field"
            name="defaultTimezone"
            value={settings.defaultTimezone}
            onChange={handleChange}
          >
            <option value="UTC">UTC</option>
            <option value="Asia/Kolkata">Asia/Kolkata</option>
            <option value="America/New_York">America/New_York</option>
            <option value="Europe/London">Europe/London</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">AI provider</label>
          <input className="field" name="aiProvider" value={settings.aiProvider} onChange={handleChange} />
        </div>
      </div>

      <label className="flex items-center gap-3 rounded-xl border border-slate-700 p-3 text-sm text-slate-300">
        <input
          type="checkbox"
          name="notifications"
          checked={settings.notifications}
          onChange={handleChange}
          className="h-4 w-4 accent-cyan-500"
        />
        Enable email notifications for status changes.
      </label>

      <button type="submit" className="primary-btn">
        Save Settings
      </button>

      {saved ? <p className="text-sm text-emerald-300">Settings saved locally for this starter.</p> : null}
    </form>
  );
}

export default SettingsPage;
