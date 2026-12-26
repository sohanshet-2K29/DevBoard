import React, { useEffect, useState } from "react";
import api from "../../src/api.js";
import { newContext } from "./context.js";

export function UserContextProvider({ children }) {

    const [authStatus, setAuthStatus] = useState("checking");
    const [username, setusername] = useState("");
    const [iscomplete, setIscomplete] = useState(null);
    const isloggedin = authStatus === "authenticated";
    const loading = authStatus === "checking";

    const setisLoggedin = (value) => {
        setAuthStatus(value ? "authenticated" : "unauthenticated");

        if (!value) {
            setusername("");
            setIscomplete(null);
        }
    };

    const logout = async () => {
    setAuthStatus("logout-pending");

    try {
        const { data } = await api.post("/api/logout", {});

        if (data.success) {
            setusername("");
            setIscomplete(null);
            setAuthStatus("unauthenticated");
            return true;
        }

        setAuthStatus("logout-failed");
        return false;

    } catch (error) {
        console.error("Logout failed:", error);
        setAuthStatus("logout-failed");
        return false;
    }
};
    // Verify user authentication
    const getData = async () => {
        setAuthStatus("checking");
        try {
            const { data } = await api.get("/api/checklog");

            if (data.success) {
                setAuthStatus("authenticated");
                setusername(data.username.username || "");

                return true;
            }

            // Authentication failed
            setAuthStatus("unauthenticated");
            setusername("");
            setIscomplete(null);

            return false;

        } catch (error) {

            const status = error.response?.status;

            if (status === 401 || status === 403) {

                setAuthStatus("unauthenticated");
                setusername("");
                setIscomplete(null);

                return false;
            }

            // Server, database or network failure
            console.error("Authentication check failed:", error);

            setAuthStatus("unavailable");

            return null;
        }
    };

    // Check whether user profile is complete
    const checkProfile = async () => {

        try {
            const { data } = await api.get("/api/checkprofile");

            if (data.success) {
                setIscomplete(data.isComplete);
            }

            return data;

        } catch (error) {
            console.log(error);
            return null;
        }
    };

    // Initial authentication check
    useEffect(() => {
        getData();
    }, []);

    // Check profile whenever authentication changes
    useEffect(() => {
        if (isloggedin) {
            checkProfile();
        } else {
            setIscomplete(null);
        }

    }, [isloggedin]);

    return (
        <newContext.Provider
            value={{
                authStatus,
                setAuthStatus,

                loading,
                isloggedin,
                setisLoggedin,
                logout,
                
                getData,
                username,
                setusername,

                iscomplete,
                checkProfile
            }}
        >
            {children}
        </newContext.Provider>
    );
}