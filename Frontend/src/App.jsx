
import React, { useContext } from "react";
import {
    Route,
    Routes,
    Outlet,
    Navigate
} from "react-router-dom";

import Home from "../components/Home/Home";
import Header from "../components/Header/Header.jsx";
import Footer from "../components/Footer/Footer.jsx";
import Projects from "../components/Projects/Projects.jsx";
import Login from "../components/Login.jsx";
import Error from "../components/error.jsx";
import Reset from "../components/reset.jsx";
import { newContext } from "../components/context/context.js";
import Dsa from "../components/Dsa/Dsa.jsx";
import Questions from "../components/Dsa/questions.jsx";
import DSaAnalytics from "../components/Home/DSaAnalytics.jsx";
import Resume from "../components/Resume/Resume.jsx";
import CompleteProfile from "../components/Header/CompleteProfile.jsx";

// Layout
function Layout() {
    return (
        <>
            <Header />
            <Outlet />
            <Footer />
        </>
    );
}

function App() {

    const { isloggedin, getData ,authStatus,logout } = useContext(newContext);

    // Authentication loading
   if (authStatus === "checking") {
    return (
        <div className="flex h-screen w-full items-center justify-center">
            <div className="loader"></div>
        </div>
    );
}

if (authStatus === "unavailable") {
    return (
        <div className="flex h-screen flex-col items-center justify-center gap-4">
            <h2 className="text-xl font-semibold">
                Unable to verify your session
            </h2>

            <p className="text-gray-500">
                The server is temporarily unavailable. Please try again.
            </p>

            <button
                onClick={getData}
                className="rounded-lg bg-purple-600 px-5 py-2 text-white"
            >
                Retry
            </button>
        </div>
    );
}

if (authStatus === "logout-pending") {
    return (
        <div className="flex h-screen flex-col items-center justify-center gap-4">
            <div className="loader"></div>
            <p>Logging you out...</p>
        </div>
    );
}

if (authStatus === "logout-failed") {
    return (
        <div className="flex h-screen flex-col items-center justify-center gap-4">
            <h2>Logout couldn't be confirmed</h2>
            <p>Please try again to securely end your session.</p>
            <button
                onClick={logout}
                className="rounded-lg bg-purple-600 px-5 py-2 text-white"
            >
                Retry Logout
            </button>
        </div>
    );
}
    return (
        <Routes>

            {isloggedin ? (

                <>
                    <Route element={<Layout />}>

                        <Route path="/" element={<Home />} />

                        <Route path="/projects" element={<Projects />} />

                        <Route path="/resume" element={<Resume />} />

                        <Route path="/dsa" element={<Dsa />} />

                        <Route
                            path="/dsa/questions/:id"
                            element={<Questions />}
                        />
                        <Route
                            path="/login"
                            element={<Navigate to="/" replace />}
                        />
                        <Route
                            path="/resetpassword"
                            element={<Reset />}
                        />

                        <Route
                            path="/dsa-analytics"
                            element={<DSaAnalytics />}
                        />

                        <Route
                            path="/complete-profile"
                            element={<CompleteProfile />}
                        />

                    </Route>

                    <Route path="*" element={<Error />} />
                </>

            ) : (

                <>
                    <Route path="/login" element={<Login />} />

                    <Route
                        path="*"
                        element={<Navigate to="/login" replace />}
                    />
                </>

            )}

        </Routes>
    );
}

export default App;
