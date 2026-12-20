import React, { useState } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, PasswordInput } from "@/components/ui/input";
import { ROLE_META } from "@/constants";
import { resolveInstitution } from "@/institutionConfig";

const SELF_REGISTER_ROLES = ["student", "faculty", "club", "placement"];

export default function RegisterForm({ onRegister, setAuthStep }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    roll: "",
    role: "student",
    password: "",
    dept: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e) {
    e.preventDefault();
    setErrorMsg("");

    if (!form.email || !form.email.includes("@")) {
      setErrorMsg("Please provide a valid institutional email address.");
      return;
    }
    if (form.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    const detectedInst = resolveInstitution(form.email);
    setSubmitting(true);
    const res = await onRegister({
      name: form.name.trim(),
      email: form.email.trim(),
      roll: form.roll.trim(),
      role: form.role,
      password: form.password,
      dept: form.dept.trim() || "General",
      college: detectedInst.name,
    });
    setSubmitting(false);

    if (res && !res.success) {
      setErrorMsg(res.message || "Registration failed.");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <div>
        <h2 className="text-xl font-extrabold text-foreground tracking-tight">Create Institutional Account</h2>
        <p className="text-muted-foreground text-xs mt-1">
          Register your student, faculty, club, or placement profile.
        </p>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 text-xs font-medium text-[#FD1D1D] bg-[#FD1D1D]/10 border border-[#FD1D1D]/25 rounded-xl px-3 py-2">
          <AlertCircle size={14} className="flex-none" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div>
        <label className="text-xs font-semibold text-foreground block mb-1">Full Name</label>
        <Input required placeholder="Enter full name" value={form.name} onChange={(e) => set("name", e.target.value)} className="h-9" />
      </div>

      <div>
        <label className="text-xs font-semibold text-foreground block mb-1">Institutional Email</label>
        <Input required type="email" placeholder="name@institution.edu.in" value={form.email} onChange={(e) => set("email", e.target.value)} className="h-9" />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1">Roll / Staff ID</label>
          <Input required placeholder="e.g. 261001" value={form.roll} onChange={(e) => set("roll", e.target.value)} className="h-9" />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1">Role</label>
          <select className="cc-select h-9" value={form.role} onChange={(e) => set("role", e.target.value)}>
            {SELF_REGISTER_ROLES.map((key) => (
              <option key={key} value={key}>
                {ROLE_META[key]?.label || key}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-foreground block mb-1">Department / Branch</label>
        <Input required placeholder="e.g. Dept. of Information Technology" value={form.dept} onChange={(e) => set("dept", e.target.value)} className="h-9" />
      </div>

      <div>
        <label className="text-xs font-semibold text-foreground block mb-1">Password</label>
        <PasswordInput required minLength={6} placeholder="Minimum 6 characters" value={form.password} onChange={(e) => set("password", e.target.value)} className="h-9" autoComplete="new-password" />
      </div>

      <Button type="submit" disabled={submitting} className="w-full mt-2 h-10 text-xs font-bold">
        {submitting ? "Creating account..." : "Complete Registration"}
      </Button>

      <div className="text-center text-xs text-muted-foreground pt-1">
        Already registered?{" "}
        <button type="button" onClick={() => setAuthStep("login")} className="font-bold text-[#E1306C] hover:underline">
          Sign in
        </button>
      </div>
    </form>
  );
}
