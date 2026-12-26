import api from "../src/api.js";
import React, { useState ,useEffect} from "react";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { newContext } from "../components/context/context.js"
export default function Login() {
    const navigate = useNavigate();
    const [state, setState] = useState('signup');
    const [email, setemail] = useState("");
    const [password, setpassword] = useState("");
    const [username, setusername] = useState("");
    const [github, setgithub] = useState("");
    const [leetcode, setleetcode] = useState("");
    const [linkedin, setlinkedin] = useState("");
    const { getData, isloggedin } = useContext(newContext)

    const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        if (state === "signup") {
            const { data } = await api.post("/api/register", {
                username,
                email,
                password,
                github,
                leetcode,
                linkedin
            });
            if (!data.success) {
                alert(data.message);
                return;
            }
        }
        else {
            const { data } = await api.post("/api/login", {
                email,
                password
            });

            if (!data.success) {
                alert(data.message);
                return;
            }
        }
        const result = await getData();
        if (result === true) {
            navigate("/", { replace: true });
        }
        else if (result === null) {
            alert("Unable to verify your session. Please try again.");
        }
        else {
            alert("Authentication failed. Please log in again.");
        }

    } catch (error) {
        console.error("Authentication error:", error);
        alert(error.response?.data?.message || "Something went wrong. Please try again.");
    }
};
useEffect(() => {
    if (isloggedin) {
        navigate('/', { replace: true });  //if user is logged in but is still in login page
    }
}, [isloggedin  , navigate]);
    return (
        <main className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-slate-50 px-4 py-12 sm:px-6">
            <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-8 flex items-center gap-3 border-b border-slate-100 pb-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-lg font-black text-white">D</div>
                    <div>
                        <p className="font-bold tracking-tight text-slate-900">DevBoard</p>
                        <p className="text-xs text-slate-500">Build. Learn. Grow.</p>
                    </div>
                </div>

                <div className="mb-7">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {state === 'signup' ? "Create an account" : "Welcome back"}
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        {state === 'signup' ? "Start building your developer journey today." : "Sign in to continue to your dashboard."}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    {state === 'signup' && (
                        <div>
                            <label htmlFor="username" className="mb-2 block text-sm font-semibold text-slate-700">Username</label>
                            <input id="username" type="text" placeholder="Your username" className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100" value={username} onChange={(e) => setusername(e.target.value)} required />
                            <label htmlFor="github" className="mb-2 block text-sm font-semibold text-slate-700">GitHub account</label>
                            <input id="github" type="url" placeholder="github account link" className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100" value={github} onChange={(e) => setgithub(e.target.value)} />
                            <label htmlFor="leetcode" className="mb-2 block text-sm font-semibold text-slate-700">LeetCode account</label>
                            <input id="leetcode" type="url" placeholder="leetcode account link" className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100" value={leetcode} onChange={(e) => setleetcode(e.target.value)} />
                            <label htmlFor="linkedin" className="mb-2 block text-sm font-semibold text-slate-700">LinkedIn account</label>
                            <input id="linkedin" type="url" placeholder="linkedin account link" className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100" value={linkedin} onChange={(e) => setlinkedin(e.target.value)} />
                        </div>
                    )
                    }
                    <div>
                        <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
                        <input id="email" type="email" placeholder="you@example.com" className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100" value={email} onChange={(e) => setemail(e.target.value)} required />
                    </div>
                    <div>
                        <div className="mb-2 flex items-center justify-between"><label htmlFor="password" className="text-sm font-semibold text-slate-700">Password</label><button type="button" className="text-xs font-semibold text-purple-600 transition hover:text-purple-800" onClick={() => navigate('/resetpassword')}>Forgot password?</button></div>
                        <input id="password" type="password" placeholder="Enter your password" className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-4₀ focus:border-purple_5₀₀ focus:ring_₄ focus:ring_PURPLE_1₀₀" value={password} onChange={(e) => setpassword(e.target.value)} required />
                    </div>
                    <button type="submit" className="mt-1 rounded-lg bg-purple-600 py-3 font-semibold text-white transition hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-200">{state === 'signup' ? 'Create account' : 'Sign in'}</button>
                    <p className="text-center text-sm text-slate-500">{state === 'signup' ? 'Already have an account? ' : "Don't have an account? "}<button type="button" className="font-semibold text-purple-600 hover:text-purple-800" onClick={() => setState(state === 'signup' ? 'login' : 'signup')}>{state === 'signup' ? 'Log in' : 'Sign up'}</button></p>
                </form>
            </section>
        </main>
    );
}