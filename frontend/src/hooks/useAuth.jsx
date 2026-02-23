import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);

/* Simple mock user DB — replace with Amplify/Cognito later */
const USERS = { "demo@tamu.edu": { password: "Demo1234!", name: "Demo User" } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = useCallback(async (email, password) => {
    // Simulate API delay
    await new Promise((r) => setTimeout(r, 1200));
    const stored = USERS[email];
    if (stored && stored.password === password) {
      const u = { email, name: stored.name };
      setUser(u);
      return { success: true };
    }
    // Accept any valid-looking email + password ≥ 8 for demo
    if (email.includes("@") && password.length >= 8) {
      const u = { email, name: email.split("@")[0] };
      setUser(u);
      return { success: true };
    }
    return { success: false, error: "Invalid email or password" };
  }, []);

  const signup = useCallback(async (email, password, displayName) => {
    await new Promise((r) => setTimeout(r, 1500));
    USERS[email] = { password, name: displayName || email.split("@")[0] };
    return { success: true };
  }, []);

  const verify = useCallback(async (email, _code) => {
    await new Promise((r) => setTimeout(r, 1000));
    const stored = USERS[email];
    const u = { email, name: stored?.name || email.split("@")[0] };
    setUser(u);
    return { success: true };
  }, []);

  const logout = useCallback(() => setUser(null), []);

  return (
    <AuthContext.Provider value={{ user, login, signup, verify, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
