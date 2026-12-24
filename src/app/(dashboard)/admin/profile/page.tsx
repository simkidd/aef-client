import React from "react";
import { Metadata } from "next";
import { AdminProfileView } from "@/components/admin/profile";

export const metadata: Metadata = {
  title: "My Profile | Adele Operations Portal",
  description:
    "Manage your staff account details, roles, operational scope, and password security.",
};

export default function AdminProfilePage() {
  return <AdminProfileView />;
}
