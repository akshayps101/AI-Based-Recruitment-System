import { useMemo } from "react";
import { Outlet, useLocation } from "react-router-dom";

import MobileNav from "./MobileNav";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const pageTitles = {
  "/": "Dashboard",
  "/candidates": "Candidates",
  "/jobs": "Jobs",
  "/analytics": "Analytics",
  "/scheduler": "Scheduler",
  "/settings": "Settings",
  "/screening": "Resume Screening",
};

function AppLayout() {
  const location = useLocation();
  const title = useMemo(() => pageTitles[location.pathname] || "Dashboard", [location.pathname]);

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="md:ml-72">
        <Topbar title={title} />
        <MobileNav />
        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
