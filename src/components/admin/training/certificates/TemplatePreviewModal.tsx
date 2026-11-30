"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Loader2, ExternalLink } from "lucide-react";
import {
  CERTIFICATE_TEMPLATE_OPTIONS,
  CertificateTemplateKey,
} from "@/interfaces";
import { certificateApi } from "@/lib/api/certificate.api";

interface TemplatePreviewModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialTemplateKey?: CertificateTemplateKey;
}

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  isOpen,
  onOpenChange,
  initialTemplateKey = "aef-nbte-tvet",
}) => {
  const [activeKey, setActiveKey] =
    useState<CertificateTemplateKey>(initialTemplateKey);
  const [html, setHtml] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveKey(initialTemplateKey);
    }
  }, [isOpen, initialTemplateKey]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    certificateApi
      .previewTemplate(activeKey)
      .then((res) => {
        if (!cancelled) {
          setHtml(res.html);
        }
      })
      .catch((err: any) => {
        if (!cancelled) {
          setError(
            err?.response?.data?.message ||
              "Failed to load certificate template preview.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, activeKey]);

  const activeMeta = CERTIFICATE_TEMPLATE_OPTIONS.find(
    (o) => o.value === activeKey,
  );

  const handleOpenInNewTab = () => {
    if (!html) return;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] flex flex-col bg-card border-border">
        <DialogHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pr-6">
          <div>
            <DialogTitle className="text-base font-bold text-foreground font-heading flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              Certificate Template Preview
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
              Preview how each certificate template renders with sample trainee
              data before assigning it to a program or issuing certificates.
            </DialogDescription>
          </div>
          {html && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenInNewTab}
              className="shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
              Open Full View
            </Button>
          )}
        </DialogHeader>

        {/* Template selector pills */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
          {CERTIFICATE_TEMPLATE_OPTIONS.map((opt) => {
            const isSelected = opt.value === activeKey;
            return (
              <Button
                key={opt.value}
                type="button"
                variant={isSelected ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveKey(opt.value)}
              >
                {opt.label}
              </Button>
            );
          })}
        </div>

        {/* Active template description */}
        {activeMeta && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{activeMeta.description}</span>
            <Badge variant="secondary" className="font-mono text-[10px]">
              {activeMeta.value}
            </Badge>
          </div>
        )}

        {/* Preview viewport */}
        <div className="relative flex-1 min-h-[480px] rounded-xl border border-border bg-muted/30 overflow-hidden">
          {isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="text-xs">Rendering template preview…</span>
            </div>
          ) : error ? (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-destructive">
              {error}
            </div>
          ) : (
            <iframe
              title={`Certificate Preview - ${activeKey}`}
              srcDoc={html}
              className="w-full h-[540px] bg-white border-0"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
