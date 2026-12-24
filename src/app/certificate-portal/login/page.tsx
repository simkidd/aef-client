import React from "react";
import { Metadata } from "next";
import { CertificatePortalLoginView } from "@/components/certificate-portal/CertificatePortalLoginView";

export const metadata: Metadata = {
  title: "Certificate Portal Sign In | Adele Empowerment Foundation",
  description:
    "Sign in to access and download your official Adele Empowerment Foundation certificate.",
};

export default function CertificatePortalLoginPage() {
  return <CertificatePortalLoginView />;
}
