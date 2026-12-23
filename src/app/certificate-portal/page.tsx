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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CERT_PORTAL_TOKEN_KEY,
  CERT_PORTAL_USER_KEY,
  PastTraineeRecord,
  pastTraineePortalApi,
} from "@/lib/api/pastTrainee.api";
import { formatDate } from "@/lib/utils";

export default function CertificatePortalPage() {
  const router = useRouter();
  const [trainee, setTrainee] = useState<PastTraineeRecord | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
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
        const [me, html] = await Promise.all([
          pastTraineePortalApi.getMe(),
          pastTraineePortalApi.getMyHtml(),
        ]);
        if (!cancelled) {
          setTrainee(me);
          setPreviewHtml(html);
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size={42} href="/certificate-portal" />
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
              <p className="text-sm font-medium leading-none">
                {trainee.fullName}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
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
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Certificate Summary Banner */}
        <Card className="overflow-hidden border-emerald-500/20 shadow-md py-0">
          <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-slate-900 p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Badge className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30 hover:bg-emerald-500/20">
                  <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                  Verified Certificate
                </Badge>
                <span className="text-xs font-mono text-emerald-200/80">
                  {trainee.certificateNumber}
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                {trainee.fullName}
              </h2>
              <p className="text-sm text-emerald-100/90">
                {trainee.skillAreaName} &bull; {trainee.programTitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* <Button
                size="lg"
                onClick={handleDownloadPdf}
                disabled={isDownloading}
                className="bg-white text-emerald-900 hover:bg-emerald-50 font-semibold shadow"
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Download Certificate (PDF)
                  </>
                )}
              </Button> */}
              <Button
                variant="outline"
                size="lg"
                onClick={() =>
                  window.open(
                    `/verify/${trainee.verificationCode}`,
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
                className="border-white/30 text-white bg-white/10 hover:bg-white/20 hover:text-white"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Public Verification
              </Button>
            </div>
          </div>

          <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-card">
            <div className="flex items-start gap-3">
              <BookOpen className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Skill Area</p>
                <p className="text-sm font-semibold">{trainee.skillAreaName}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Hash className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">
                  Certificate Number
                </p>
                <p className="text-sm font-semibold font-mono">
                  {trainee.certificateNumber}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Issue Date</p>
                <p className="text-sm font-semibold">
                  {formatDate(trainee.issueDate)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Award className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Grade / Status</p>
                <p className="text-sm font-semibold">
                  {trainee.grade || "Pass"} &bull; Issued
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Certificate Preview */}
        {previewHtml && (
          <Card className="border-border overflow-hidden">
            <CardHeader className="py-3.5 px-6 border-b border-border flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold">
                Certificate Preview
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPdf}
                disabled={isDownloading}
              >
                <Download className="h-3.5 w-3.5 mr-1.5" />
                Download PDF
              </Button>
            </CardHeader>
            <CardContent className="p-0 bg-slate-200 dark:bg-slate-900">
              <div className="w-full overflow-x-auto flex justify-center p-4 sm:p-6">
                <iframe
                  title="Certificate Preview"
                  srcDoc={previewHtml}
                  className="w-[1050px] h-[745px] bg-white shadow-2xl rounded border-0 shrink-0"
                />
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
