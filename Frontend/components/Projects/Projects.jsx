import api from "../../src/api.js";
import { useState, useEffect } from "react";
import Form from "./form.jsx";
import Editing from "./Editing.jsx";

export default function Projects() {
    const [project, setProjects] = useState([]);
    const limit = 3;
    const [resume, setResume] = useState([]);
    const [show, setShow] = useState(false);
    const [editid, setEditid] = useState(null);
    const [showedit, setShoww] = useState(false);
    const [isAddingResume, setIsAddingResume] = useState({});
    const [deletingId, setDeletingId] = useState(null);
    const getData = async () => {
        try {
            const { data } = await api.get("/api/projects");
            if (data.success) {
                setProjects(data.projects);

            }
            else {
                console.log(data.message);
            }
        } catch (error) {
            console.log(error);
        }
    }
    useEffect(() => {
        getData();
    }, []);


    const handledelete = async (id) => {
        if (deletingId) return;
        setDeletingId(id);
        try {
            const { data } = await api.delete(`/api/projects/${id}`);

            if (data.success) {
                await getData();
                alert("Project deleted!");
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.log(error);
            alert("Failed to delete project. Please try again.");
        } finally {
            setDeletingId(null);
        }
    };
    const addToResume = async ({ id, title, description, tech_stack, github, livedemo }) => {
        if (isAddingResume[id]) return;

        if (resume.length >= limit) {
            alert("Maximum 3 projects allowed");
            return;
        }

        if (resume.some(item => item.id === id)) {
            alert("Project already added!");
            return;
        }

        setIsAddingResume(prev => ({ ...prev, [id]: true }));

        try {
            const { data } = await api.post("/api/addresume", { id });

            if (data.success) {
                const newProject = { id, title, description, tech_stack, github, livedemo };
                setResume(prev => [...prev, newProject]);
                alert(data.message);
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert(error.response?.data?.message || "Failed to add project to resume");
        } finally {
            setIsAddingResume(prev => ({ ...prev, [id]: false }));
        }
    };
    return (
        <main className="min-h-[calc(100vh-4.5rem)] bg-linear-to-br from-slate-50 via-white to-purple-50 px-5 py-10 sm:px-8" >
            <div className="mx-auto max-w-6xl">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6" >
                    <div>
                        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-purple-600">Your work</p>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl" >My Projects</h1>
                    </div>

                    <button
                        className="rounded-lg bg-purple-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-200"
                        onClick={() => setShow(true)}
                    >
                        Add project
                    </button>
                </div>
                <div className="grid gap-6 py-10 md:grid-cols-2 lg:grid-cols-3">
                    {
                        project.map((project) => (

                            <article key={project._id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl">

                                <div className="mb-4 flex items-start justify-between gap-3">
                                    <h2 className="font-bold text-slate-900" >{project.title}</h2>
                                    <span className="rounded-full bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700">Project</span>
                                </div>
                                <p className="flex-1 text-sm leading-6 text-slate-500">{project.description}</p>
                                <p className="text-xs text-slate-500">Tech Stack: {project.tech_stack}</p>
                                <div className="mt-6 flex flex-col gap-3 ">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center ">
                                        <a href={project.livedemo} className="rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700">Live demo</a>
                                        <a href={project.github} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50">GitHub</a>
                                    </div>
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center  ">
                                        <a onClick={() => { setEditid(project._id); setShoww(true) }} className="rounded-lg border border-slate-200 px-4 hover:cursor-pointer py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50">✏️</a>
                                        <button
                                            disabled={deletingId === project._id}
                                            onClick={() => handledelete(project._id)}
                                            className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${deletingId === project._id
                                                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                                                }`}
                                        >
                                            {deletingId === project._id ? "Deleting..." : "Delete"}
                                        </button>
                                        <button
                                            disabled={
                                                isAddingResume[project._id] ||
                                                resume.some(item => item.id === project._id) ||
                                                resume.length >= limit
                                            }
                                            onClick={() => addToResume({
                                                id: project._id,
                                                title: project.title,
                                                description: project.description,
                                                tech_stack: project.tech_stack,
                                                github: project.github,
                                                livedemo: project.livedemo
                                            })}
                                            className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition
                                             ${resume.some((item) => item.id === project._id)
                                                    ? "bg-green-100 text-green-700 border-green-200 cursor-not-allowed"
                                                    : resume.length >= limit
                                                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                                        : "border-slate-200 text-slate-700 hover:bg-purple-50 hover:border-purple-300"
                                                }`}
                                        >
                                            {
                                                isAddingResume[project._id]
                                                    ? "Adding..."
                                                    : resume.some(item => item.id === project._id)
                                                        ? "Added "
                                                        : resume.length >= limit
                                                            ? "Limit Reached"
                                                            : "Add to Resume"
                                            }
                                        </button>
                                    </div>
                                </div>
                            </article>

                        ))
                    }
                    {
                        show && <Form onClose={() => setShow(false)} refresh={getData} />
                    }
                    {
                        showedit && editid && <Editing id={editid} onClose={() => setShoww(false)} refresh={getData} />
                    }
                </div>


            </div>
        </main>
    )


}