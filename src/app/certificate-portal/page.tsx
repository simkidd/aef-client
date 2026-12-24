import React from "react";
import { Metadata } from "next";
import { CertificatePortalView } from "@/components/certificate-portal/CertificatePortalView";

export const metadata: Metadata = {
  title: "Certificate Portal | Adele Empowerment Foundation",
  description:
    "View, verify, and download your official Adele Empowerment Foundation certificate.",
};

export default function CertificatePortalPage() {
  return <CertificatePortalView />;
}
