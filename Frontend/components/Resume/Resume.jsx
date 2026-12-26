import { useState, useEffect } from "react";
import api from "../../src/api.js";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";

export default function Resume() {
    const navigate = useNavigate();
    const [resume, setResume] = useState([]);
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState({});

    const fetchResume = async () => {
        try {
            const response = await api.get("/api/getresume");

            if (response.data.success) {
                setResume(response.data.resume);
                setProfile(response.data.profile);
            }
        } catch (error) {
            alert(error.response?.data?.message || "Failed to fetch resume");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResume();
    }, []);

    const generateResume = () => {
        const doc = new jsPDF();

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        const margin = 20;
        const bottomMargin = 20;

        let y = 20;

        const checkPageBreak = (requiredSpace) => {
            if (y + requiredSpace > pageHeight - bottomMargin) {
                doc.addPage();
                y = 20;
            }
        };

        doc.setFont("helvetica", "bold");
        doc.setFontSize(24);
        doc.setTextColor(30, 41, 59);
        doc.text(profile.username || "Your Name", margin, y);

        y += 10;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(70, 70, 70);

        const contact = [
            profile.email,
            profile.github ? "GitHub" : null,
            profile.linkedin ? "LinkedIn" : null,
            profile.leetcode ? "LeetCode" : null
        ].filter(Boolean);

        let x = margin;

        contact.forEach((item) => {
            let url = null;

            if (item === "GitHub") url = profile.github;
            if (item === "LinkedIn") url = profile.linkedin;
            if (item === "LeetCode") url = profile.leetcode;

            doc.textWithLink(item, x, y, url ? { url } : {});
            x += doc.getTextWidth(item) + 8;
        });

        y += 12;

        doc.setDrawColor(180, 180, 180);
        doc.line(margin, y, pageWidth - margin, y);

        y += 12;

        checkPageBreak(15);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor(30, 41, 59);
        doc.text("PROJECTS", margin, y);

        y += 10;

        resume.forEach((project) => {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);

            const description = doc.splitTextToSize(
                project.description || "",
                pageWidth - 2 * margin
            );

            const descriptionHeight = description.length * 5;
            const requiredSpace = 15 + descriptionHeight + 30;

            checkPageBreak(requiredSpace);

            doc.setFont("helvetica", "bold");
            doc.setFontSize(13);
            doc.setTextColor(30, 41, 59);
            doc.text(project.title, margin, y);

            y += 7;

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(70, 70, 70);
            doc.text(description, margin, y);

            y += descriptionHeight + 3;

            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.text("Tech Stack: ", margin, y);

            const labelWidth = doc.getTextWidth("Tech Stack: ");

            doc.setFont("helvetica", "normal");
            doc.text(
                project.tech_stack || "",
                margin + labelWidth,
                y
            );

            y += 7;

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(37, 99, 235);

            if (project.github) {
                doc.textWithLink("GitHub", margin, y, {
                    url: project.github
                });
            }

            if (project.livedemo) {
                doc.textWithLink("Live Demo", margin + 25, y, {
                    url: project.livedemo
                });
            }

            y += 12;
        });

        doc.save("MyResume.pdf");
    };

    const deleteFromResume = async (id) => {
        try {
            const response = await api.delete(`/api/deleteresume/${id}`);

            if (response.data.success) {
                setResume(prev =>
                    prev.filter(project => project._id !== id)
                );
            }
        } catch (error) {
            alert(error.response?.data?.message || "Failed to remove project");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-linear-to-br from-slate-50 via-white to-purple-50 flex items-center justify-center">
                <p className="text-purple-600 font-medium animate-pulse">
                    Loading your resume...
                </p>
            </div>
        );
    }

    return (
        <main className="min-h-[calc(100vh-4.5rem)] bg-linear-to-br from-slate-50 via-white to-purple-50 px-5 py-10 sm:px-8">
            <div className="mx-auto max-w-6xl">

                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6 mb-8">
                    <div>
                        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-purple-600">
                            Your profile
                        </p>

                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                            My Resume
                        </h1>

                        <p className="mt-2 text-slate-500">
                            Manage your selected projects and generate your resume.
                        </p>
                    </div>

                    <button
                        onClick={generateResume}
                        disabled={resume.length === 0}
                        className="flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-200 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                    >
                        <span>↓</span>
                        Generate Resume
                    </button>
                </div>

                <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Selected Projects
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Choose your best projects to showcase in your resume.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-slate-500">
                                {resume.length} of 3 selected
                            </span>

                            <div className="flex gap-1.5">
                                {[1, 2, 3].map(num => (
                                    <div
                                        key={num}
                                        className={`h-3 w-3 rounded-full ${
                                            num <= resume.length
                                                ? "bg-purple-600"
                                                : "bg-slate-200"
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                            className="h-full rounded-full bg-purple-600 transition-all duration-300"
                            style={{
                                width: `${(resume.length / 3) * 100}%`
                            }}
                        />
                    </div>
                </div>

                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-slate-900">
                        Your Projects
                    </h2>

                    <span className="text-sm text-slate-400">
                        {resume.length} selected
                    </span>
                </div>

                {resume.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center shadow-lg shadow-slate-200/60">
                        <h3 className="text-lg font-bold text-slate-900">
                            Your resume is empty
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Add your best projects to get started.
                        </p>

                        <button
                            onClick={() => {navigate("/projects")}}
                            className="mt-4 inline-block rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700"
                        >
                            Explore Projects →
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {resume.map((project) => (
                            <article
                                key={project._id}
                                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl"
                            >
                                <div className="mb-4 flex items-start justify-between gap-3">
                                    <h3 className="font-bold text-slate-900">
                                        {project.title}
                                    </h3>

                                    <span className="shrink-0 rounded-full bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700">
                                        ✓ Added
                                    </span>
                                </div>

                                <p className="mb-4 flex-1 text-sm leading-6 text-slate-500 line-clamp-3">
                                    {project.description || "No description available."}
                                </p>

                                <div className="mb-4 flex flex-wrap gap-1.5">
                                    {project.tech_stack?.split(",").map((tech, i) => (
                                        <span
                                            key={i}
                                            className="rounded-md border border-purple-100 bg-purple-50 px-2 py-1 text-[11px] font-medium text-purple-700"
                                        >
                                            {tech.trim()}
                                        </span>
                                    ))}
                                </div>

                                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                                    <div className="flex gap-3">
                                        {project.github && (
                                            <a
                                                href={project.github}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-semibold text-purple-600 transition hover:text-purple-800 hover:underline"
                                            >
                                                GitHub
                                            </a>
                                        )}

                                        {project.livedemo && (
                                            <a
                                                href={project.livedemo}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-semibold text-purple-600 transition hover:text-purple-800 hover:underline"
                                            >
                                                Live Demo
                                            </a>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => deleteFromResume(project._id)}
                                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {resume.length > 0 && (
                    <div className="mt-8 flex gap-3 rounded-xl border border-purple-100 bg-purple-50 p-4">
                        <span className="text-lg text-purple-600">💡</span>

                        <p className="text-sm leading-relaxed text-purple-800">
                            <span className="font-semibold">Tip:</span>{" "}
                            Choose projects that best demonstrate your technical
                            skills. You can change your selection anytime.
                        </p>
                    </div>
                )}
            </div>
        </main>
    );
}