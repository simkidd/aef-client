"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import {
  Award,
  Download,
  ExternalLink,
  Loader2,
  LogOut,
  ShieldCheck,
  Calendar,
  BookOpen,
  Hash,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  CERT_PORTAL_TOKEN_KEY,
  CERT_PORTAL_USER_KEY,
  PastTraineeRecord,
  pastTraineePortalApi,
} from "@/lib/api/pastTrainee.api";
import { formatDate } from "@/lib/utils";

export function CertificatePortalView() {
  const router = useRouter();
  const [trainee, setTrainee] = useState<PastTraineeRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  const getLoginPath = () =>
    typeof window !== "undefined" &&
    window.location.hostname.toLowerCase().startsWith("certificates.")
      ? "/login"
      : "/certificate-portal/login";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await pastTraineePortalApi.getMe();
        if (!cancelled) {
          setTrainee(me);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem(CERT_PORTAL_TOKEN_KEY);
          localStorage.removeItem(CERT_PORTAL_USER_KEY);
          Cookies.remove(CERT_PORTAL_TOKEN_KEY);
          router.replace(getLoginPath());
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem(CERT_PORTAL_TOKEN_KEY);
    localStorage.removeItem(CERT_PORTAL_USER_KEY);
    Cookies.remove(CERT_PORTAL_TOKEN_KEY);
    router.replace(getLoginPath());
  };

  const handleDownloadPdf = async () => {
    if (!trainee) return;
    setIsDownloading(true);
    try {
      const blob = await pastTraineePortalApi.downloadMyPdf();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeName = trainee.fullName.replace(/[^a-zA-Z0-9_-]+/g, "_");
      a.download = `AEF-Certificate-${safeName}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.add({
        title: "Download started",
        description: "Your certificate PDF is downloading.",
        type: "success",
      });
    } catch {
      toast.add({
        title: "Download failed",
        description: "Failed to download certificate PDF. Please try again.",
        type: "error",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
        <p className="text-sm text-muted-foreground">
          Loading your certificate...
        </p>
      </div>
    );
  }

  if (!trainee) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size={38} href="/certificate-portal" />
            <div>
              <h1 className="text-sm sm:text-base font-bold leading-tight">
                Certificate Portal
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Adele Empowerment Foundation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold leading-none">
                {trainee.fullName}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {trainee.email}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <Card className="w-full max-w-2xl overflow-hidden border-border shadow-sm py-0">
          {/* Header */}
          <div className="p-6 sm:p-8 border-b border-border bg-linear-to-br from-emerald-950 via-emerald-900 to-slate-900 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <Badge className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30 hover:bg-emerald-500/20">
                <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                Verified Certificate
              </Badge>
              <span className="text-xs font-mono text-emerald-200/80">
                {trainee.certificateNumber}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {trainee.fullName}
            </h2>
            <p className="text-sm text-emerald-100/85 mt-1">
              {trainee.skillAreaName} &bull; {trainee.programTitle}
            </p>
          </div>

          {/* Details */}
          <CardContent className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-5 bg-card">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shrink-0">
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Skill Area</p>
                <p className="text-sm font-semibold truncate">
                  {trainee.skillAreaName}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shrink-0">
                <Hash className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  Certificate Number
                </p>
                <p className="text-sm font-semibold font-mono truncate">
                  {trainee.certificateNumber}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shrink-0">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Issue Date</p>
                <p className="text-sm font-semibold">
                  {formatDate(trainee.issueDate)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shrink-0">
                <Award className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Grade / Status</p>
                <p className="text-sm font-semibold">
                  {trainee.grade || "Pass"} &bull; Issued
                </p>
              </div>
            </div>
          </CardContent>

          {/* Actions */}
          <CardFooter className="px-6 sm:px-8 py-6 border-t border-border bg-muted/30 flex flex-col gap-3">
            <Button
              size="lg"
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="w-full h-12 text-base font-semibold gap-2.5 bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm cursor-pointer"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Generating PDF...
                </>
              ) : (
                <>
                  <Download className="h-5 w-5" />
                  Download Certificate (PDF)
                </>
              )}
            </Button>

            <Button
              variant="outline"
              onClick={() =>
                window.open(
                  `/verify/${trainee.verificationCode}`,
                  "_blank",
                  "noopener,noreferrer",
                )
              }
              className="w-full gap-2 cursor-pointer"
            >
              <ExternalLink className="h-4 w-4" />
              Public Verification
            </Button>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
