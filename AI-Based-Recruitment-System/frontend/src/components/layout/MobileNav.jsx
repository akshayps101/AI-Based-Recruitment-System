import clsx from "clsx";
import { NavLink } from "react-router-dom";

const navigation = [
  { label: "Dashboard", to: "/" },
  { label: "Candidates", to: "/candidates" },
  { label: "Jobs", to: "/jobs" },
  { label: "Analytics", to: "/analytics" },
  { label: "Settings", to: "/settings" },
  { label: "Scheduler", to: "/scheduler" },
  { label: "Screening", to: "/screening" },
];

function MobileNav() {
  return (
    <nav className="glass-panel sticky top-[88px] z-10 mx-5 flex gap-2 overflow-x-auto p-2 md:hidden">
      {navigation.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            clsx(
              "whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition",
              isActive
                ? "bg-brand-500 text-white"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white",
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

export default MobileNav;
