import { BarChart3, BriefcaseBusiness, CalendarClock, Users } from "lucide-react";
import { useEffect, useState } from "react";

import { recruitmentApi } from "../api/recruitmentApi";
import StatCard from "../components/cards/StatCard";
import CandidateSourceChart from "../components/charts/CandidateSourceChart";
import HiringTrendChart from "../components/charts/HiringTrendChart";
import PipelineChart from "../components/charts/PipelineChart";
import { formatNumber } from "../utils/formatters";

function DashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const response = await recruitmentApi.getDashboardAnalytics();
        setAnalytics(response);
      } catch (requestError) {
        setError(requestError.message || "Unable to fetch dashboard data.");
      }
    };

    loadAnalytics();
  }, []);

  const stats = analytics?.stats || {
    total_candidates: 0,
    total_jobs: 0,
    interviews_scheduled: 0,
    average_match_score: 0,
    active_pipeline: 0,
  };

  return (
    <div className="space-y-6">
      {error ? (
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </p>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Candidates"
          value={formatNumber(stats.total_candidates)}
          helper="Total profiles"
          icon={Users}
        />
        <StatCard
          title="Active Jobs"
          value={formatNumber(stats.total_jobs)}
          helper="Open positions"
          icon={BriefcaseBusiness}
        />
        <StatCard
          title="Interviews"
          value={formatNumber(stats.interviews_scheduled)}
          helper="Scheduled rounds"
          icon={CalendarClock}
        />
        <StatCard
          title="Avg Match Score"
          value={`${stats.average_match_score}%`}
          helper="AI evaluation average"
          icon={BarChart3}
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <HiringTrendChart data={analytics?.hiring_trends || []} />
        <CandidateSourceChart data={analytics?.candidate_sources || []} />
      </section>

      <PipelineChart data={analytics?.pipeline || []} />
    </div>
  );
}

export default DashboardPage;
