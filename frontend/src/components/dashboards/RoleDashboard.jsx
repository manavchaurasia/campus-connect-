import React from "react";
import FacultyDashboard from "./FacultyDashboard";
import ClubDashboard from "./ClubDashboard";
import PlacementDashboard from "./PlacementDashboard";
import AdminDashboard from "./AdminDashboard";

export default function RoleDashboard({ me, updateMe, toast, setView, onOpenThread }) {
  const role = me?.role;
  if (role === "faculty") return <FacultyDashboard me={me} toast={toast} setView={setView} />;
  if (role === "club") return <ClubDashboard me={me} updateMe={updateMe} toast={toast} setView={setView} />;
  if (role === "placement") return <PlacementDashboard me={me} toast={toast} setView={setView} onOpenThread={onOpenThread} />;
  if (role === "admin") return <AdminDashboard me={me} toast={toast} />;
  return null;
}
