import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/shared/Logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In — Adele Empowerment Foundation",
  description:
    "Sign in to access the Adele Foundation Administration & Management Console.",
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-slate-50/70 dark:bg-slate-950 text-foreground p-6 sm:p-10">
      {/* Top Bar */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between">
        <Link
          href="/"
          title="Adele Empowerment Foundation"
          className="inline-flex items-center gap-2.5 group"
        >
          <Logo className="h-9 w-auto group-hover:scale-105 transition-transform" />
          <div className="text-left">
            <p className="text-xs font-bold tracking-tight text-foreground leading-none">
              ADELE EMPOWERMENT FOUNDATION
            </p>
            <p className="text-[10px] text-muted-foreground font-medium mt-0.5">
              Admin Console
            </p>
          </div>
        </Link>

        <ThemeToggle className="rounded-lg border border-border bg-card hover:bg-muted text-foreground h-9 w-9 shadow-2xs" />
      </div>

      {/* Centered Login Card */}
      <div className="flex-1 flex items-center justify-center py-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
        <div className="w-full max-w-md mx-auto">
          <LoginForm
            portalType="ADMIN"
            title="Welcome back"
            subtitle="Enter your credentials to continue."
            showRegisterLink={false}
          />
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="text-center text-xs text-muted-foreground">
        Adele Empowerment Foundation &bull; Administration Console
      </div>
    </div>
  );
}
