
import { createContext, useContext, useEffect, useState } from "react";
import API from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check whether a student is already logged in
    const checkAuth = async () => {
        try {
            const response = await API.get("/auth/me");

            setUser(response.data.user);

        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    // Check authentication when website loads
    useEffect(() => {
        checkAuth();
    }, []);

    // Login function
    const login = async (email, password) => {
        const response = await API.post("/auth/login", {
            email,
            password
        });

        setUser(response.data.user);

        return response.data;
    };

    // Register function
    const register = async (name, email, password) => {
        const response = await API.post("/auth/register", {
            name,
            email,
            password
        });

        setUser(response.data.user);

        return response.data;
    };

    // Logout function
    const logout = async () => {
        try {
            await API.post("/auth/logout");
        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook
export const useAuth = () => {
    return useContext(AuthContext);
};
