import clsx from "clsx";
import {
  BarChart3,
  BriefcaseBusiness,
  CalendarClock,
  FileSearch,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navigation = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Candidates", to: "/candidates", icon: Users },
  { label: "Jobs", to: "/jobs", icon: BriefcaseBusiness },
  { label: "Analytics", to: "/analytics", icon: BarChart3 },
  { label: "Settings", to: "/settings", icon: Settings },
  { label: "Scheduler", to: "/scheduler", icon: CalendarClock },
  { label: "Resume Screening", to: "/screening", icon: FileSearch },
];

function Sidebar() {
  return (
    <aside className="glass-panel fixed left-0 top-0 hidden h-screen w-72 flex-col border-r border-slate-300/40 p-6 md:flex dark:border-slate-800/80">
      <div className="mb-10">
        <p className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          TalentOS
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          AI Recruitment Platform
        </p>
      </div>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-brand-500 text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white",
                )
              }
            >
              <Icon size={16} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
