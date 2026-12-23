"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Clock,
  Building,
  Fingerprint,
  ShieldCheck,
  MapPin,
  Megaphone,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Award,
  FileText,
  Calendar,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Progress } from "@/components/ui/progress";
import { AnnouncementModal } from "@/components/portal/AnnouncementModal";
import { useAuthStore } from "@/stores/auth.store";
import { formatDate, toSubdomainHref } from "@/lib/utils";
import { isProfileComplete } from "@/lib/profile.utils";
import {
  useMyTrainingJourneyQuery,
  useMyApplicationsQuery,
  useMyCertificatesQuery,
  useAnnouncementsQuery,
  useCurrentUserQuery,
} from "@/hooks";

export function BeneficiaryDashboardView() {
  const { user } = useAuthStore();

  const { data: applications } = useMyApplicationsQuery();
  const { data: trainingData } = useMyTrainingJourneyQuery();
  const { data: certificates } = useMyCertificatesQuery();
  const { data: rawAnnouncements } = useAnnouncementsQuery();
  const { data: currentUser } = useCurrentUserQuery();

  const profile = (currentUser as any)?.beneficiaryProfile ?? null;
  const profileCompletion = isProfileComplete(profile);

  const announcements = Array.isArray(rawAnnouncements) ? rawAnnouncements : [];
  const appList = Array.isArray(applications) ? applications : [];
  const certList = Array.isArray(certificates) ? certificates : [];

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const isPortalSubdomain =
    mounted &&
    typeof window !== "undefined" &&
    window.location.hostname.toLowerCase().startsWith("portal.");

  const toPortalHref = (href: string) =>
    toSubdomainHref(href, "/portal", isPortalSubdomain);

  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState<
    string | null
  >(null);

  const handleOpenAnnouncement = (id?: string) => {
    setSelectedAnnouncementId(id ?? null);
    setIsAnnouncementModalOpen(true);
  };

  const activeEnrollment = trainingData?.active;
  const historyList = trainingData?.history || [];
  const isEnrolledActive = activeEnrollment?.status === "Active";
  const isSelectedPending =
    activeEnrollment?.status === "Selected" ||
    activeEnrollment?.status === "Awaiting Biometric" ||
    activeEnrollment?.status === "Awaiting Verification";
  const hasCompletedTraining =
    !isEnrolledActive && !isSelectedPending && (historyList.length > 0 || certList.length > 0);

  // Dynamic primary CTA based on user stage
  const primaryCta = !profileCompletion.isComplete
    ? { label: "Complete Profile", href: toPortalHref("/portal/profile") }
    : isEnrolledActive
      ? { label: "View Timetable", href: toPortalHref("/portal/timetable") }
      : hasCompletedTraining && certList.length > 0
        ? { label: "View Certificates", href: toPortalHref("/portal/certificates") }
        : { label: "Browse Programs", href: toPortalHref("/portal/programs") };

  const statusSubtitle = isEnrolledActive
    ? "You are an active trainee. Track your attendance and upcoming sessions below."
    : isSelectedPending
      ? "You have been selected. Complete your physical verification and biometric capture at your assigned centre."
      : hasCompletedTraining
        ? "Your training record and issued credentials are ready to view."
        : !profileCompletion.isComplete
          ? "Complete your profile first to unlock vocational program applications."
          : "Explore open empowerment cohorts and submit your training application.";

  const hasApplications = appList.length > 0;
  const onboardingSteps = [
    {
      title: "Complete Your Profile",
      description: profileCompletion.isComplete
        ? "Profile information is complete."
        : `Missing: ${profileCompletion.missingFields.slice(0, 2).join(", ")}${profileCompletion.missingFields.length > 2 ? ` +${profileCompletion.missingFields.length - 2} more` : ""}`,
      done: profileCompletion.isComplete,
      href: toPortalHref("/portal/profile"),
      cta: "Update Profile",
    },
    {
      title: "Apply to a Program",
      description: hasApplications
        ? `${appList.length} application${appList.length === 1 ? "" : "s"} submitted.`
        : "Choose a skill area and cohort that fits your goals.",
      done: hasApplications,
      href: toPortalHref("/portal/programs"),
      cta: "Browse Programs",
    },
    {
      title: "Verification & Enrollment",
      description: isSelectedPending
        ? "Visit your assigned centre for biometric registration."
        : "Receive selection notice and complete biometric capture.",
      done: isEnrolledActive || hasCompletedTraining,
      href: toPortalHref("/portal/applications"),
      cta: "Track Status",
    },
  ];

  return (
    <>
      <div className="space-y-6">
        {/* Clean Greeting Header */}
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20">
                <Sparkles className="h-3 w-3" />
                Trainee &amp; Applicant Portal
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-heading">
                Welcome, {user?.firstName} {user?.lastName}
              </h1>
              <p className="text-sm text-muted-foreground max-w-2xl">
                {statusSubtitle}
              </p>
            </div>
            <Link href={primaryCta.href} className="shrink-0">
              <Button className="font-semibold w-full sm:w-auto">
                {primaryCta.label}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Profile Completion Alert (when incomplete) */}
        {!profileCompletion.isComplete && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900">
                <AlertTriangle className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                  Complete your profile to unlock program applications
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  Missing: {profileCompletion.missingFields.slice(0, 2).join(", ")}
                  {profileCompletion.missingFields.length > 2 &&
                    ` + ${profileCompletion.missingFields.length - 2} more`}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <Progress
                    value={profileCompletion.completionPercent}
                    className="h-1.5 w-28 bg-amber-200 dark:bg-amber-900"
                  />
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    {profileCompletion.completionPercent}% complete
                  </span>
                </div>
              </div>
            </div>
            <Link href={toPortalHref("/portal/profile")} className="shrink-0">
              <Button
                size="sm"
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold gap-1.5 w-full sm:w-auto"
              >
                Complete Profile
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        )}

        {/* Onboarding Checklist (for new / unenrolled users) */}
        {!isEnrolledActive && !hasCompletedTraining && (
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                Getting Started
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {onboardingSteps.map((step, idx) => (
                <div
                  key={step.title}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                    step.done
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : "border-border bg-muted/30"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {step.done ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-4.5 w-4.5 text-muted-foreground shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-foreground">
                        {idx + 1}. {step.title}
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                  {!step.done && (
                    <Link href={step.href} className="w-fit">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                      >
                        {step.cta}
                        <ChevronRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* State 1: Active Trainee */}
        {isEnrolledActive && activeEnrollment && (
          <>
            {/* At-a-Glance KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="border-border">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Attendance Rate
                    </p>
                    <p className="text-2xl font-bold text-primary mt-0.5">
                      {activeEnrollment.overallAttendanceRate ?? 0}%
                    </p>
                  </div>
                  <ShieldCheck className="h-5 w-5 text-primary/70" />
                </CardContent>
              </Card>
              <Card className="border-border">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Training Centre
                    </p>
                    <p className="text-sm font-bold text-foreground mt-1 truncate max-w-[180px]">
                      {activeEnrollment.centreId?.name || "Assigned Centre"}
                    </p>
                  </div>
                  <Building className="h-5 w-5 text-primary/70" />
                </CardContent>
              </Card>
              <Card className="border-border">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Schedule</p>
                    <p className="text-sm font-bold text-foreground mt-1">
                      {activeEnrollment.cohortId?.schedule || "See Timetable"}
                    </p>
                  </div>
                  <Calendar className="h-5 w-5 text-primary/70" />
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 border-primary/20 shadow-sm">
                <CardHeader className="pb-3 border-b border-border/60">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-primary animate-ping" />
                      <CardTitle className="text-base text-primary">
                        Ongoing Primary Training Cohort
                      </CardTitle>
                    </div>
                    <StatusBadge status={activeEnrollment.status} />
                  </div>
                </CardHeader>
                <CardContent className="pt-5 space-y-5">
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {activeEnrollment.skillAreaId?.name || "Technical Training"}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Program: {activeEnrollment.programId?.title} &bull;
                      Cohort: {activeEnrollment.cohortId?.name}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-muted/40 border border-border">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Building className="h-3.5 w-3.5 text-primary" />{" "}
                        Training Centre
                      </span>
                      <p className="font-semibold text-foreground mt-1 truncate">
                        {activeEnrollment.centreId?.name}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/40 border border-border">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Fingerprint className="h-3.5 w-3.5 text-primary" />{" "}
                        Biometric Identity
                      </span>
                      <p className="font-semibold text-primary mt-1">
                        Verified &amp; Active
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/40 border border-border">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-primary" /> Daily
                        Schedule
                      </span>
                      <p className="font-semibold text-foreground mt-1">
                        {activeEnrollment.cohortId?.schedule || "See Timetable"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-foreground">
                        Overall Attendance Progress
                      </span>
                      <span className="text-primary font-bold">
                        {activeEnrollment.overallAttendanceRate ?? "—"}%
                      </span>
                    </div>
                    <Progress
                      value={activeEnrollment.overallAttendanceRate ?? 0}
                    />
                    <p className="text-[11px] text-muted-foreground">
                      * Minimum 80% attendance required for certificate
                      issuance.
                    </p>
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/30 border-t border-border/60 flex flex-wrap gap-2 justify-between">
                  <Link href={toPortalHref("/portal/training")}>
                    <Button variant="outline" size="sm">
                      View Full Attendance History
                    </Button>
                  </Link>
                  <Link href={toPortalHref("/portal/timetable")}>
                    <Button size="sm">View Weekly Timetable</Button>
                  </Link>
                </CardFooter>
              </Card>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">
                      Centre Physical Access
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-foreground">
                          {activeEnrollment.centreId?.name}
                        </p>
                        <p className="text-muted-foreground">
                          {activeEnrollment.centreId?.address}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-primary bg-primary/10 p-2.5 rounded-lg border border-primary/20">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>
                        Fingerprint Scanner assigned to you at reception
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {announcements.length > 0 && (
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm flex items-center gap-1.5">
                        <Megaphone className="h-4 w-4 text-primary" />
                        Announcements
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsAnnouncementModalOpen(true)}
                        className="text-xs text-primary h-7 px-2 hover:underline"
                      >
                        View All
                      </Button>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {announcements.slice(0, 2).map((ann: any) => (
                        <div
                          key={ann._id}
                          onClick={() => handleOpenAnnouncement(ann._id)}
                          className="text-xs space-y-1 p-2 rounded-lg hover:bg-muted/60 cursor-pointer transition-colors border border-transparent hover:border-border"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-bold text-foreground truncate">
                              {ann.title}
                            </p>
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          </div>
                          <p className="text-muted-foreground line-clamp-2">
                            {ann.content}
                          </p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </>
        )}

        {/* State 2: Selected Candidate */}
        {isSelectedPending && activeEnrollment && (
          <Card className="border-amber-300 bg-amber-50/30 dark:bg-amber-950/20 dark:border-amber-800">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                  <Fingerprint className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-amber-900 dark:text-amber-200">
                    Action Required: Physical Verification &amp; Biometric
                    Registration
                  </CardTitle>
                  <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                    You have been selected for{" "}
                    <strong>{activeEnrollment.skillAreaId?.name}</strong>!
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-foreground/80">
              <p>
                To confirm your enrollment into{" "}
                <strong>{activeEnrollment.cohortId?.name}</strong>, visit your
                assigned training centre:
              </p>
              <div className="rounded-xl border border-amber-200 bg-card p-4 dark:border-amber-900">
                <p className="font-bold text-foreground">
                  {activeEnrollment.centreId?.name}
                </p>
                <p className="text-muted-foreground mt-0.5">
                  {activeEnrollment.centreId?.address}
                </p>
                <div className="mt-3 pt-3 border-t border-border flex flex-wrap gap-4 font-semibold text-muted-foreground">
                  <span>• Required: Valid Government ID</span>
                  <span>• 2 Passport Photographs</span>
                  <span>• Educational WAEC/SSCE Certificate</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* State 3: Completed / Certificate Ready */}
        {hasCompletedTraining && (
          <Card className="border-emerald-500/30 bg-emerald-500/5">
            <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Training Completed &bull;{" "}
                    {certList.length > 0
                      ? `${certList.length} Certificate${certList.length === 1 ? "" : "s"} Issued`
                      : "View Training History"}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Access your official completion records and download your
                    verified PDF certificates.
                  </p>
                </div>
              </div>
              <Link href={toPortalHref("/portal/certificates")} className="shrink-0">
                <Button size="sm" className="w-full sm:w-auto">
                  <Award className="h-4 w-4 mr-1.5" />
                  View Certificates
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Announcements (shown only when there are active notices) */}
        {!isEnrolledActive && announcements.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <Megaphone className="h-4 w-4 text-primary" />
                Foundation Announcements &amp; Notices
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsAnnouncementModalOpen(true)}
                className="text-xs text-primary h-7 px-2 hover:underline"
              >
                View All Notices
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {announcements.slice(0, 4).map((ann: any) => (
                  <div
                    key={ann._id}
                    onClick={() => handleOpenAnnouncement(ann._id)}
                    className="text-xs space-y-1 p-3 rounded-xl bg-muted/40 hover:bg-muted cursor-pointer transition-colors border border-border"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-bold text-foreground truncate">
                        {ann.title}
                      </p>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    </div>
                    <p className="text-muted-foreground line-clamp-2 mt-1">
                      {ann.content}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Applications Summary */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">
              My Applications
            </h2>
            {appList.length > 0 && (
              <Link
                href={toPortalHref("/portal/applications")}
                className="text-xs font-semibold text-primary hover:underline"
              >
                View All ({appList.length})
              </Link>
            )}
          </div>

          {appList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {appList.map((app) => (
                <Card key={app._id} className="hover:shadow-sm transition-all">
                  <CardContent className="p-5 flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">
                        {app.applicationNumber}
                      </span>
                      <h3 className="font-bold text-sm text-foreground truncate">
                        {app.preferredSkillAreaId?.name}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">
                        {app.programId?.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Submitted: {formatDate(app.submittedAt)}
                      </p>
                    </div>
                    <StatusBadge status={app.status} size="sm" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-dashed border-border">
              <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      No applications submitted yet
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Explore available vocational skill areas and apply to an
                      open cohort.
                    </p>
                  </div>
                </div>
                <Link href={toPortalHref("/portal/programs")} className="shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    Browse Open Cohorts
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Announcement Modal */}
      <AnnouncementModal
        isOpen={isAnnouncementModalOpen}
        onClose={() => {
          setIsAnnouncementModalOpen(false);
          setSelectedAnnouncementId(null);
        }}
        announcements={announcements}
        selectedAnnouncementId={selectedAnnouncementId}
      />
    </>
  );
}
