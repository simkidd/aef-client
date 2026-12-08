"use client";

import React from "react";
import Link from "next/link";
import {
  Award,
  Briefcase,
  UserCheck,
  FileCheck,
  ArrowRight,
  Clock,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  useOverviewReportQuery,
  useTodayAttendanceSummaryQuery,
  useCohortsQuery,
  useApplicationsQuery,
} from "@/hooks";
import { useAuthStore } from "@/stores/auth.store";

export function AdminDashboardView() {
  const { user } = useAuthStore();
  const { data: overviewData } = useOverviewReportQuery();
  const { data: todayData } = useTodayAttendanceSummaryQuery();
  const { data: cohortsData } = useCohortsQuery();
  const { data: applicationsData } = useApplicationsQuery({
    status: "Submitted",
    limit: 5,
  });

  const kpis = overviewData || {};
  const todaySessions = todayData?.data || [];
  const applicationsList = applicationsData?.docs || [];
  const cohorts = cohortsData || [];
  const pendingAppsTotal =
    applicationsData?.pagination?.total ?? applicationsList.length;

  const taskCards = [
    {
      title: "Trainees & Applications",
      description: "Review applications and manage enrolled trainees",
      href: "/admin/beneficiaries",
      icon: FileCheck,
      stat:
        pendingAppsTotal > 0
          ? `${pendingAppsTotal} pending`
          : `${kpis.activeTrainees ?? 0} active`,
    },
    {
      title: "Certificates & Email",
      description: "Issue certificates or upload Excel to email trainees",
      href: "/admin/training/certificates",
      icon: Award,
      stat: "Issue & Email",
    },
    {
      title: "Attendance",
      description: "Check today's classes and attendance records",
      href: "/admin/training/attendance",
      icon: UserCheck,
      stat:
        kpis.todayAttendanceRate !== undefined
          ? `${kpis.todayAttendanceRate}% today`
          : `${todaySessions.length} today`,
    },
    {
      title: "Courses & Cohorts",
      description: "Manage training programs, skills, and batches",
      href: "/admin/programs",
      icon: Briefcase,
      stat: `${cohorts.length} cohorts`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Simple Welcome */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">
          Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Choose a task below to get started, or jump to any page with Ctrl+K.
        </p>
      </div>

      {/* 4 Primary Task Cards (Status + Action combined) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {taskCards.map((task) => {
          const Icon = task.icon;
          return (
            <Link key={task.href} href={task.href} className="group block">
              <Card className="h-full p-5 transition-colors hover:border-primary/40 hover:bg-primary/5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant="secondary" className="text-[11px] font-medium">
                    {task.stat}
                  </Badge>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">
                      {task.title}
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {task.description}
                  </p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Needs Attention Today */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Applications */}
        <Card>
          <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
            <CardTitle className="text-base">Applications to Review</CardTitle>
            <Link
              href="/admin/beneficiaries?tab=applications"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all ({pendingAppsTotal})
            </Link>
          </CardHeader>
          <CardContent className="p-4 space-y-2.5">
            {applicationsList.length > 0 ? (
              applicationsList.slice(0, 4).map((app) => (
                <div
                  key={app._id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">
                      {app.beneficiaryId?.firstName} {app.beneficiaryId?.lastName}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {app.preferredSkillAreaId?.name || "General"}
                    </div>
                  </div>
                  <Link href="/admin/beneficiaries?tab=applications">
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      Review
                    </Button>
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-center py-6 text-xs text-muted-foreground">
                You&apos;re all caught up — no pending applications.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Today's Classes */}
        <Card>
          <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
            <CardTitle className="text-base">Today&apos;s Classes</CardTitle>
            <Link
              href="/admin/training/attendance"
              className="text-xs font-medium text-primary hover:underline"
            >
              Attendance sheet
            </Link>
          </CardHeader>
          <CardContent className="p-4 space-y-2.5">
            {todaySessions.length > 0 ? (
              todaySessions.slice(0, 4).map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">
                      {item.session?.skillAreaId?.name || "Training Session"}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span className="truncate">
                        {item.session?.centreId?.name || "Centre"}
                      </span>
                      {item.session?.startTime && (
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <Clock className="h-3 w-3" />
                          {item.session.startTime}–{item.session.endTime}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge variant="secondary" className="shrink-0 font-semibold">
                    {item.metrics?.attendanceRate ?? 0}%
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-center py-6 text-xs text-muted-foreground">
                No classes scheduled for today.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
