import React, { useState } from "react";
import { ArrowRight, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resolveInstitution } from "@/institutionConfig";

export default function LoginForm({ onLogin, setAuthStep }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const detectedInst = resolveInstitution(email);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    if (!email.trim() || !password) {
      setErrorMsg("Please enter your institutional email and password.");
      return;
    }
    setSubmitting(true);
    const res = await onLogin(email.trim(), password);
    setSubmitting(false);
    if (res && !res.success) {
      setErrorMsg(res.message || "Invalid email or password");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-foreground tracking-tight">Sign in to CampusConnect</h2>
        <p className="text-muted-foreground text-xs mt-1">
          {detectedInst && detectedInst.id !== "generic" ? (
            <span>
              Institutional Workspace: <strong className="text-foreground font-semibold">{detectedInst.name}</strong>
            </span>
          ) : (
            "Enter your institutional credentials to access your campus portal."
          )}
        </p>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 text-xs font-medium text-[#FD1D1D] bg-[#FD1D1D]/10 border border-[#FD1D1D]/25 rounded-xl px-3 py-2.5">
          <AlertCircle size={14} className="flex-none" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-3.5 pt-1">
        <div>
          <label className="text-xs font-semibold text-foreground block mb-1.5">
            Institutional Email Address
          </label>
          <Input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@institution.edu.in"
            className="h-10"
            autoComplete="email"
          />
        </div>
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold text-foreground">Password</label>
            <button
              type="button"
              onClick={() => setAuthStep("forgot")}
              className="text-xs text-[#E1306C] hover:underline font-medium"
            >
              Forgot password?
            </button>
          </div>
          <Input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="h-10"
            autoComplete="current-password"
          />
        </div>
      </div>

      <Button type="submit" disabled={submitting} className="w-full h-10 text-xs font-bold gap-2 mt-2">
        <span>{submitting ? "Authenticating..." : "Sign in"}</span>
        <ArrowRight size={14} />
      </Button>

      <div className="pt-2 text-center text-xs text-muted-foreground">
        New to CampusConnect?{" "}
        <button
          type="button"
          onClick={() => setAuthStep("register")}
          className="font-bold text-[#E1306C] hover:underline"
        >
          Create institutional account
        </button>
      </div>
    </form>
  );
}
