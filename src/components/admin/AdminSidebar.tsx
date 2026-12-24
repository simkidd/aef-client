"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, MoreHorizontal, User, Lock } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  useSidebar,
} from "../ui/sidebar";
import { Skeleton } from "../ui/skeleton";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { ConfirmationModal } from "../common/ConfirmationModal";
import { useAuthStore } from "@/stores/auth.store";
import { useLogout } from "@/hooks/useLogout";

import {
  ADMIN_NAV_GROUPS,
  NavItem,
  NavGroup,
} from "@/config/admin-navigation.config";
import { cn, toSubdomainHref } from "@/lib/utils";

const NAV_GROUPS = ADMIN_NAV_GROUPS;
const ALL_HREFS = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href));

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isMobile, setOpenMobile } = useSidebar();
  const { user, hasPermission } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const {
    isOpen: isLogoutOpen,
    openLogoutModal,
    closeLogoutModal,
    isLoggingOut,
    handleLogout,
  } = useLogout();

  useEffect(() => {
    setMounted(true);
  }, []);

  const closeMobileSidebar = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const isAdminSubdomain =
    mounted &&
    typeof window !== "undefined" &&
    window.location.hostname.toLowerCase().startsWith("admin.");

  const toAdminHref = (href: string) =>
    toSubdomainHref(href, "/admin", isAdminSubdomain);

  const normalizedPath =
    pathname === "/"
      ? "/admin"
      : pathname.startsWith("/admin") || pathname.startsWith("/terminal")
        ? pathname
        : `/admin${pathname}`;

  const isItemActive = (href: string) => {
    if (normalizedPath === href) return true;
    if (href === "/admin") return false;

    // Map legacy subpaths to consolidated hub items
    if (
      href === "/admin/training/attendance" &&
      normalizedPath.startsWith("/admin/training/biometrics")
    ) {
      return true;
    }
    if (
      href === "/admin/beneficiaries" &&
      normalizedPath.startsWith("/admin/beneficiaries/")
    ) {
      return true;
    }
    if (
      href === "/admin/programs" &&
      normalizedPath.startsWith("/admin/programs/")
    ) {
      return true;
    }

    if (normalizedPath.startsWith(href + "/")) {
      const hasMoreSpecificMatch = ALL_HREFS.some(
        (otherHref) =>
          otherHref !== href &&
          otherHref.length > href.length &&
          (normalizedPath === otherHref ||
            normalizedPath.startsWith(otherHref + "/")),
      );
      return !hasMoreSpecificMatch;
    }
    return false;
  };

  return (
    <Sidebar
      variant="floating"
      collapsible="offcanvas"
      className="border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
    >
      {/* Brand Header */}
      <SidebarHeader className="p-4 border-b border-slate-100 dark:border-slate-900">
        <Link
          href={toAdminHref("/admin")}
          onClick={closeMobileSidebar}
          className="flex items-center gap-3 group"
        >
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm border border-slate-100 dark:border-slate-800">
            <Image
              src="/logos/adele-logo.png"
              alt="Adele Empowerment Foundation"
              width={36}
              height={36}
              className="h-8 w-8 object-contain"
              priority
            />
          </div>
          <div className="flex flex-col overflow-hidden">
            <span
              className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-none truncate font-heading"
              title="Adele Empowerment Foundation"
            >
              AEF
            </span>
            <span className="text-[10px] font-semibold text-primary uppercase tracking-widest dark:text-primary mt-1">
              Admin Portal
            </span>
          </div>
        </Link>
      </SidebarHeader>

      {/* Navigation Groups */}
      <SidebarContent className="px-2 py-2 space-y-2">
        {!mounted
          ? [
              { id: "s1", count: 1, labelWidth: "w-16" },
              { id: "s2", count: 4, labelWidth: "w-24" },
              { id: "s3", count: 3, labelWidth: "w-28" },
              { id: "s4", count: 3, labelWidth: "w-32" },
            ].map((section) => (
              <SidebarGroup key={section.id} className="p-0">
                <div className="px-2.5 h-7 flex items-center">
                  <Skeleton
                    className={`h-2.5 ${section.labelWidth} rounded-sm`}
                  />
                </div>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-0.5">
                    {Array.from({ length: section.count }).map((_, i) => (
                      <SidebarMenuItem key={i}>
                        <SidebarMenuSkeleton showIcon />
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))
          : NAV_GROUPS.map((group) => {
              const visibleItems = group.items.filter((item) => {
                if (!item.permission) return true;
                if (Array.isArray(item.permission)) {
                  return item.permission.some((p) => hasPermission(p));
                }
                return hasPermission(item.permission);
              });
              if (visibleItems.length === 0) return null;

              return (
                <SidebarGroup key={group.group} className="p-0">
                  <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-2.5 h-7">
                    {group.group}
                  </SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu className="gap-0.5">
                      {visibleItems.map((item) => {
                        const isActive = isItemActive(item.href);
                        const Icon = item.icon;

                        return (
                          <SidebarMenuItem key={item.href}>
                            <SidebarMenuButton
                              render={
                                <Link
                                  href={toAdminHref(item.href)}
                                  onClick={closeMobileSidebar}
                                />
                              }
                              isActive={isActive}
                              tooltip={item.label}
                              onClick={closeMobileSidebar}
                              className={cn(
                                "text-xs",
                                isActive
                                  ? "bg-primary/10 text-primary! font-semibold border border-primary/20 shadow-2xs dark:bg-primary/15 dark:text-primary dark:border-primary/30"
                                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60 border border-transparent",
                              )}
                            >
                              <Icon
                                className={`h-4 w-4 shrink-0 transition-colors ${
                                  isActive
                                    ? "text-primary dark:text-primary"
                                    : "text-slate-400 group-hover/menu-button:text-slate-600 dark:text-slate-500 dark:group-hover/menu-button:text-slate-300"
                                }`}
                              />
                              <span className="truncate">{item.label}</span>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              );
            })}
      </SidebarContent>

      {/* Sidebar Footer: User Card & Actions Popover */}
      <SidebarFooter className="p-3 border-t border-slate-100 dark:border-slate-900">
        {!mounted || !user ? (
          <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <Skeleton className="h-9 w-9 rounded-xl shrink-0" />
              <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-2.5 w-16" />
              </div>
            </div>
            <Skeleton className="h-8 w-8 rounded-lg shrink-0" />
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60">
            <Link
              href={toAdminHref("/admin/profile")}
              onClick={closeMobileSidebar}
              className="flex items-center gap-2.5 min-w-0 flex-1 hover:opacity-90 transition-opacity"
            >
              <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                {user?.firstName?.[0] || "A"}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                  {user ? `${user.firstName} ${user.lastName}` : "Staff Member"}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {user?.roles?.[0] || "Administrator"}
                </span>
              </div>
            </Link>

            <Popover open={isUserMenuOpen} onOpenChange={setIsUserMenuOpen}>
              <PopoverTrigger
                type="button"
                aria-label="Account options"
                title="Account options"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <MoreHorizontal className="h-4 w-4" />
              </PopoverTrigger>
              <PopoverContent
                side="top"
                align="end"
                sideOffset={8}
                className="w-56 p-1.5 rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="px-2.5 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                    {user ? `${user.firstName} ${user.lastName}` : "Staff Member"}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {user?.email || user?.roles?.[0] || "Administrator"}
                  </p>
                </div>

                <Link
                  href={toAdminHref("/admin/profile")}
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    closeMobileSidebar();
                  }}
                  className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  <span>My Profile</span>
                </Link>

                <Link
                  href={toAdminHref("/admin/profile?tab=security")}
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    closeMobileSidebar();
                  }}
                  className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <Lock className="h-4 w-4 text-slate-400" />
                  <span>Security & Password</span>
                </Link>

                <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    openLogoutModal();
                  }}
                  className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </PopoverContent>
            </Popover>
          </div>
        )}
      </SidebarFooter>

      {/* Logout Confirmation Modal */}
      <ConfirmationModal
        isOpen={isLogoutOpen}
        onClose={closeLogoutModal}
        onConfirm={handleLogout}
        title="Sign out of Adele Foundation Admin?"
        description="Are you sure you want to log out? You will need to sign in again to access the operations portal."
        confirmText="Yes, Log Out"
        cancelText="Stay Signed In"
        variant="destructive"
        icon={LogOut}
        isLoading={isLoggingOut}
      />
    </Sidebar>
  );
}
