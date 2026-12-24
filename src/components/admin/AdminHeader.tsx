"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fingerprint, Search, ArrowRight, ChevronRight } from "lucide-react";
import { Button } from "../ui/button";
import { SidebarTrigger } from "../ui/sidebar";
import { ThemeToggle } from "../ui/theme-toggle";
import { Input } from "../ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { useAuthStore } from "@/stores/auth.store";
import { ADMIN_NAV_GROUPS } from "@/config/admin-navigation.config";
import { NotificationDropdown } from "../common/NotificationDropdown";
import { toSubdomainHref } from "@/lib/utils";

export function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { hasPermission } = useAuthStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const normalizedPath =
    pathname === "/"
      ? "/admin"
      : pathname.startsWith("/admin") || pathname.startsWith("/terminal")
        ? pathname
        : `/admin${pathname}`;

  // Derive current group & page label for breadcrumb
  const currentLocation = useMemo(() => {
    if (normalizedPath === "/admin/profile") {
      return { group: "Account", label: "My Profile", href: "/admin/profile" };
    }
    let bestMatch: { group: string; label: string; href: string } | null = null;
    for (const group of ADMIN_NAV_GROUPS) {
      for (const item of group.items) {
        const matches =
          normalizedPath === item.href ||
          (item.href !== "/admin" &&
            normalizedPath.startsWith(item.href + "/"));
        if (
          matches &&
          (!bestMatch || item.href.length > bestMatch.href.length)
        ) {
          bestMatch = {
            group: group.group,
            label: item.label,
            href: item.href,
          };
        }
      }
    }
    return bestMatch || { group: "Core", label: "Dashboard", href: "/admin" };
  }, [normalizedPath]);

  // Accessible navigation items for Quick Jump
  const searchableItems = useMemo(() => {
    const q = query.toLowerCase().trim();
    return ADMIN_NAV_GROUPS.flatMap((g) =>
      g.items
        .filter((item) => {
          if (!item.permission) return true;
          if (Array.isArray(item.permission)) {
            return item.permission.some((p) => hasPermission(p));
          }
          return hasPermission(item.permission);
        })
        .map((item) => ({ ...item, group: g.group })),
    ).filter(
      (item) =>
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q),
    );
  }, [query, hasPermission]);

  const handleNavigate = (href: string) => {
    setIsSearchOpen(false);
    setQuery("");
    const isAdminSubdomain =
      typeof window !== "undefined" &&
      window.location.hostname.toLowerCase().startsWith("admin.");
    router.push(toSubdomainHref(href, "/admin", isAdminSubdomain));
  };

  return (
    <>
      <header className="h-14 border-b border-slate-200/80 bg-white/85 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        {/* Left: Mobile Trigger + Breadcrumb */}
        <div className="flex items-center gap-2.5 min-w-0">
          <SidebarTrigger className="md:hidden h-9 w-9 text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900 rounded-lg shrink-0" />
          <div className="flex items-center gap-1.5 text-xs min-w-0">
            <span className="text-muted-foreground hidden sm:inline truncate">
              {currentLocation.group}
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground hidden sm:inline shrink-0" />
            <span className="font-semibold text-foreground truncate">
              {currentLocation.label}
            </span>
          </div>
        </div>

        {/* Right: Quick Jump, Terminal, Notifications, Theme */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsSearchOpen(true)}
            className="h-8 gap-2 text-xs text-muted-foreground hover:text-foreground px-2.5 sm:w-48 justify-between"
          >
            <span className="flex items-center gap-1.5 truncate">
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Jump to page...</span>
            </span>
            <kbd className="hidden md:inline-flex items-center rounded border border-border bg-muted px-1.5 text-[10px] font-mono text-muted-foreground">
              Ctrl K
            </kbd>
          </Button>

          <Link href="/terminal">
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 text-xs font-medium"
            >
              <Fingerprint className="h-3.5 w-3.5 text-primary" />
              <span className="hidden md:inline">Terminal</span>
            </Button>
          </Link>

          <NotificationDropdown />
          <ThemeToggle />
        </div>
      </header>

      {/* Quick Jump Dialog */}
      <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
        <DialogContent className="sm:max-w-lg p-0 overflow-hidden gap-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Quick Navigation</DialogTitle>
          </DialogHeader>
          <div className="flex items-center border-b border-border px-3">
            <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type a page name (e.g. Certificates, Attendance, Staff)..."
              className="border-0 shadow-none focus-visible:ring-0 h-11 text-sm px-0"
            />
          </div>
          <div className="max-h-80 overflow-y-auto p-2 space-y-1">
            {searchableItems.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                No matching pages found.
              </p>
            ) : (
              searchableItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleNavigate(item.href)}
                    className="w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-muted transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {item.label}
                        </div>
                        {item.description && (
                          <div className="text-xs text-muted-foreground truncate">
                            {item.description}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] text-muted-foreground hidden sm:inline">
                        {item.group}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
