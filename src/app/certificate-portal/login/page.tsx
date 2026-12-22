"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Mail, ArrowRight } from "lucide-react";
import { toast } from "@/components/ui/toast";
import Logo from "@/components/shared/Logo";
import AuthCarousel from "@/components/auth/AuthCarousel";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldGroup, FieldSet } from "@/components/ui/field";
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

  useEffect(() => {
    if (typeof window !== "undefined") {
      const existing = localStorage.getItem(CERT_PORTAL_TOKEN_KEY);
      if (existing) {
        router.replace("/certificate-portal");
      }
    }
  }, [router]);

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
        password
      );
      localStorage.setItem(CERT_PORTAL_TOKEN_KEY, token);
      localStorage.setItem(CERT_PORTAL_USER_KEY, JSON.stringify(trainee));
      toast.add({
        title: "Signed in successfully",
        description: `Welcome, ${trainee.fullName}`,
        type: "success",
      });
      router.push("/certificate-portal");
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
    <div className="h-screen w-full flex flex-col lg:flex-row bg-slate-50/70 dark:bg-slate-950 text-foreground selection:bg-primary/20 selection:text-primary overflow-x-hidden overflow-y-auto lg:overflow-hidden">
      {/* Left Editorial Mission & Community Showcase Carousel (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-6/12 h-full relative bg-slate-950 text-white overflow-hidden border-r border-border shrink-0">
        <AuthCarousel />
      </div>

      {/* Right Form Column */}
      <div className="flex-1 h-full flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-y-auto relative bg-slate-50/70 dark:bg-slate-950">
        {/* Top Control Bar: Mobile Branding + Theme Toggle */}
        <div className="w-full flex items-center justify-between lg:justify-end mb-4">
          <div className="lg:hidden flex items-center gap-2">
            <Link
              href="/"
              title="Return to Foundation Home"
              className="inline-flex items-center gap-2 group"
            >
              <Logo className="h-9 w-auto group-hover:scale-105 transition-transform" />
            </Link>
            <div className="text-left">
              <p className="text-xs font-bold tracking-tight text-foreground leading-none">
                ADELE FOUNDATION
              </p>
              <p className="text-[10px] text-muted-foreground font-medium mt-0.5">
                Certificate Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle className="rounded-lg border border-border bg-card hover:bg-muted text-foreground h-9 w-9 shadow-2xs" />
          </div>
        </div>

        {/* Form Viewport Stage */}
        <div className="flex-1 flex items-center justify-center my-auto w-full py-2">
          <div className="w-full max-w-md mx-auto bg-card text-card-foreground border border-border rounded-xl p-5 sm:p-6 shadow-xs space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="space-y-1 text-left border-b border-border/60 pb-3">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-heading">
                Certificate Portal
              </h1>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Sign in with the email and password sent to you to view and
                download your certificate.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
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
                    Sign In to View Certificate
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Subtle Bottom Footer */}
        <div className="text-center text-xs text-muted-foreground">
          Adele Empowerment Foundation &bull; Official Certificate Access
        </div>
      </div>
    </div>
  );
}
