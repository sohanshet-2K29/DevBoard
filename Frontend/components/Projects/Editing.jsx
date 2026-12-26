import React from 'react'
import api from "../../src/api.js";

export default function Editing({ id,onClose, refresh }) {
    const [title, settitle] = React.useState("");
    const [description, setdescription] = React.useState("");
    const [livedemo, setlivedemo] = React.useState("");
    const [github, setgithub] = React.useState("");
    const [tech_stack, setTech_stack] = React.useState("");
    const [loading, setloading] = React.useState(false);

    React.useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                setloading(true);
                const { data } = await api.get(`/api/projects/${id}`);
                if (!mounted) return;
                if (data.success) {
                    settitle(data.projects.title || "");
                    setdescription(data.projects.description || "");
                    setlivedemo(data.projects.livedemo || "");
                    setgithub(data.projects.github || "");
                    setTech_stack(data.projects.tech_stack || "");
                } else {
                    alert(data.message);
                }
            } catch (err) {
                console.log(err);
            } finally {
                setloading(false);
            }
        })();
        return () => (mounted = false);
    }, [id]);

    const handlesubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.put(`/api/addprojects`, {
                id,
                title,
                description,
                livedemo,
                github,
                tech_stack
            });
            if (data.success) {
                refresh?.();
                onClose?.();
                alert('Project updated successfully');
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.log(error);
        }
    };

 
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onClose?.()} />
            <div className="relative w-full max-w-2xl mx-4 bg-white rounded-2xl shadow-2xl ring-1 ring-slate-200 overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-600">Your work</p>
                        <h2 className="text-xl font-bold text-slate-900">Edit Project</h2>
                    </div>
                    <button
                        className="inline-flex items-center justify-center h-9 w-9 rounded-lg hover:bg-slate-100"
                        onClick={() => onClose?.()}
                        aria-label="close"
                    >
                        ×
                    </button>
                </div>
                <form onSubmit={handlesubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Title</label>
                        <input
                            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 shadow-sm focus:ring-2 focus:ring-purple-300"
                            type="text"
                            value={title}
                            onChange={(e) => settitle(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Description</label>
                        <textarea
                            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 shadow-sm focus:ring-2 focus:ring-purple-300"
                            rows={4}
                            value={description}
                            onChange={(e) => setdescription(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Tech Stack used </label>
                        <input
                            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 shadow-sm focus:ring-2 focus:ring-purple-300"
                            type= "text"
                            value={tech_stack}
                            onChange={(e) => setTech_stack(e.target.value)}
                            required
                        />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Live Demo</label>
                            <input
                                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 shadow-sm focus:ring-2 focus:ring-purple-300"
                                type="text"
                                value={livedemo}
                                onChange={(e) => setlivedemo(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">GitHub</label>
                            <input
                                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 shadow-sm focus:ring-2 focus:ring-purple-300"
                                type="text"
                                value={github}
                                onChange={(e) => setgithub(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button type="button" onClick={() => onClose?.()} className="px-4 py-2 rounded-md bg-slate-100">Cancel</button>
                        <button
                            type="submit"
                            className="px-4 py-2 rounded-md bg-purple-600 text-white hover:bg-purple-700"
                            disabled={loading}
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}