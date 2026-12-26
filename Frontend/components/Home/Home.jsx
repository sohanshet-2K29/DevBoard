import { useContext, useState, useEffect } from "react";
import api from "../../src/api.js";
import { newContext } from "../context/context";
import { Calender } from "./calender";
import ProgressBar from "./ProgressBar";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const { isloggedin } = useContext(newContext);

  const [totalquestions, setTotalQuestions] = useState(0);
  const [totalprojects, setTotalProjects] = useState(0);

  const getquestions = async () => {
    try {
      const { data } = await api.get("/api/completedinfo");

      if (data.success) {
        setTotalQuestions(
          data.docs.reduce((acc, item) => acc + (item.count || 0), 0)
        );
      }
    } catch (err) {
      console.log(err);
    }
  };

  const getProjects = async () => {
    try {
      const { data } = await api.get("/api/projects");

      if (data.success) {
        setTotalProjects(data.totalprojects);
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (!isloggedin) return;

    getquestions();
    getProjects();
  }, [isloggedin]);

  if (!isloggedin) {
    return (
      <div className="relative flex min-h-[calc(100vh-4.5rem)] items-center justify-center overflow-hidden bg-slate-950 px-6 py-12">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-orange-500/15 blur-3xl" />

        <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-white p-14 text-center shadow-2xl">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-purple-600 text-3xl font-black text-white shadow-lg shadow-purple-200">
            D
          </div>

          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-purple-600">
            DevBoard
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            Welcome back
          </h1>

          <p className="mt-4 text-lg leading-8 text-slate-500">
            Please log in to access the dashboard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <h2 className="mb-6 text-xl font-semibold text-gray-800">
          Developer Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="rounded-xl bg-purple-50 p-5">
            <p className="text-sm font-medium text-purple-600">
              Total Questions Solved
            </p>

            <h3 className="mt-2 text-3xl font-bold text-purple-900">
              {totalquestions}
            </h3>

            <p className="mt-1 text-sm text-purple-500">
              DSA Progress
            </p>
          </div>

          
          <div className="rounded-xl bg-indigo-50 p-5">
            <p className="text-sm font-medium text-indigo-600">
              Total Projects
            </p>

            <h3 className="mt-2 text-3xl font-bold text-indigo-900">
              {totalprojects}
            </h3>

            <p className="mt-1 text-sm text-indigo-500">
              Things you've built
            </p>
          </div>

        </div>
      </section>

      
      <div className="overflow-x-auto">
        <Calender
          startdate="2026-01-01"
          enddate="2026-12-31"
        />
      </div>

     
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">
            DSA Overview
          </h2>

          <button
            onClick={() => navigate("/dsa-analytics")}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            View All →
          </button>
        </div>

        
        <ProgressBar limit={5} />

      </section>
    </div>
  );
}