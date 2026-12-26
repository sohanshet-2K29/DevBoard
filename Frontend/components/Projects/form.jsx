import api from "../../src/api.js";
import React, { useState,useRef } from "react"
export default function Form({onClose,refresh}) {
const [title,settitle] = useState("");
const [description,setdescription] = useState("");
const [livedemo,setlivedemo] = useState("");
const [github,setgithub] = useState("");
 const [tech_stack, setTech_stack] =useState("");
const [isSubmitting, setIsSubmitting] = useState(false);
const submittingRef = useRef(false);
const handlesubmit  = async (e) => {
  e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
        e.preventDefault();
         const {data} = await api.put(`/api/addprojects`,{
        title,
        description,
        livedemo,
        github,
        tech_stack
    })
    if(data.success){
        alert("project added successfully");
        refresh();
        onClose();
    }
    else{
        alert(data.message);
    }
    } catch (error) {
        console.error("Error adding project:", error);
        alert(error.response?.data?.message || "Unable to add project. Please try again.");
    }finally {
        submittingRef.current = false;
        setIsSubmitting(false);
    }
   
}
    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 bg-slate-50 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-600">Your work</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Add project</h2>
              </div>
              <button
                type="button"
                aria-label="Close form"
                disabled={isSubmitting}
                onClick={onClose}
                className="rounded-lg p-1 text-2xl leading-none text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 focus:outline-none focus:ring-4 focus:ring-purple-100"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handlesubmit} className="space-y-4 p-6">
              <div>
                <label htmlFor="project-title" className="mb-1.5 block text-sm font-semibold text-slate-700">Project title</label>
                <input
                  id="project-title"
                  type="text"
                  value={title}
                  onChange={(e) => settitle(e.target.value)}
                  placeholder="e.g. Task management app"
                  required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                />
              </div>

              <div>
                <label htmlFor="project-description" className="mb-1.5 block text-sm font-semibold text-slate-700">Description</label>
                <textarea
                  id="project-description"
                  value={description}
                  onChange={(e) => setdescription(e.target.value)}
                  placeholder="Briefly describe what you built..."
                  required
                  rows="4"
                  className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                />
              </div>
              <div>
                <label htmlFor="tech-stack" className="mb-1.5 block text-sm font-semibold text-slate-700">Tech Stack used</label>
                <input
                  id="tech-stack"
                  type="text"
                  value={tech_stack}
                  onChange = {(e)=> setTech_stack(e.target.value)}
                  placeholder="e.g. React, Node.js, MongoDB"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="github-url" className="mb-1.5 block text-sm font-semibold text-slate-700">GitHub URL</label>
                  <input id="github-url" type="url" value={github} onChange={(e) => setgithub(e.target.value)} placeholder="https://github.com/..." required className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100" />
                </div>
                <div>
                  <label htmlFor="live-demo-url" className="mb-1.5 block text-sm font-semibold text-slate-700">Live demo URL</label>
                  <input id="live-demo-url" type="url" value={livedemo} onChange={(e) => setlivedemo(e.target.value)} placeholder="https://your-site.com" required className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100" />
                </div>
              </div>
            
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                        type="button"
                        disabled={isSubmitting}
                        className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-600 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                    <button
                        disabled={isSubmitting}
                        type="submit"
                        className={`rounded-lg px-5 py-2.5 font-semibold text-white shadow-sm transition focus:outline-none focus:ring-4 focus:ring-purple-200 ${
                            isSubmitting
                                ? "cursor-not-allowed bg-gray-400"
                                : "bg-purple-600 hover:bg-purple-700"
                        }`}
                    >
                        {isSubmitting ? "Saving..." : "Save project"}
                    </button>
              </div>
            </form>
          </div>
        </div>
    )

}