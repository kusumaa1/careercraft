import { createContext, useContext, useState, useEffect, useCallback } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === "user") {
        try {
          setUser(event.newValue ? JSON.parse(event.newValue) : null);
        } catch (error) {
          console.error("AuthContext: Failed to sync user from storage", error);
          setUser(null);
        }
      }

      if (event.key === "userToken") {
        setToken(event.newValue || null);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("userToken");

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }

      if (storedToken) {
        setToken(storedToken);
      }
    } catch (error) {
      console.error("AuthContext: Failed to load auth state from storage", error);
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback((userData, authToken = null) => {
    try {
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));

      if (authToken) {
        setToken(authToken);
        localStorage.setItem("userToken", authToken);
      }

      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "user",
          newValue: JSON.stringify(userData),
        })
      );

      if (authToken) {
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: "userToken",
            newValue: authToken,
          })
        );
      }
    } catch (error) {
      console.error("AuthContext: Login storage failed", error);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("user");
    localStorage.removeItem("userToken");
    localStorage.removeItem("OnboardingComplete");

    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "user",
        newValue: null,
      })
    );

    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "userToken",
        newValue: null,
      })
    );
  }, []);

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        isAuthenticated,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
