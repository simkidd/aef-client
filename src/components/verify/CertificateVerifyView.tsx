"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  XCircle,
  ShieldCheck,
  AlertTriangle,
  Copy,
  Check,
  Printer,
  Calendar,
  MapPin,
  Award,
  Hash,
  UserCheck,
  Clock,
} from "lucide-react";
import { api } from "@/lib/client";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { toast } from "@/components/ui/toast";

interface CertificateVerifyViewProps {
  code: string;
}

export default function CertificateVerifyView({
  code,
}: CertificateVerifyViewProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!code) return;
    const verifyCert = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/certificates/verify/${code}`);
        setData(res.data.data);
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
            "Invalid or unverified certificate code.",
        );
      } finally {
        setLoading(false);
      }
    };
    verifyCert();
  }, [code]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.add({
        title: "Verification link copied",
        description: "Anyone with this link can verify this certificate.",
        type: "success",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.add({
        title: "Copy failed",
        description: "Could not copy verification link.",
        type: "error",
      });
    }
  };

  const fullName =
    `${data?.beneficiaryId?.firstName || ""} ${data?.beneficiaryId?.lastName || ""}`.trim();
  const initials =
    `${data?.beneficiaryId?.firstName?.[0] || ""}${data?.beneficiaryId?.lastName?.[0] || ""}`.toUpperCase();
  const isIssued = data?.status === "Issued";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-8 flex flex-col items-center justify-center print:bg-white print:p-0">
      <div className="max-w-2xl w-full space-y-5">
        {/* Minimal Brand Header */}
        <div className="flex items-center justify-between print:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 group"
            title="Adele Empowerment Foundation"
          >
            <div className="h-9 w-9 rounded-lg bg-white border border-border p-1 flex items-center justify-center shadow-2xs">
              <Image
                src="/logos/adele-logo.png"
                alt="Adele Foundation"
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-bold tracking-tight text-foreground leading-none">
                ADELE EMPOWERMENT FOUNDATION
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Official Credential Verification
              </p>
            </div>
          </Link>

          {!loading && !error && data && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyLink}
                className="h-8 text-xs"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5 mr-1.5" />
                )}
                {copied ? "Copied" : "Copy Link"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="h-8 text-xs"
              >
                <Printer className="h-3.5 w-3.5 mr-1.5" />
                Print
              </Button>
            </div>
          )}
        </div>

        {loading ? (
          <Card className="p-12 text-center border-border shadow-xs">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Verifying Certificate Authenticity...
              </p>
            </div>
          </Card>
        ) : error ? (
          <ScrollReveal distance={16} duration={400}>
            <Card className="border-rose-200 dark:border-rose-900/50 shadow-sm">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400">
                  <XCircle className="h-8 w-8" />
                </div>
                <CardTitle className="text-xl text-rose-800 dark:text-rose-300 mt-3">
                  Certificate Not Verified
                </CardTitle>
                <CardDescription>{error}</CardDescription>
              </CardHeader>
              <CardFooter className="justify-center gap-2 pb-6">
                <Link href="/verify">
                  <Button variant="default" size="sm">
                    Verify Another Code
                  </Button>
                </Link>
                <Button
                  onClick={() => window.location.reload()}
                  variant="outline"
                  size="sm"
                >
                  Try Again
                </Button>
              </CardFooter>
            </Card>
          </ScrollReveal>
        ) : (
          <ScrollReveal distance={20} duration={450}>
            <Card className="border-border shadow-lg overflow-hidden bg-card print:shadow-none py-0 gap-0">
              {/* Top Trust Accent Bar */}
              <div
                className={`h-1.5 w-full ${
                  isIssued ? "bg-emerald-600" : "bg-rose-600"
                }`}
              />

              {/* Verification Status Strip */}
              <div
                className={`px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3 ${
                  isIssued
                    ? "bg-emerald-50/70 border-emerald-200/70 dark:bg-emerald-950/30 dark:border-emerald-900/50"
                    : "bg-rose-50/70 border-rose-200/70 dark:bg-rose-950/30 dark:border-rose-900/50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {isIssued ? (
                    <ShieldCheck className="h-5 w-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-rose-700 dark:text-rose-400 shrink-0" />
                  )}
                  <div>
                    <p
                      className={`text-xs font-bold uppercase tracking-wider ${
                        isIssued
                          ? "text-emerald-800 dark:text-emerald-300"
                          : "text-rose-800 dark:text-rose-300"
                      }`}
                    >
                      {isIssued
                        ? "Official Verified Credential"
                        : `Certificate ${data.status}`}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Issued by {data.issuingOrganization}
                    </p>
                  </div>
                </div>

                <Badge
                  variant="outline"
                  className={
                    isIssued
                      ? "bg-emerald-100/80 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800"
                      : "bg-rose-100/80 text-rose-800 border-rose-300 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-800"
                  }
                >
                  Status: {data.status}
                </Badge>
              </div>

              <CardContent className="p-6 sm:p-8 space-y-6">
                {/* Skill Area & Program */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Awarded Qualification
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading mt-1">
                    {data.skillAreaId?.name}
                  </h1>
                  {data.programId?.title && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {data.programId.title}
                    </p>
                  )}
                </div>

                {/* Recipient Card */}
                <div className="rounded-xl border border-border bg-muted/40 p-4 sm:p-5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Issued To
                    </p>
                    <h2 className="text-lg sm:text-xl font-bold text-foreground truncate mt-0.5">
                      {fullName || "Graduate"}
                    </h2>
                    {data.beneficiaryId?.beneficiaryCode && (
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">
                        {data.beneficiaryId.beneficiaryCode}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    {data.beneficiaryId?.profilePhotoUrl ? (
                      <Image
                        src={data.beneficiaryId.profilePhotoUrl}
                        alt={`${fullName || "Graduate"} passport`}
                        width={80}
                        height={96}
                        unoptimized
                        className="h-24 w-20 rounded-lg object-cover border-2 border-white shadow-sm dark:border-slate-700"
                      />
                    ) : (
                      <div className="h-24 w-20 rounded-lg bg-emerald-700/10 border border-emerald-700/20 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold text-xl">
                        {initials || "AEF"}
                      </div>
                    )}
                  </div>
                </div>

                {/* Credential Ledger */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-lg border border-border bg-background flex items-start gap-2.5">
                    <Hash className="h-4 w-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-muted-foreground">
                        Certificate Number
                      </span>
                      <p className="font-mono font-bold text-foreground mt-0.5">
                        {data.certificateNumber}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg border border-border bg-background flex items-start gap-2.5">
                    <Calendar className="h-4 w-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-muted-foreground">Issue Date</span>
                      <p className="font-semibold text-foreground mt-0.5">
                        {formatDate(data.issueDate)}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg border border-border bg-background flex items-start gap-2.5">
                    <Award className="h-4 w-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-muted-foreground">
                        Assessment Grade
                      </span>
                      <p className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {data.grade || "Pass"}
                      </p>
                    </div>
                  </div>

                  {data.trainingDuration ? (
                    <div className="p-3.5 rounded-lg border border-border bg-background flex items-start gap-2.5">
                      <Clock className="h-4 w-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-muted-foreground">
                          Training Duration
                        </span>
                        <p className="font-semibold text-foreground mt-0.5">
                          {data.trainingDuration}
                        </p>
                      </div>
                    </div>
                  ) : data.overallAttendanceRate != null ? (
                    <div className="p-3.5 rounded-lg border border-border bg-background flex items-start gap-2.5">
                      <Clock className="h-4 w-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-muted-foreground">
                          Attendance Rate
                        </span>
                        <p className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                          {data.overallAttendanceRate}%
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {data.centreId?.name && (
                    <div className="p-3.5 rounded-lg border border-border bg-background flex items-start gap-2.5">
                      <MapPin className="h-4 w-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-muted-foreground">
                          Training Centre
                        </span>
                        <p className="font-semibold text-foreground mt-0.5">
                          {data.centreId.name}
                        </p>
                      </div>
                    </div>
                  )}

                  {data.authorizedSignatory?.name && (
                    <div className="p-3.5 rounded-lg border border-border bg-background flex items-start gap-2.5">
                      <UserCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-muted-foreground">Signatory</span>
                        <p className="font-semibold text-foreground mt-0.5">
                          {data.authorizedSignatory.name}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Verification Hash */}
                <div className="border-t border-border pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    Verified on the Adele Empowerment Foundation Registry
                  </span>
                  <span className="font-mono text-[11px]">
                    ID: {data.verificationCode?.substring(0, 12)}...
                  </span>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        )}
      </div>
    </div>
  );
}
