"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Sparkles,
  FileText,
  Clock,
  Award,
  User,
  ShieldAlert,
  GraduationCap,
} from "lucide-react";
import { Button } from "../ui/button";
import { SidebarTrigger } from "../ui/sidebar";
import { ThemeToggle } from "../ui/theme-toggle";
import { NotificationDropdown } from "../common/NotificationDropdown";
import { useAuthStore } from "@/stores/auth.store";

export function PortalHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuthStore();

  const normalizedPath =
    pathname === "/"
      ? "/portal"
      : pathname.startsWith("/portal")
        ? pathname
        : `/portal${pathname}`;

  const handleOpenAdmin = () => {
    if (typeof window !== "undefined") {
      const { protocol, host } = window.location;
      if (host.toLowerCase().startsWith("portal.")) {
        const adminHost = host.replace(/^portal\./i, "admin.");
        window.location.href = `${protocol}//${adminHost}`;
        return;
      }
    }
    router.push("/admin");
  };

  // Dynamic breadcrumb label and icon based on current path
  const getPageInfo = () => {
    if (normalizedPath.startsWith("/portal/programs/")) {
      return { title: "Program Details", icon: Sparkles };
    }
    switch (normalizedPath) {
      case "/portal":
        return { title: "Dashboard", icon: Compass };
      case "/portal/programs":
        return { title: "Browse Programs", icon: Sparkles };
      case "/portal/applications":
        return { title: "My Applications", icon: FileText };
      case "/portal/training":
        return { title: "Live Training & Attendance", icon: GraduationCap };
      case "/portal/timetable":
        return { title: "Schedule & Timetable", icon: Clock };
      case "/portal/certificates":
        return { title: "My Certificates & Badges", icon: Award };
      case "/portal/profile":
        return { title: "My Profile", icon: User };
      default:
        return { title: "Beneficiary Portal", icon: Compass };
    }
  };

  const pageInfo = getPageInfo();
  const PageIcon = pageInfo.icon;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 sm:px-6 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
      {/* Left: Mobile Sidebar Trigger + Page Title Breadcrumb */}
      <div className="flex items-center gap-3">
        <SidebarTrigger className="md:hidden h-9 w-9 text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900 rounded-lg cursor-pointer" />

        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary dark:bg-primary/15 dark:text-primary">
            <PageIcon className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight font-heading">
              {pageInfo.title}
            </h1>
          </div>
        </div>
      </div>

      {/* Right: Staff Switch, Notifications, Theme Toggle */}
      <div className="flex items-center gap-2 sm:gap-3">
        {user?.isStaff && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenAdmin}
            className="gap-1.5 text-xs font-semibold text-primary border-primary/20 bg-primary/10 hover:bg-primary/15 dark:bg-primary/15 dark:text-primary hidden sm:flex"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-primary" />
            Staff Operations
          </Button>
        )}

        {/* Notifications & Announcements Dropdown */}
        <NotificationDropdown />

        {/* Theme Toggle */}
        <ThemeToggle />
      </div>
    </header>
  );
}
