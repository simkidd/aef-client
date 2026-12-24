"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Cookies from "js-cookie";
import {
  Award,
  Camera,
  Download,
  ExternalLink,
  Loader2,
  LogOut,
  ShieldCheck,
  Calendar,
  BookOpen,
  Hash,
  Upload,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  CERT_PORTAL_TOKEN_KEY,
  CERT_PORTAL_USER_KEY,
} from "@/lib/api/pastTrainee.api";
import {
  usePastTraineeMeQuery,
  useUploadPastTraineePassportMutation,
  useDownloadPastTraineePdfMutation,
} from "@/hooks";
import { formatDate } from "@/lib/utils";

export function CertificatePortalView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: trainee, isLoading, isError } = usePastTraineeMeQuery();
  const uploadPassportMutation = useUploadPastTraineePassportMutation();
  const downloadPdfMutation = useDownloadPastTraineePdfMutation();

  const isDownloading = downloadPdfMutation.isPending;
  const isUploadingPassport = uploadPassportMutation.isPending;

  const getLoginPath = () =>
    typeof window !== "undefined" &&
    window.location.hostname.toLowerCase().startsWith("certificates.")
      ? "/login"
      : "/certificate-portal/login";

  useEffect(() => {
    if (isError) {
      localStorage.removeItem(CERT_PORTAL_TOKEN_KEY);
      localStorage.removeItem(CERT_PORTAL_USER_KEY);
      Cookies.remove(CERT_PORTAL_TOKEN_KEY);
      router.replace(getLoginPath());
    }
  }, [isError, router]);

  const handleLogout = () => {
    localStorage.removeItem(CERT_PORTAL_TOKEN_KEY);
    localStorage.removeItem(CERT_PORTAL_USER_KEY);
    Cookies.remove(CERT_PORTAL_TOKEN_KEY);
    queryClient.removeQueries({ queryKey: ["past-trainee"] });
    router.replace(getLoginPath());
  };

  const handleDownloadPdf = async () => {
    if (!trainee) return;
    try {
      const blob = await downloadPdfMutation.mutateAsync();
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
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.add({
        title: "Invalid file",
        description: "Please select an image file (JPG, PNG, or WebP).",
        type: "error",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.add({
        title: "File too large",
        description: "Passport photograph must be 5MB or smaller.",
        type: "error",
      });
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUploadPassport = async () => {
    if (!selectedFile) return;
    try {
      await uploadPassportMutation.mutateAsync(selectedFile);
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      toast.add({
        title: "Passport uploaded",
        description:
          "Your passport photograph has been saved. You can now download your certificate.",
        type: "success",
      });
    } catch (err: any) {
      toast.add({
        title: "Upload failed",
        description:
          err?.response?.data?.message ||
          "Failed to upload passport photograph. Please try again.",
        type: "error",
      });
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
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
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
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        {!trainee.passportUrl ? (
          <Card className="w-full max-w-lg overflow-hidden border-border shadow-sm py-0">
            <div className="p-6 sm:p-8 border-b border-border bg-linear-to-br from-emerald-950 via-emerald-900 to-slate-900 text-white">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Upload Your Passport Photograph
              </h2>
              <p className="text-sm text-emerald-100/85 mt-1">
                Welcome, {trainee.fullName}. Please upload a clear passport
                photograph before continuing to your certificate.
              </p>
            </div>

            <CardContent className="p-6 sm:p-8 space-y-5 bg-card">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-xl border-2 border-dashed border-border hover:border-emerald-600/60 bg-muted/30 hover:bg-muted/50 transition-colors p-6 flex flex-col items-center justify-center text-center gap-3 cursor-pointer"
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Passport preview"
                    className="h-32 w-32 rounded-xl object-cover border border-border shadow-xs"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                    <Camera className="h-7 w-7" />
                  </div>
                )}

                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {selectedFile
                      ? selectedFile.name
                      : "Click to select passport photograph"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    JPG, PNG, or WebP &bull; Maximum 5MB
                  </p>
                </div>
              </button>
            </CardContent>

            <CardFooter className="px-6 sm:px-8 py-5 border-t border-border bg-muted/30">
              <Button
                size="lg"
                onClick={handleUploadPassport}
                disabled={!selectedFile || isUploadingPassport}
                className="w-full h-12 text-base font-semibold gap-2 bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm cursor-pointer"
              >
                {isUploadingPassport ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Uploading Passport...
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5" />
                    Upload Passport &amp; Continue
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        ) : (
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
                  <p className="text-xs text-muted-foreground">
                    Grade / Status
                  </p>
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
            </CardFooter>
          </Card>
        )}
      </main>
    </div>
  );
}
