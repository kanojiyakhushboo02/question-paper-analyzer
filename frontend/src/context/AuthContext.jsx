import { createContext, useContext, useEffect, useState } from "react";
import { fetchCurrentStudent } from "../services/authService.js";

const AuthContext = createContext(null);

function getStoredToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}

function clearStoredToken() {
  localStorage.removeItem("token");
  sessionStorage.removeItem("token");
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));
  const [loggedOut, setLoggedOut] = useState(false);

  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) {
      return undefined;
    }

    fetchCurrentStudent()
      .then((student) => {
        if (active) {
          setUser(student);
        }
      })
      .catch(() => {
        if (active) {
          clearStoredToken();
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = (userData, token, remember = false) => {
    clearStoredToken();
    if (token) {
      if (remember) {
        localStorage.setItem("token", token);
      } else {
        sessionStorage.setItem("token", token);
      }
    }
    setUser(userData);
    setLoggedOut(false);
  };

  const logout = () => {
    clearStoredToken();
    setLoggedOut(true);
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser(userData);
  };

  const value = {
    user,
    isAuthenticated: user !== null,
    loading,
    loggedOut,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
