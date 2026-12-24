"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { Eye, EyeOff, Loader2, Lock, Mail, ArrowRight } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldGroup, FieldSet } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import {
  CERT_PORTAL_TOKEN_KEY,
  CERT_PORTAL_USER_KEY,
  pastTraineePortalApi,
} from "@/lib/api/pastTrainee.api";

export default function CertificatePortalLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.add({
        title: "Missing credentials",
        description: "Please enter your email and password.",
        type: "error",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { token, trainee } = await pastTraineePortalApi.login(
        email.trim(),
        password,
      );
      localStorage.setItem(CERT_PORTAL_TOKEN_KEY, token);
      localStorage.setItem(CERT_PORTAL_USER_KEY, JSON.stringify(trainee));
      Cookies.set(CERT_PORTAL_TOKEN_KEY, token, {
        expires: 7,
        sameSite: "lax",
        path: "/",
      });
      toast.add({
        title: "Signed in successfully",
        description: `Welcome, ${trainee.fullName}`,
        type: "success",
      });
      if (window.location.hostname.toLowerCase().startsWith("certificates.")) {
        window.location.replace("/");
      } else {
        window.location.replace("/certificate-portal");
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        "Invalid email or password. Please check the credentials sent to your email.";
      toast.add({
        title: "Sign in failed",
        description: msg,
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-slate-50/70 dark:bg-slate-950 text-foreground p-6 sm:p-10">
      {/* Top Bar */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between">
        <Link
          href="/"
          title="Return to Foundation Home"
          className="inline-flex items-center gap-2.5"
        >
          <div className="p-2 rounded-2xl bg-white shadow-lg flex items-center justify-center">
            <Logo className="h-8 w-auto" />
          </div>
          <div className="text-left">
            <p className="text-xs font-bold tracking-tight text-foreground leading-none">
              ADELE EMPOWERMENT FOUNDATION
            </p>
            <p className="text-[10px] text-muted-foreground font-medium mt-0.5">
              Certificate Portal
            </p>
          </div>
        </Link>

        <ThemeToggle className="rounded-lg border border-border bg-card hover:bg-muted text-foreground h-9 w-9 shadow-2xs" />
      </div>

      {/* Centered Login Card */}
      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-md mx-auto bg-card text-card-foreground border border-border rounded-xl p-6 sm:p-8 shadow-sm space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="space-y-1.5 text-center border-b border-border/60 pb-4">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-heading">
              Sign in
            </h1>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Enter the email and password sent to you to access your
              certificate.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldSet>
              <FieldGroup>
                <Field>
                  <FieldLabel
                    htmlFor="email"
                    className="text-xs font-semibold text-foreground"
                  >
                    Email Address
                  </FieldLabel>
                  <div className="relative w-full mt-1">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="e.g. name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-9.5 h-10 bg-background/50 border-input rounded-lg text-xs sm:text-sm focus-visible:ring-2 focus-visible:ring-primary shadow-2xs"
                      autoComplete="email"
                      required
                    />
                  </div>
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="password"
                    className="text-xs font-semibold text-foreground"
                  >
                    Password
                  </FieldLabel>
                  <div className="relative w-full mt-1">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-9.5 pr-10 h-10 bg-background/50 border-input rounded-lg text-xs sm:text-sm focus-visible:ring-2 focus-visible:ring-primary shadow-2xs"
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </Field>
              </FieldGroup>
            </FieldSet>

            <Button
              type="submit"
              className="w-full h-10 rounded-lg font-semibold text-sm shadow-xs"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </form>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="text-center text-xs text-muted-foreground">
        Adele Empowerment Foundation &bull; Official Certificate Access
      </div>
    </div>
  );
}
