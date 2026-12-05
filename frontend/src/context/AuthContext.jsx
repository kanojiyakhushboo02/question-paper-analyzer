import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loggedOut, setLoggedOut] = useState(false);

  const login = (userData) => {
    setUser(userData);
    setLoggedOut(false);
  };

  const logout = () => {
    setLoggedOut(true);
    setUser(null);
  };

  const value = {
    user,
    isAuthenticated: user !== null,
    loggedOut,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}