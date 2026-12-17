import { createContext, useContext, useEffect, useState } from "react";
import { API_URL } from "../constants/settings";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

 

  // Restore the session on page load (this is why F5 keeps us logged in).
  // Cookies are httpOnly, so JavaScript never stores the tokens.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        // let response = await fetch("/api/auth/me", {
        //   credentials: "include",
        // });
        let response = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
        });

        // Access cookie may be expired (~15m). The refresh cookie is only
        // sent to /api/auth, so we can silently refresh and try again.
        if (response.status === 401) {
          // const refreshResponse = await fetch("/api/auth/refresh", {
          //   method: "POST",
          //   credentials: "include",
          // });
          const refreshResponse = await fetch(`${API_URL}/api/auth/refresh`, {
            method: "POST",
            credentials: "include",
          });

          if (refreshResponse.ok) {
            // response = await fetch("/api/auth/me", {
            //   credentials: "include",
            // });
            response = await fetch(`${API_URL}/api/auth/me`, {
              credentials: "include",
            });
          }
        }

        if (response.ok) {
          const body = await response.json();
          setUser(body.data.user);
        }
      } catch {
        // Network error: treat as logged out.
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Called from the Login page after a successful action.
  const login = (userData) => {
    setUser(userData);
  };

  const logout = async () => {
    // await fetch("/api/auth/logout", {
    //   method: "POST",
    //   credentials: "include",
    // });

    await fetch(`${API_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
