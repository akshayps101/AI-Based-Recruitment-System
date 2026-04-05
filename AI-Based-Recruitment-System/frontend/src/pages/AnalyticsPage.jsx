import { useEffect, useState } from "react";

import { recruitmentApi } from "../api/recruitmentApi";
import CandidateSourceChart from "../components/charts/CandidateSourceChart";
import HiringTrendChart from "../components/charts/HiringTrendChart";
import PipelineChart from "../components/charts/PipelineChart";

function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await recruitmentApi.getDashboardAnalytics();
        setAnalytics(response);
      } catch (requestError) {
        setError(requestError.message || "Unable to fetch analytics.");
      }
    };

    fetchAnalytics();
  }, []);

  return (
    <div className="space-y-6">
      {error ? (
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </p>
      ) : null}

      <section className="grid gap-5 xl:grid-cols-2">
        <HiringTrendChart data={analytics?.hiring_trends || []} />
        <CandidateSourceChart data={analytics?.candidate_sources || []} />
      </section>
      <PipelineChart data={analytics?.pipeline || []} />
    </div>
  );
}

export default AnalyticsPage;
