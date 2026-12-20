import React, { useState, useEffect } from "react";
import {
  apiLogin,
  apiRegister,
  apiGetMe,
  getAuthToken,
  setAuthToken,
} from "./api";
import { useToasts } from "./hooks/useToasts";
import BootScreen from "./components/screens/BootScreen";
import SplashScreen from "./components/screens/SplashScreen";
import AuthShell from "./components/auth/AuthShell";
import MainApp from "./components/layout/MainApp";

const THEME_STORAGE_KEY = "campusconnect:theme";

export default function App() {
  const [booted, setBooted] = useState(false);
  const [view, setView] = useState("splash");
  const [authStep, setAuthStep] = useState("login");
  const [me, setMe] = useState(null);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || "light";
    } catch {
      return "light";
    }
  });
  const { toasts, push: toast } = useToasts();

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  }

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    let active = true;
    (async () => {
      const token = getAuthToken();
      if (token) {
        const res = await apiGetMe();
        if (!active) return;
        if (res?.success && res.user) {
          setMe(res.user);
          setView("app");
          setBooted(true);
          return;
        }
        // Clear invalid or expired JWT
        setAuthToken(null);
      }
      if (active) {
        setView("splash");
        setBooted(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (view === "splash") {
      const timer = setTimeout(() => {
        setView((v) => (v === "splash" ? "auth" : v));
      }, 850);
      return () => clearTimeout(timer);
    }
  }, [view]);

  async function handleLogin(email, password) {
    const res = await apiLogin(email, password);
    if (res?.success && res.user) {
      setMe(res.user);
      setView("app");
      toast(`Welcome back, ${res.user.name.split(" ")[0]}`);
      return res;
    }
    toast(res?.message || "Invalid email or password");
    return res;
  }

  async function handleRegister(profile) {
    const res = await apiRegister(profile);
    if (res?.success && res.user) {
      setMe(res.user);
      setView("app");
      toast("Account created and signed in");
      return res;
    }
    toast(res?.message || "Registration failed");
    return res;
  }

  function updateMe(updatedUser) {
    setMe((prev) => ({ ...(prev || {}), ...updatedUser }));
  }

  function logout() {
    setAuthToken(null);
    setMe(null);
    setAuthStep("login");
    setView("auth");
    toast("Signed out");
  }

  if (!booted) return <BootScreen />;
  if (view === "splash") return <SplashScreen />;

  if (!me || view === "auth") {
    return (
      <AuthShell
        authStep={authStep}
        setAuthStep={setAuthStep}
        onLogin={handleLogin}
        onRegister={handleRegister}
        toast={toast}
        toasts={toasts}
        theme={theme}
        toggleTheme={toggleTheme}
      />
    );
  }

  return (
    <MainApp
      me={me}
      updateMe={updateMe}
      logout={logout}
      toast={toast}
      toasts={toasts}
      theme={theme}
      toggleTheme={toggleTheme}
    />
  );
}
