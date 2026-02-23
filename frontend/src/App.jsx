import { useState, useCallback } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { AppShell } from "./organisms";
import { MOCK_INTERVIEWS } from "./utils/mockData";

/* Pages */
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import NewInterviewPage from "./pages/NewInterviewPage";
import InterviewDetailPage from "./pages/InterviewDetailPage";

/* ── Protected Route wrapper ── */
function ProtectedRoute({ children, interviews, notifications, onClearNotification }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <AppShell interviews={interviews} notifications={notifications} onClearNotification={onClearNotification}>{children}</AppShell>;
}

/* ── App ── */
export default function App() {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState(MOCK_INTERVIEWS);
  const [notifications, setNotifications] = useState([]);

  const addInterview = useCallback((newInt) => {
    setInterviews((prev) => [newInt, ...prev]);
  }, []);

  const deleteInterview = useCallback((id) => {
    setInterviews((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => {
      // Prevent duplicates by title
      if (prev.some((n) => n.title === notif.title)) return prev;
      return [notif, ...prev];
    });
  }, []);

  const clearNotification = useCallback((index) => {
    setNotifications((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const shell = (children) => (
    <ProtectedRoute interviews={interviews} notifications={notifications} onClearNotification={clearNotification}>
      {children}
    </ProtectedRoute>
  );

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/" element={shell(<DashboardPage interviews={interviews} onDelete={deleteInterview} />)} />
      <Route path="/new" element={shell(<NewInterviewPage onAddInterview={addInterview} onNotify={addNotification} />)} />
      <Route path="/interview/:id" element={shell(<InterviewDetailPage interviews={interviews} />)} />
      <Route path="*" element={<Navigate to={user ? "/" : "/login"} replace />} />
    </Routes>
  );
}
