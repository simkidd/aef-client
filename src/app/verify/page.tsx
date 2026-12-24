import React from "react";
import { Metadata } from "next";
import { CertificateVerifyLookupView } from "@/components/verify/CertificateVerifyLookupView";

export const metadata: Metadata = {
  title: "Verify Certificate | Adele Empowerment Foundation",
  description:
    "Verify the authenticity of an Adele Empowerment Foundation certificate using its certificate number or verification code.",
};

export default function VerifyCertificateIndexPage() {
  return <CertificateVerifyLookupView />;
}
