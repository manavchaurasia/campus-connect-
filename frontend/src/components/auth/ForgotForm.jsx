import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiForgotPassword } from "@/api";

export default function ForgotForm({ setAuthStep, toast }) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiForgotPassword(email);
    setSubmitting(false);
    toast(res.message || "Recovery instructions queued.");
    setAuthStep("login");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-foreground tracking-tight">Account Recovery</h2>
        <p className="text-muted-foreground text-xs mt-1">
          Enter your institutional email to receive password reset instructions.
        </p>
      </div>

      <div>
        <label className="text-xs font-semibold text-foreground block mb-1.5">Institutional Email</label>
        <Input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@institution.edu.in"
          className="h-10"
        />
      </div>

      <Button type="submit" disabled={submitting} className="w-full h-10 text-xs font-bold">
        {submitting ? "Submitting..." : "Send Reset Link"}
      </Button>

      <div className="text-center text-xs">
        <button
          type="button"
          onClick={() => setAuthStep("login")}
          className="font-semibold text-[#E1306C] hover:underline"
        >
          ← Return to sign in
        </button>
      </div>
    </form>
  );
}
