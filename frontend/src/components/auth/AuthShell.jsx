import React from "react";
import { Sun, Moon, FileText, Briefcase, Camera, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import CampusLogo from "../shared/CampusLogo";
import ToastWrap from "../shared/ToastWrap";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import ForgotForm from "./ForgotForm";

export default function AuthShell({
  authStep,
  setAuthStep,
  onLogin,
  onRegister,
  toast,
  toasts,
  theme,
  toggleTheme,
}) {
  return (
    <div className="min-h-screen flex relative bg-background">
      <ToastWrap toasts={toasts} />

      <Button
        variant="outline"
        size="icon"
        className="absolute top-5 right-5 z-30 h-9 w-9 rounded-xl bg-card/80 backdrop-blur border-border shadow-xs"
        onClick={toggleTheme}
        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      >
        {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
      </Button>

      {/* Left Institutional Brand Showcase */}
      <div className="hidden lg:flex w-[45%] xl:w-[44%] border-r border-border p-10 xl:p-14 flex-col justify-between select-none relative overflow-hidden bg-card/50">
        <div
          className="absolute -top-24 -left-24 w-72 h-72 rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: "radial-gradient(circle, #833AB4, transparent 70%)" }}
        />
        <div
          className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: "radial-gradient(circle, #F77737, transparent 70%)" }}
        />

        <div className="relative z-10">
          <CampusLogo size={36} />
          <span className="text-xs text-muted-foreground mt-2 block font-medium">
            Multi-Campus Social, Academic & Placement Network
          </span>
        </div>

        <div className="space-y-6 my-auto py-8 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ig-gradient-soft text-[#E1306C] border border-[#E1306C]/20 mb-3">
              Campus Community Platform
            </span>
            <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-foreground leading-snug">
              Every campus moment, circular, and career opportunity in{" "}
              <span className="ig-gradient-text">one unified hub</span>.
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-3 leading-relaxed max-w-md">
              Built for students, faculty, clubs, placement cells, and campus administration — backed by live institutional records.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {[
              {
                icon: FileText,
                title: "Verified Academic Circulars & Feeds",
                desc: "Departmental notices, student project updates, and club announcements.",
              },
              {
                icon: Camera,
                title: "Shared Campus Gallery & Visual Stories",
                desc: "Upload event posters, lab builds, marketplace listings, and profile media.",
              },
              {
                icon: Briefcase,
                title: "Placement Cell & Skill Discovery",
                desc: "Live recruitment drives, verified skill portfolios, and peer collaboration.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl ig-gradient text-white flex items-center justify-center flex-none shadow-xs">
                    <Icon size={16} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-foreground">{item.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{item.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-xs text-muted-foreground flex items-center gap-2 pt-4 border-t border-border relative z-10">
          <ShieldCheck size={14} className="text-[#E1306C]" />
          <span>Role-Based Access Control · MongoDB Single Source of Truth</span>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative z-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <CampusLogo size={34} />
          </div>

          <Card className="border border-border bg-card/95 backdrop-blur rounded-2xl shadow-ig-card">
            <CardContent className="p-6 sm:p-8">
              {authStep === "login" && <LoginForm onLogin={onLogin} setAuthStep={setAuthStep} />}
              {authStep === "register" && <RegisterForm onRegister={onRegister} setAuthStep={setAuthStep} />}
              {authStep === "forgot" && <ForgotForm setAuthStep={setAuthStep} toast={toast} />}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
