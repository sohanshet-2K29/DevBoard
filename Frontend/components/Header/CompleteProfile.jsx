
import React, { useState, useEffect, useContext } from "react";
import api from "../../src/api.js";
import { useNavigate } from "react-router-dom";
import { newContext } from "../context/context.js";

function CompleteProfile() {

    const navigate = useNavigate();

    const { checkProfile } = useContext(newContext);

    const [github, setGithub] = useState("");
    const [linkedin, setLinkedin] = useState("");
    const [leetcode, setLeetcode] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [missingFields, setMissingFields] = useState([]);

    
    useEffect(() => {

        const fetchProfile = async () => {
            try {
                const { data } = await api.get(
                    "/api/checkprofile",
                    { withCredentials: true }
                );

                if (data.success) {
                    setGithub(data.profile.github || "");
                    setLinkedin(data.profile.linkedin || "");
                    setLeetcode(data.profile.leetcode || "");
                    setMissingFields(data.missingFields || []);
                }

            } catch (error) {
                console.log(error);
                setMessage("Unable to fetch profile information");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();

    }, []);

   
    const handleSubmit = async (e) => {

        e.preventDefault();

        setSaving(true);
        setMessage("");

        try {

            const { data } = await api.put(
                "/api/updateprofile",
                {
                    github,
                    linkedin,
                    leetcode
                },
                { withCredentials: true }
            );

            if (data.success) {

               
                const profileData = await checkProfile();

                if (profileData?.success) {

                    setMissingFields(profileData.missingFields || []);

                    if (profileData.isComplete) {
                        setMessage("Profile completed successfully!");

                        setTimeout(() => {
                            navigate("/");
                        }, 800);

                    } else {
                        setMessage(
                            "Profile saved! Please complete the remaining fields."
                        );
                    }

                } else {
                    setMessage("Profile saved, but unable to verify completion.");
                }

            } else {
                setMessage(data.message || "Unable to update profile");
            }

        } catch (error) {

            console.log(error);

            setMessage(
                error.response?.data?.message ||
                "Something went wrong"
            );

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center">
                <p className="font-medium text-slate-600">
                    Loading profile...
                </p>
            </div>
        );
    }

    return (

        <div className="min-h-[85vh] bg-slate-50 px-4 py-12">

            <div className="mx-auto max-w-2xl">

           
                <div className="mb-8 text-center">

                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-3xl">
                        👤
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                        Complete Your Profile
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Add your developer profiles to make your DevBoard
                        profile stand out.
                    </p>

                </div>

               
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">

                    <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">

                        <h2 className="text-lg font-bold text-slate-900">
                            Developer Information
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Add links to your developer accounts.
                        </p>

                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 p-6"
                    >

                        
                        <div>
                            <label
                                htmlFor="github"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                GitHub Profile
                            </label>

                            <input
                                id="github"
                                type="url"
                                value={github}
                                onChange={(e) => setGithub(e.target.value)}
                                placeholder="https://github.com/username"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                            />
                        </div>

                        
                        <div>
                            <label
                                htmlFor="linkedin"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                LinkedIn Profile
                            </label>

                            <input
                                id="linkedin"
                                type="url"
                                value={linkedin}
                                onChange={(e) => setLinkedin(e.target.value)}
                                placeholder="https://linkedin.com/in/username"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                            />
                        </div>

                        {/* LeetCode */}
                        <div>
                            <label
                                htmlFor="leetcode"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                LeetCode Profile
                            </label>

                            <input
                                id="leetcode"
                                type="url"
                                value={leetcode}
                                onChange={(e) => setLeetcode(e.target.value)}
                                placeholder="https://leetcode.com/username"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                            />
                        </div>

                        {/* Missing Fields */}
                        {missingFields.length > 0 && (
                            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700">
                                <p className="mb-2 font-semibold">
                                    Remaining fields:
                                </p>

                                <ul className="list-inside list-disc">
                                    {missingFields.map((field) => (
                                        <li key={field}>
                                            {field.charAt(0).toUpperCase() + field.slice(1)}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Message */}
                        {message && (
                            <div className="rounded-lg bg-purple-50 px-4 py-3 text-sm font-medium text-purple-700">
                                {message}
                            </div>
                        )}

                        {/* Buttons */}
                        <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">

                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-lg bg-purple-600 px-6 py-3 font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? "Saving..." : "Save Profile"}
                            </button>

                        </div>

                    </form>
                </div>

                <p className="mt-5 text-center text-xs text-slate-400">
                    Your profile information helps showcase your developer journey.
                </p>

            </div>
        </div>
    );
}

export default CompleteProfile;
