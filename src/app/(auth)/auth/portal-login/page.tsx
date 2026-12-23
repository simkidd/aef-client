import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Beneficiary Portal Sign In — Adele Empowerment Foundation",
  description:
    "Sign in to access your Adele Foundation trainee & beneficiary portal.",
};

export default function PortalLoginPage() {
  return (
    <div className="w-full max-w-md mx-auto">
      <LoginForm
        portalType="PORTAL"
        title="Welcome back"
        subtitle="Enter your credentials to continue to your account."
        showRegisterLink={true}
      />
    </div>
  );
}
