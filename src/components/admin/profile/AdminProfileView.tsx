"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  User as UserIcon,
  Mail,
  Phone,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Save,
  Loader2,
  Building2,
  Clock,
  Calendar,
  KeyRound,
  BadgeCheck,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { useAuthStore } from "@/stores/auth.store";
import { formatDate } from "@/lib/utils";
import {
  useCurrentUserQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useTabSearchParam,
} from "@/hooks";

const accountSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  phone: z
    .string()
    .optional()
    .refine((val) => !val || val.trim().length >= 10, {
      message: "Phone number must be at least 10 digits",
    }),
  gender: z.string().optional(),
});

type AccountFormData = z.infer<typeof accountSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type PasswordFormData = z.infer<typeof passwordSchema>;

export function AdminProfileView() {
  const { user: storeUser, setUser } = useAuthStore();
  const { data: meUser, refetch } = useCurrentUserQuery();
  const updateProfileMutation = useUpdateProfileMutation();
  const changePasswordMutation = useChangePasswordMutation();

  const [activeTab, setActiveTab] = useTabSearchParam(
    ["account", "access", "security"] as const,
    "account",
  );

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const user = useMemo(
    () => meUser || storeUser,
    [meUser, storeUser],
  );

  useEffect(() => {
    if (meUser) {
      setUser(meUser);
    }
  }, [meUser, setUser]);

  const {
    register: registerAccount,
    control: controlAccount,
    handleSubmit: handleSubmitAccount,
    reset: resetAccount,
    formState: { errors: accountErrors, isDirty: isAccountDirty },
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      phone: user?.phone || "",
      gender: user?.gender || "",
    },
  });

  useEffect(() => {
    if (user) {
      resetAccount({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phone: user.phone || "",
        gender: user.gender || "",
      });
    }
  }, [user, resetAccount]);

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSaveAccount = async (data: AccountFormData) => {
    try {
      await updateProfileMutation.mutateAsync({
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        phone: data.phone?.trim() || undefined,
        gender: data.gender || undefined,
      });
      toast.add({
        title: "Profile Updated",
        description: "Your staff account details have been saved.",
        type: "success",
      });
      await refetch();
    } catch (err: any) {
      toast.add({
        title: "Update Failed",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to update your profile details.",
        type: "error",
      });
    }
  };

  const onSavePassword = async (data: PasswordFormData) => {
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.add({
        title: "Password Changed",
        description: "Your account password has been updated securely.",
        type: "success",
      });
      resetPassword();
    } catch (err: any) {
      toast.add({
        title: "Password Change Failed",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to update password. Verify your current password.",
        type: "error",
      });
    }
  };

  const assignedCentreName = useMemo(() => {
    if (!user?.assignedCentreId) return null;
    if (typeof user.assignedCentreId === "object") {
      return (
        user.assignedCentreId.name ||
        user.assignedCentreId.code ||
        user.assignedCentreId._id ||
        null
      );
    }
    return String(user.assignedCentreId);
  }, [user?.assignedCentreId]);

  const effectivePermissions = useMemo(() => {
    const merged = new Set<string>([
      ...(user?.permissions || []),
      ...(user?.customPermissions || []),
    ]);
    return Array.from(merged).sort();
  }, [user?.permissions, user?.customPermissions]);

  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.trim() || "A";

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Profile Summary Header */}
      <Card className="border-slate-200/80 dark:border-slate-800/80 overflow-hidden">
        <div className="h-20 bg-linear-to-r from-primary/15 via-primary/5 to-transparent border-b border-border/60" />
        <CardContent className="pt-0 pb-6 px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10">
            <div className="flex items-end gap-4">
              <div className="h-20 w-20 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-2xl shadow-md border-4 border-background shrink-0">
                {initials}
              </div>
              <div className="pb-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-foreground tracking-tight truncate">
                    {user?.firstName} {user?.lastName}
                  </h1>
                  <Badge
                    variant="secondary"
                    className="bg-primary/10 text-primary border-primary/20 text-[11px]"
                  >
                    Staff Account
                  </Badge>
                  {user?.isActive !== false && (
                    <Badge
                      variant="outline"
                      className="text-emerald-600 border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-900 dark:text-emerald-400 text-[11px] gap-1"
                    >
                      <BadgeCheck className="h-3 w-3" />
                      Active
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" />
                    {user?.email}
                  </span>
                  {assignedCentreName && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5" />
                      {assignedCentreName}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(user?.roles || []).map((role) => (
                <Badge key={role} variant="outline" className="text-xs font-semibold">
                  {role}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 pt-4 border-t border-border/60 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>
                Last sign in:{" "}
                <strong className="text-foreground font-medium">
                  {user?.lastLoginAt ? formatDate(user.lastLoginAt) : "Current session"}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>
                Account created:{" "}
                <strong className="text-foreground font-medium">
                  {user?.createdAt ? formatDate(user.createdAt) : "—"}
                </strong>
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Settings Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as any)}
        className="space-y-4"
      >
        <div className="overflow-x-auto pb-1 -mb-1">
          <TabsList className="bg-muted p-1 rounded-xl h-10 w-fit flex items-center border border-border">
            <TabsTrigger
              value="account"
              className="gap-2 text-xs font-semibold px-3.5 py-1.5 cursor-pointer"
            >
              <UserIcon className="h-4 w-4 text-primary" />
              <span>Account Details</span>
            </TabsTrigger>
            <TabsTrigger
              value="access"
              className="gap-2 text-xs font-semibold px-3.5 py-1.5 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>Roles & Access</span>
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className="gap-2 text-xs font-semibold px-3.5 py-1.5 cursor-pointer"
            >
              <Lock className="h-4 w-4 text-primary" />
              <span>Security & Password</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Account Details */}
        <TabsContent value="account" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Staff Information</CardTitle>
              <CardDescription>
                Update your display name, contact phone, and personal details.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmitAccount(onSaveAccount)}>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      {...registerAccount("firstName")}
                      placeholder="First name"
                    />
                    {accountErrors.firstName && (
                      <p className="text-xs text-rose-500">
                        {accountErrors.firstName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      {...registerAccount("lastName")}
                      placeholder="Last name"
                    />
                    {accountErrors.lastName && (
                      <p className="text-xs text-rose-500">
                        {accountErrors.lastName.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Work Email</Label>
                    <Input
                      id="email"
                      value={user?.email || ""}
                      disabled
                      className="bg-muted/50"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Email changes are managed by system administrators.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        id="phone"
                        {...registerAccount("phone")}
                        placeholder="e.g. +2348012345678"
                        className="pl-9"
                      />
                    </div>
                    {accountErrors.phone && (
                      <p className="text-xs text-rose-500">
                        {accountErrors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="gender">Gender</Label>
                    <Controller
                      name="gender"
                      control={controlAccount}
                      render={({ field }) => (
                        <Select
                          value={field.value || ""}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger id="gender">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="MALE">Male</SelectItem>
                            <SelectItem value="FEMALE">Female</SelectItem>
                            <SelectItem value="OTHER">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/60 pt-4 flex justify-end">
                <Button
                  type="submit"
                  disabled={updateProfileMutation.isPending || !isAccountDirty}
                  className="gap-2"
                >
                  {updateProfileMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Changes
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        {/* Tab 2: Roles & Access */}
        <TabsContent value="access" className="mt-0 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Assigned Roles</CardTitle>
                <CardDescription>
                  Institutional roles determining your access level.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {user?.roles && user.roles.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {user.roles.map((role) => (
                      <Badge
                        key={role}
                        variant="secondary"
                        className="px-3 py-1 text-xs font-semibold"
                      >
                        {role}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No roles assigned.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Operational Scope</CardTitle>
                <CardDescription>
                  Centres, programs, or departments you are scoped to manage.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {assignedCentreName && (
                  <div className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-muted/50 border border-border/60">
                    <span className="text-muted-foreground font-medium">
                      Primary Assigned Centre
                    </span>
                    <span className="font-semibold text-foreground">
                      {assignedCentreName}
                    </span>
                  </div>
                )}
                {user?.scopeAssignments && user.scopeAssignments.length > 0 ? (
                  <div className="space-y-2">
                    {user.scopeAssignments.map((scope, idx) => (
                      <div
                        key={`${scope.scopeType}-${scope.targetId || idx}`}
                        className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-muted/50 border border-border/60"
                      >
                        <Badge variant="outline" className="text-[10px]">
                          {scope.scopeType}
                        </Badge>
                        <span className="font-medium text-foreground truncate max-w-[60%]">
                          {scope.targetName || scope.targetId || "All"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  !assignedCentreName && (
                    <p className="text-xs text-muted-foreground">
                      Global / unrestricted operational scope.
                    </p>
                  )
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-primary" />
                Effective Permissions ({effectivePermissions.length})
              </CardTitle>
              <CardDescription>
                Active permissions granted through your roles and custom assignments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {effectivePermissions.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 max-h-60 overflow-y-auto p-1">
                  {effectivePermissions.map((perm) => (
                    <Badge
                      key={perm}
                      variant="outline"
                      className="text-[11px] font-mono bg-muted/40"
                    >
                      {perm}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No explicit permission codes listed.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Security & Password */}
        <TabsContent value="security" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Change Password</CardTitle>
              <CardDescription>
                Use a strong password with at least 8 characters to protect your staff account.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmitPassword(onSavePassword)}>
              <CardContent className="space-y-4 max-w-lg">
                <div className="space-y-1.5">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      {...registerPassword("currentPassword")}
                      placeholder="Enter current password"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Toggle current password visibility"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.currentPassword && (
                    <p className="text-xs text-rose-500">
                      {passwordErrors.currentPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      {...registerPassword("newPassword")}
                      placeholder="Minimum 8 characters"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Toggle new password visibility"
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.newPassword && (
                    <p className="text-xs text-rose-500">
                      {passwordErrors.newPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      {...registerPassword("confirmPassword")}
                      placeholder="Re-enter new password"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.confirmPassword && (
                    <p className="text-xs text-rose-500">
                      {passwordErrors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/60 pt-4 flex justify-end">
                <Button
                  type="submit"
                  disabled={changePasswordMutation.isPending}
                  className="gap-2"
                >
                  {changePasswordMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  Update Password
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
