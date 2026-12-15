"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

const A4_WIDTH_PX = 1122;
const A4_HEIGHT_PX = 794;

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  isOpen,
  onOpenChange,
  initialTemplateKey = "aef-nbte-tvet",
}) => {
  const [activeKey, setActiveKey] =
    useState<CertificateTemplateKey>(initialTemplateKey);
  const [activePage, setActivePage] = useState<1 | 2>(1);
  const [html, setHtml] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const hasSecondPage = activeKey !== "aef-participation";

  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);

  useEffect(() => {
    if (isOpen) {
      setActiveKey(initialTemplateKey);
      setActivePage(1);
    }
  }, [isOpen, initialTemplateKey]);

  useEffect(() => {
    setActivePage(1);
  }, [activeKey]);

  const activeIndex = CERTIFICATE_TEMPLATE_OPTIONS.findIndex(
    (o) => o.value === activeKey,
  );
  const activeMeta =
    CERTIFICATE_TEMPLATE_OPTIONS[activeIndex >= 0 ? activeIndex : 0];

  const goPrev = () => {
    const prevIdx =
      (activeIndex - 1 + CERTIFICATE_TEMPLATE_OPTIONS.length) %
      CERTIFICATE_TEMPLATE_OPTIONS.length;
    setActiveKey(CERTIFICATE_TEMPLATE_OPTIONS[prevIdx].value);
  };

  const goNext = () => {
    const nextIdx = (activeIndex + 1) % CERTIFICATE_TEMPLATE_OPTIONS.length;
    setActiveKey(CERTIFICATE_TEMPLATE_OPTIONS[nextIdx].value);
  };

  // Keyboard navigation: Escape, Left, Right
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  // Scale A4 frame cleanly to fit stage width
  useEffect(() => {
    if (!isOpen) return;
    const el = stageRef.current;
    if (!el) return;

    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / A4_WIDTH_PX);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isOpen, html]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    certificateApi
      .previewTemplate(activeKey)
      .then((res) => {
        if (!cancelled) setHtml(res.html);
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

  const handleOpenInNewTab = () => {
    if (!html) return;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={() => onOpenChange(false)}
    >
      {/* Top Lightbox Toolbar */}
      <div
        className="flex items-center justify-between px-4 sm:px-6 py-3 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-mono text-white/60">
            {activeIndex + 1} / {CERTIFICATE_TEMPLATE_OPTIONS.length}
          </span>
          <h3 className="text-sm sm:text-base font-semibold truncate">
            {activeMeta?.label}
          </h3>
          <Badge
            variant="secondary"
            className="hidden sm:inline-flex font-mono text-[10px] bg-white/10 text-white border-white/15"
          >
            {activeMeta?.value}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {hasSecondPage && !isLoading && !error && (
            <div className="inline-flex items-center rounded-full bg-white/10 p-0.5 border border-white/15">
              <button
                type="button"
                onClick={() => setActivePage(1)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  activePage === 1
                    ? "bg-white text-black"
                    : "text-white/75 hover:text-white"
                }`}
              >
                Page 1
              </button>
              <button
                type="button"
                onClick={() => setActivePage(2)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  activePage === 2
                    ? "bg-white text-black"
                    : "text-white/75 hover:text-white"
                }`}
              >
                Page 2 (Units)
              </button>
            </div>
          )}
          {html && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleOpenInNewTab}
              className="text-white/80 hover:text-white hover:bg-white/10 h-8 text-xs gap-1.5"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Open in Tab</span>
            </Button>
          )}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="text-white/80 hover:text-white hover:bg-white/10 h-9 w-9 rounded-full"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Main Gallery Stage */}
      <div className="relative flex-1 flex items-center justify-center px-12 sm:px-20 py-2 overflow-hidden">
        {/* Previous Arrow */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          className="absolute left-3 sm:left-6 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 transition-colors"
          aria-label="Previous template"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        {/* Centered Certificate Canvas */}
        <div
          ref={stageRef}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl max-h-full aspect-[297/210] rounded-lg overflow-hidden bg-white shadow-2xl ring-1 ring-white/15"
        >
          {isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-900 text-white/70">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
              <span className="text-xs">Rendering certificate preview…</span>
            </div>
          ) : error ? (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-rose-400 bg-neutral-900">
              {error}
            </div>
          ) : (
            <iframe
              title={`Certificate Preview - ${activeKey}`}
              srcDoc={html}
              scrolling="no"
              style={{
                width: `${A4_WIDTH_PX}px`,
                height: `${hasSecondPage ? A4_HEIGHT_PX * 2 : A4_HEIGHT_PX}px`,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                marginTop:
                  hasSecondPage && activePage === 2
                    ? `-${A4_HEIGHT_PX * scale}px`
                    : "0px",
                pointerEvents: "none",
              }}
              className="border-0 bg-white block transition-[margin-top] duration-200"
            />
          )}
        </div>

        {/* Next Arrow */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          className="absolute right-3 sm:right-6 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 transition-colors"
          aria-label="Next template"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* Bottom Caption & Dot Indicators */}
      <div
        className="px-4 py-3 text-center space-y-2"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs text-white/75">{activeMeta?.description}</p>
        <div className="flex items-center justify-center gap-2">
          {CERTIFICATE_TEMPLATE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setActiveKey(opt.value)}
              aria-label={`View ${opt.label}`}
              className={`h-2 rounded-full transition-all ${
                opt.value === activeKey
                  ? "w-6 bg-white"
                  : "w-2 bg-white/35 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
