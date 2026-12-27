import axios from "axios";
import { api } from "../client";
import { ApiResponse, CertificateTemplateKey } from "@/interfaces";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export const CERT_PORTAL_TOKEN_KEY = "aef_cert_portal_token";
export const CERT_PORTAL_USER_KEY = "aef_cert_portal_user";

export type CertificatePageSelection = "both" | "certificate" | "units";

export interface PastTraineeRecord {
  _id: string;
  fullName: string;
  email: string;
  skillAreaName: string;
  programTitle: string;
  cohortName: string;
  centreName: string;
  centreState?: string;
  grade: string;
  issueDate: string;
  certificateNumber: string;
  verificationCode: string;
  templateKey: CertificateTemplateKey;
  trainingDuration?: string;
  pageSelection?: CertificatePageSelection;
  certificateTitle?: string;
  signatoryName: string;
  signatoryTitle: string;
  issuingOrganization: string;
  passportUrl?: string;
  credentialsEmailSent: boolean;
  credentialsEmailSentAt?: string;
  lastLoginAt?: string;
  certificateDownloadedAt?: string;
  downloadCount?: number;
  isActive: boolean;
  createdAt: string;
}

export interface PastTraineeInputRow {
  fullName: string;
  email: string;
  skillAreaName: string;
  programTitle?: string;
  cohortName?: string;
  centreName?: string;
  centreState?: string;
  grade?: string;
  issueDate?: string;
  certificateNumber?: string;
  certificateTitle?: string;
  templateKey?: CertificateTemplateKey;
  trainingDuration?: string;
  pageSelection?: CertificatePageSelection;
}

export interface ParsedPastTraineeRow extends PastTraineeInputRow {
  rowNumber: number;
  emailValid: boolean;
  valid: boolean;
}

export interface PastTraineeImportOptions {
  templateKey?: CertificateTemplateKey;
  trainingDuration?: string;
  pageSelection?: CertificatePageSelection;
  certificateTitle?: string;
  programTitle?: string;
  cohortName?: string;
  centreName?: string;
  centreState?: string;
  signatoryName?: string;
  signatoryTitle?: string;
  sendEmails?: boolean;
  resetExistingPassword?: boolean;
  portalLoginUrl?: string;
  emailSubject?: string;
  customMessage?: string;
}

export interface PastTraineeImportResult {
  id?: string;
  fullName: string;
  email: string;
  skillAreaName: string;
  certificateNumber?: string;
  generatedPassword?: string;
  action: "created" | "updated" | "failed";
  emailSent: boolean;
  error?: string;
}

// Dedicated axios instance for the separate Past Trainees Certificate Portal
const portalAxios = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

portalAxios.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem(CERT_PORTAL_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const pastTraineePortalApi = {
  login: async (
    email: string,
    password: string
  ): Promise<{ token: string; trainee: PastTraineeRecord }> => {
    const res = await portalAxios.post("/past-trainees/auth/login", {
      email,
      password,
    });
    return res.data.data;
  },

  getMe: async (): Promise<PastTraineeRecord> => {
    const res = await portalAxios.get("/past-trainees/me");
    return res.data.data;
  },

  getMyHtml: async (): Promise<string> => {
    const res = await portalAxios.get("/past-trainees/me/html");
    return res.data.data.html;
  },

  downloadMyPdf: async (): Promise<Blob> => {
    const res = await portalAxios.get("/past-trainees/me/pdf", {
      responseType: "blob",
    });
    return res.data;
  },

  uploadMyPassport: async (
    file: File
  ): Promise<{ passportUrl: string; trainee: PastTraineeRecord }> => {
    const form = new FormData();
    form.append("image", file);
    const res = await portalAxios.post("/past-trainees/me/passport", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.data;
  },
};

export const pastTraineeAdminApi = {
  listAll: async (params?: {
    search?: string;
    emailSent?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PastTraineeRecord[]>> => {
    const res = await api.get("/past-trainees", { params });
    return res.data;
  },

  downloadTemplate: async (format: "xlsx" | "csv" = "xlsx"): Promise<Blob> => {
    const res = await api.get("/past-trainees/template", {
      params: { format },
      responseType: "blob",
    });
    return res.data;
  },

  parseExcel: async (
    file: File
  ): Promise<{
    rows: ParsedPastTraineeRow[];
    totalRows: number;
    validCount: number;
  }> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post("/past-trainees/parse-excel", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.data;
  },

  importTrainees: async (
    rows: PastTraineeInputRow[],
    options: PastTraineeImportOptions
  ): Promise<{
    results: PastTraineeImportResult[];
    summary: {
      total: number;
      created: number;
      updated: number;
      failed: number;
      emailsSent: number;
    };
  }> => {
    const res = await api.post("/past-trainees/import", { rows, options });
    return res.data.data;
  },

  sendCredentials: async (payload: {
    ids: string[];
    portalLoginUrl?: string;
    emailSubject?: string;
    customMessage?: string;
  }): Promise<{
    results: Array<{
      id: string;
      fullName: string;
      email: string;
      generatedPassword?: string;
      status: "sent" | "failed";
      error?: string;
    }>;
    summary: { total: number; sent: number; failed: number };
  }> => {
    const res = await api.post("/past-trainees/send-credentials", payload);
    return res.data.data;
  },

  downloadAdminPdf: async (id: string): Promise<Blob> => {
    const res = await api.get(`/past-trainees/${id}/pdf`, {
      responseType: "blob",
    });
    return res.data;
  },

  deleteTrainee: async (id: string): Promise<void> => {
    await api.delete(`/past-trainees/${id}`);
  },
};
