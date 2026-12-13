
import { useContext, useState } from "react";
import {
    Link,
    NavLink,
    useNavigate,
    useLocation
} from "react-router-dom";

import { newContext } from "../context/context.js";
import axios from "axios";

export default function Header() {

    const {
        isloggedin,
        username,
        iscomplete,
        loading,
        logout
    } = useContext(newContext);

    const [show, setShow] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    const navClass = ({ isActive }) =>
        `rounded-lg px-3 py-2 text-sm font-medium transition ${
            isActive
                ? "bg-white/10 text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
        }`;

   
    const handleLogout = async () => {
    setShow(false); 
     await logout();
};

    return (
        <header className="relative border-b border-white/10 bg-slate-950 text-white shadow-xl">

            <div className="pointer-events-none absolute -right-24 -top-32 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl" />

            <div className="relative mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">

                
                <Link
                    to="/"
                    className="group flex items-center gap-3"
                    aria-label="DevBoard home"
                >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-lg font-black shadow-lg shadow-purple-950/40 transition group-hover:bg-purple-500">
                        D
                    </span>

                    <span className="text-lg font-bold tracking-tight">
                        DevBoard
                    </span>
                </Link>

            
                {isloggedin && (
                    <nav className="order-3 w-full sm:order-2 sm:w-auto">
                        <ul className="flex items-center gap-1">

                            <li>
                                <NavLink to="/" end className={navClass}>
                                    Home
                                </NavLink>
                            </li>

                            <li>
                                <NavLink to="/projects" className={navClass}>
                                    Projects
                                </NavLink>
                            </li>

                            <li>
                                <NavLink to="/dsa" className={navClass}>
                                    DSA Tracker
                                </NavLink>
                            </li>

                            <li>
                                <NavLink to="/resume" className={navClass}>
                                    Resume
                                </NavLink>
                            </li>

                        </ul>
                    </nav>
                )}

                <div className="ml-auto sm:order-3">

                  
                    {!isloggedin && !loading &&
                        location.pathname !== "/login" && (
                            <Link
                                to="/login"
                                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-purple-500"
                            >
                                Login
                            </Link>
                        )}

                    {isloggedin && (
                        <div
                            className="relative"
                            onMouseEnter={() => setShow(true)}
                            onMouseLeave={() => setShow(false)}
                        >

                          
                            <button
                                type="button"
                                aria-label="User profile menu"
                                aria-expanded={show}
                                onClick={() => setShow(!show)}
                                className="relative flex h-10 w-10 hover:cursor-pointer  items-center justify-center rounded-full border border-white/15 bg-purple-600 text-lg font-bold text-white transition hover:bg-purple-500"
                            >
                                {username?.length
                                    ? username.charAt(0).toUpperCase()
                                    : "U"}

                             
                                {iscomplete === false && (
                                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-slate-950 bg-red-500 text-xs font-bold text-white">
                                        !
                                    </span>
                                )}
                            </button>

                           
                            {show && (
                                <div className="absolute right-0 top-full z-[100] w-56 pt-2">

                                    <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-2xl">

                                        <div className="border-b border-white/10  px-4 py-3">

                                            <p className="text-sm font-semibold text-white">
                                                {username || "User"}
                                            </p>

                                            <p className={`mt-1 text-xs ${iscomplete===true? "text-green-400":"text-amber-300"}` }>
                                                {iscomplete === true
                                                    ? " Profile completed"
                                                    : iscomplete === false
                                                        ? " Profile incomplete"
                                                        : "Checking profile..."}
                                            </p>

                                        </div>

                                     
                                        {iscomplete === false && (
                                            <button
                                                onClick={() => {
                                                    setShow(false);
                                                    navigate("/complete-profile");
                                                }}
                                                className="w-full px-4 py-3 text-left text-sm hover:cursor-pointer text-white transition hover:bg-slate-800"
                                            >
                                                👤 Complete Profile
                                            </button>
                                        )}

                                      
                                        <button
                                            onClick={handleLogout}
                                            className="w-full border-t border-white/10 hover:cursor-pointer px-4 py-3 text-left text-sm text-red-400 transition hover:bg-slate-800"
                                        >
                                             Logout
                                        </button>

                                    </div>
                                </div>
                            )}

                        </div>
                    )}

                </div>
            </div>
        </header>
    );
}
