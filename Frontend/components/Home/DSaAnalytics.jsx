import { useEffect, useState } from "react";
import api from "../../src/api.js";
import ProgressBar from "./ProgressBar";

function DSaAnalytics() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const [completedResponse, totalResponse] = await Promise.all([
          api.get("/api/completedinfo"),
          api.get("/api/getcount")
        ]);

        const completedData = completedResponse.data;
        const totalData = totalResponse.data;

        if (!completedData.success || !totalData.success) {
          throw new Error("Unable to fetch analytics");
        }

        const completedDocs = completedData.docs || [];
        const totals = totalData.totalCount || [];

        const result = totals.map((topic) => {
          const completedTopic = completedDocs.find(
            (item) => item.topicName === topic.topic_name
          );

          const completed = completedTopic?.count || 0;
          const total = topic.count || 0;

          const percentage = total > 0
            ? Math.round((completed / total) * 100)
            : 0;

          return {
            name: topic.topic_name,
            completed,
            total,
            percentage
          };
        });

        setTopics(result);
      } catch (err) {
        console.error(err);
        setError("Unable to load analytics. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const sortedTopics = [...topics].sort(
    (a, b) => b.percentage - a.percentage
  );

  const topTopics = sortedTopics
    .filter((topic) => topic.completed > 0)
    .slice(0, 3);

  const notStarted = topics.filter(
    (topic) => topic.completed === 0
  );

  const needsAttention = sortedTopics.filter(
    (topic) => topic.completed > 0 && topic.percentage <= 25
  );

  const getStatus = (percentage, completed) => {
    if (completed === 0) return "Not Started";
    if (percentage <= 25) return "Needs Attention";
    if (percentage < 75) return "In Progress";
    if (percentage < 100) return "Almost Complete";
    return "Completed";
  };

  const getStatusStyle = (percentage, completed) => {
    if (completed === 0) return "bg-slate-100 text-slate-600";
    if (percentage <= 25) return "bg-red-100 text-red-600";
    if (percentage < 75) return "bg-amber-100 text-amber-700";
    if (percentage < 100) return "bg-blue-100 text-blue-700";
    return "bg-green-100 text-green-700";
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-500">
        Loading DSA Analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            DevBoard / DSA
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            DSA Analytics
          </h1>

          <p className="mt-2 text-slate-500">
            Understand your topic-wise progress and identify areas that need attention.
          </p>
        </div>


        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-slate-800">
              Topic-wise Progress
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Completion percentage across all DSA topics.
            </p>
          </div>

          <ProgressBar />
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-slate-800">
              Highest Completion
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your three most completed topics by percentage.
            </p>
          </div>

          {topTopics.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-500">
              Start solving questions to see your leading topics here.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {
                topTopics.map((topic, index) => (
                <div
                  key={topic.name}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">
                      Rank #{index + 1}
                    </span>

                    <span className="text-lg font-bold text-indigo-600">
                      {topic.percentage}%
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-semibold text-slate-800">
                    {topic.name}
                  </h3>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${topic.percentage}%` }}
                    />
                  </div>

                  <p className="mt-2 text-sm text-slate-500">
                    {topic.completed} of {topic.total} questions completed
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">

       
          <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-800">
                Needs Attention
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Topics with progress between 1% and 25%.
              </p>
            </div>

            {needsAttention.length === 0 ? (
              <p className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
                Great! No started topics currently need attention.
              </p>
            ) : (
              <div className="space-y-4">
                {needsAttention.map((topic) => (
                  <div key={topic.name}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">
                        {topic.name}
                      </span>

                      <span className="font-semibold text-red-500">
                        {topic.percentage}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-red-400"
                        style={{ width: `${topic.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Not Started */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-800">
                Not Started
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Topics where you haven't solved any questions yet.
              </p>
            </div>

            {notStarted.length === 0 ? (
              <p className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
                Excellent! You have started every topic.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {notStarted.map((topic) => (
                  <span
                    key={topic.name}
                    className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600"
                  >
                    {topic.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Detailed Topic Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-6">
            <h2 className="text-xl font-semibold text-slate-800">
              Topic Details
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              A detailed breakdown of your progress in every topic.
            </p>
          </div>

          {topics.length === 0 ? (
            <p className="p-8 text-center text-slate-500">
              No topic data available.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">

                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Topic</th>
                    <th className="px-6 py-4 font-semibold">Completed</th>
                    <th className="px-6 py-4 font-semibold">Total</th>
                    <th className="px-6 py-4 font-semibold">Progress</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {sortedTopics.map((topic) => (
                    <tr
                      key={topic.name}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 font-medium text-slate-800">
                        {topic.name}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {topic.completed}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {topic.total}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-indigo-500"
                              style={{ width: `${topic.percentage}%` }}
                            />
                          </div>

                          <span className="font-medium text-slate-700">
                            {topic.percentage}%
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            topic.percentage,
                            topic.completed
                          )}`}
                        >
                          {getStatus(topic.percentage, topic.completed)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

export default DSaAnalytics;