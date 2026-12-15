"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Expand, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  CERTIFICATE_TEMPLATE_OPTIONS,
  CertificateTemplateKey,
} from "@/interfaces";
import { certificateApi } from "@/lib/api/certificate.api";
import { cn } from "@/lib/utils";

interface ScaledThumbnailFrameProps {
  html?: string;
  loading: boolean;
  title: string;
}

const A4_WIDTH_PX = 1122;
const A4_HEIGHT_PX = 794;

const ScaledThumbnailFrame: React.FC<ScaledThumbnailFrameProps> = ({
  html,
  loading,
  title,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.28);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / A4_WIDTH_PX);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[297/210] overflow-hidden bg-slate-100 dark:bg-slate-900"
    >
      {loading ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="text-[11px]">Loading preview…</span>
        </div>
      ) : html ? (
        <iframe
          title={title}
          srcDoc={html}
          scrolling="no"
          tabIndex={-1}
          style={{
            width: `${A4_WIDTH_PX}px`,
            height: `${A4_HEIGHT_PX}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            pointerEvents: "none",
          }}
          className="border-0 bg-white block transition-transform duration-300"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
          Preview unavailable
        </div>
      )}
    </div>
  );
};

interface TemplateThumbnailGridProps {
  /** When provided, cards act as selectable template pickers */
  selectedKey?: CertificateTemplateKey;
  onSelect?: (key: CertificateTemplateKey) => void;
  /** Optional callback to open gallery lightbox preview for a template */
  onPreview?: (key: CertificateTemplateKey) => void;
  /** Optional custom title previewed inside the thumbnails */
  certificateTitle?: string;
  compact?: boolean;
}

export const TemplateThumbnailGrid: React.FC<TemplateThumbnailGridProps> = ({
  selectedKey,
  onSelect,
  onPreview,
  certificateTitle,
  compact = false,
}) => {
  const [htmlMap, setHtmlMap] = useState<
    Partial<Record<CertificateTemplateKey, string>>
  >({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cancelled = false;

    CERTIFICATE_TEMPLATE_OPTIONS.forEach((opt) => {
      setLoadingMap((prev) => ({ ...prev, [opt.value]: true }));
      certificateApi
        .previewTemplate(opt.value, certificateTitle)
        .then((res) => {
          if (!cancelled) {
            setHtmlMap((prev) => ({ ...prev, [opt.value]: res.html }));
          }
        })
        .catch(() => {
          // Leave undefined; ScaledThumbnailFrame shows fallback
        })
        .finally(() => {
          if (!cancelled) {
            setLoadingMap((prev) => ({ ...prev, [opt.value]: false }));
          }
        });
    });

    return () => {
      cancelled = true;
    };
  }, [certificateTitle]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {CERTIFICATE_TEMPLATE_OPTIONS.map((opt) => {
        const isSelected = selectedKey === opt.value;
        const isInteractive = Boolean(onSelect || onPreview);

        const handleCardClick = () => {
          if (onSelect) {
            onSelect(opt.value);
          } else if (onPreview) {
            onPreview(opt.value);
          }
        };

        return (
          <Card
            key={opt.value}
            onClick={handleCardClick}
            className={cn(
              "group p-0 overflow-hidden transition-all duration-200",
              isInteractive && "cursor-pointer hover:shadow-md hover:-translate-y-0.5",
              isSelected
                ? "border-primary ring-2 ring-primary/25 shadow-sm"
                : "border-border hover:border-primary/40",
            )}
          >
            {/* Edge-to-edge Thumbnail Stage */}
            <div className="relative border-b border-border">
              <ScaledThumbnailFrame
                html={htmlMap[opt.value]}
                loading={Boolean(loadingMap[opt.value])}
                title={opt.label}
              />

              {/* Selected Badge */}
              {isSelected && (
                <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground shadow">
                  <Check className="h-3 w-3" />
                  Selected
                </div>
              )}

              {/* Gallery Hover Overlay */}
              {onPreview && (
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPreview(opt.value);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-xs hover:bg-black"
                  >
                    <Expand className="h-3.5 w-3.5" />
                    Preview
                  </button>
                </div>
              )}
            </div>

            {/* Clean Caption Footer */}
            <div className={cn("p-4", compact && "p-3")}>
              <div className="text-sm font-semibold text-foreground leading-snug">
                {opt.label}
              </div>
              {!compact && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                  {opt.description}
                </p>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
};
