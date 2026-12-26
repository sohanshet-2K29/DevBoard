import api from "../../src/api.js";
import { useState, useEffect } from "react";

import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function ProgressBar({ limit }) {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const [completedResponse, totalResponse] = await Promise.all([
          api.get("/api/completedinfo"),
          api.get("/api/getcount")
        ]);

        const completedData = completedResponse.data;
        const totalData = totalResponse.data;

        if (!completedData.success || !totalData.success) {
          throw new Error("Unable to fetch analytics");
        }

        const totals = totalData.totalCount || [];
        const completedDocs = completedData.docs || [];

        const newData = totals.map((topic) => {
          const completedTopic = completedDocs.find(
            (item) => item.topicName === topic.topic_name
          );
          
          const completed = completedTopic ? completedTopic.count : 0;
          const total = topic.count || 0;

          return {
            topic: topic.topic_name,
            count: completed,
            total,
            progress: total > 0
              ? Math.round((completed / total) * 100)
              : 0
          };
        });

        setProgress(newData);

      } catch (err) {
        console.error(err);
        setError("Could not load topic analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const sortedProgress = [...progress].sort(
    (a, b) => b.progress - a.progress
  );

  // Apply limit only when provided
  const chartData = limit
    ? sortedProgress.slice(0, limit)
    : sortedProgress;

  const chartHeight = limit
    ? 300
    : Math.max(550, chartData.length * 42);

  return (
    <div className="w-full">

      {loading ? (
        <div className="flex h-[350px] items-center justify-center text-slate-500">
          Loading DSA analytics...
        </div>
      ) : error ? (
        <div className="flex h-[350px] items-center justify-center text-red-500">
          {error}
        </div>
      ) : progress.length === 0 ? (
        <div className="flex h-[350px] items-center justify-center text-slate-500">
          No topic data available.
        </div>
      ) : (

        <div className="w-full" style={{ height: chartHeight }}>
          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 10, right: 30, left: 15, bottom: 10 }}
            >

              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />

              <YAxis
                type="category"
                dataKey="topic"
                width={140}
                tick={{ fontSize: 12 }}
                interval={0}
              />

              <Tooltip
                formatter={(value, name, props) => [
                  `${value}% (${props.payload.count}/${props.payload.total})`,
                  "Completion"
                ]}
              />

              <Bar
                dataKey="progress"
                name="Completion"
                fill="#6366f1"
                radius={[0, 6, 6, 0]}
                barSize={20}
              />

            </BarChart>

          </ResponsiveContainer>
        </div>
      )}

    </div>
  );
}

export default ProgressBar;