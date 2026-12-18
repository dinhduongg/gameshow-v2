"use client";

import React from "react";
import { Cpu } from "lucide-react";
import { getFontCss, getHeroTitleColor } from "@/lib/defaults";
import type { ContestSettings } from "@/lib/types";

interface StageHeaderHeroProps {
  settings: ContestSettings;
  compact?: boolean;
  layout?: "stacked" | "dense";
  scale?: number;
  badgeText?: string;
}

export function StageHeaderHero({
  settings,
  compact = false,
  layout = "stacked",
  scale = 1,
  badgeText,
}: StageHeaderHeroProps) {
  const heroTitleColor = getHeroTitleColor(settings);

  // Chế độ ngang gọn (dense) khi có nhiều bộ đề (>= 7 gói) để dành tối đa không gian màn hình LED 16:9
  if (layout === "dense") {
    const denseTitleSize = Math.max(
      24,
      Math.round(settings.title_size * 0.58 * scale),
    );
    const denseSloganSize = Math.max(
      14,
      Math.round(settings.slogan_size * 0.68 * scale),
    );
    const denseOrgSize = Math.max(11, Math.round(12 * scale));
    const denseLogoHeight = Math.round(56 * scale);

    return (
      <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left shrink-0 py-1">
        {/* Logo */}
        <div className="flex items-center justify-center shrink-0">
          {settings.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logo_url}
              alt="Logo cuộc thi"
              style={{
                maxHeight: `${denseLogoHeight}px`,
                filter: `drop-shadow(0 4px 16px ${settings.accent_color}38)`,
              }}
              className="w-auto object-contain"
            />
          ) : (
            <div
              className="flex items-center justify-center rounded-xl border backdrop-blur-md"
              style={{
                height: `${denseLogoHeight}px`,
                width: `${denseLogoHeight}px`,
                background: `linear-gradient(135deg, ${settings.accent_color} 0%, #0284c7 100%)`,
                borderColor: settings.accent_color,
                boxShadow: `0 0 20px ${settings.accent_color}50`,
              }}
            >
              <Cpu
                style={{
                  width: `${Math.round(denseLogoHeight * 0.52)}px`,
                  height: `${Math.round(denseLogoHeight * 0.52)}px`,
                  color: "#020617",
                }}
              />
            </div>
          )}
        </div>

        {/* Cụm chữ gọn ngang */}
        <div className="flex flex-col items-center sm:items-start gap-1 min-w-0">
          {settings.org_name && (
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3.5 py-0.5 tracking-[0.12em] uppercase backdrop-blur-md"
              style={{
                fontSize: `${denseOrgSize}px`,
                fontFamily: getFontCss(settings.heading_font),
                fontWeight: 700,
                borderColor: settings.accent_color,
                backgroundColor: `${settings.accent_color}22`,
                color: settings.accent_color,
                boxShadow: `0 0 14px ${settings.accent_color}33`,
              }}
            >
              <span className="truncate max-w-[42vw]">{settings.org_name}</span>
              {badgeText && (
                <>
                  <span className="opacity-50">•</span>
                  <span style={{ color: settings.slogan_color }}>
                    {badgeText}
                  </span>
                </>
              )}
            </div>
          )}

          <h1
            className="leading-[1.12] tracking-tight"
            style={{
              fontFamily: getFontCss(settings.heading_font),
              fontSize: `${denseTitleSize}px`,
              fontWeight: settings.title_weight,
              color: heroTitleColor,
              filter: `drop-shadow(0 3px 16px ${settings.accent_color}45)`,
            }}
          >
            {settings.contest_title}
          </h1>

          {settings.slogan && (
            <p
              className="leading-snug opacity-95"
              style={{
                fontFamily: getFontCss(settings.body_font),
                fontSize: `${denseSloganSize}px`,
                fontWeight: settings.slogan_weight,
                color: settings.slogan_color,
              }}
            >
              “{settings.slogan}”
            </p>
          )}
        </div>
      </div>
    );
  }

  const titleFontSize = Math.round(
    settings.title_size * (compact ? 0.72 : 1) * scale,
  );
  const sloganFontSize = Math.round(
    settings.slogan_size * (compact ? 0.8 : 1) * scale,
  );
  const orgFontSize = Math.max(11, Math.round((compact ? 14 : 17) * scale));
  const logoHeight = Math.round((compact ? 62 : 96) * scale);

  return (
    <div
      className={`flex flex-col items-center text-center shrink-0 ${
        compact ? "gap-2.5" : "gap-4"
      }`}
    >
      {/* Logo cuộc thi */}
      <div className="flex items-center justify-center">
        {settings.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={settings.logo_url}
            alt="Logo cuộc thi"
            style={{
              maxHeight: `${logoHeight}px`,
              filter: `drop-shadow(0 6px 24px ${settings.accent_color}38)`,
            }}
            className="w-auto object-contain"
          />
        ) : (
          <div
            className="flex items-center justify-center rounded-2xl border backdrop-blur-md"
            style={{
              height: `${logoHeight}px`,
              width: `${logoHeight}px`,
              background: `linear-gradient(135deg, ${settings.accent_color} 0%, #0284c7 100%)`,
              borderColor: `${settings.accent_color}`,
              boxShadow: `0 0 28px ${settings.accent_color}55`,
            }}
          >
            <Cpu
              style={{
                width: `${Math.round(logoHeight * 0.52)}px`,
                height: `${Math.round(logoHeight * 0.52)}px`,
                color: "#020617",
              }}
            />
          </div>
        )}
      </div>

      {/* Huy hiệu đơn vị tổ chức HUD phát sáng */}
      {settings.org_name && (
        <div
          className="inline-flex items-center gap-2 rounded-full border px-5 py-1.5 tracking-[0.14em] uppercase backdrop-blur-md"
          style={{
            fontSize: `${orgFontSize}px`,
            fontFamily: getFontCss(settings.heading_font),
            fontWeight: 700,
            borderColor: settings.accent_color,
            backgroundColor: `${settings.accent_color}22`,
            color: settings.accent_color,
            boxShadow: `0 0 20px ${settings.accent_color}40`,
          }}
        >
          <span>{settings.org_name}</span>
          {badgeText && (
            <>
              <span className="opacity-50">•</span>
              <span style={{ color: settings.slogan_color }}>{badgeText}</span>
            </>
          )}
        </div>
      )}

      {/* Tên cuộc thi chính */}
      <h1
        className="leading-[1.12] tracking-tight max-w-5xl"
        style={{
          fontFamily: getFontCss(settings.heading_font),
          fontSize: `${titleFontSize}px`,
          fontWeight: settings.title_weight,
          color: heroTitleColor,
          filter: `drop-shadow(0 4px 24px ${settings.accent_color}4d)`,
        }}
      >
        {settings.contest_title}
      </h1>

      {/* Đường kẻ kim cương HUD */}
      <div className="flex items-center justify-center gap-3 my-0.5">
        <div
          className="w-16 h-0.5"
          style={{
            background: `linear-gradient(to right, transparent, ${settings.accent_color})`,
          }}
        />
        <div
          className="w-2.5 h-2.5 rotate-45 border-2"
          style={{
            borderColor: settings.accent_color,
            backgroundColor: `${settings.accent_color}4d`,
            boxShadow: `0 0 10px ${settings.accent_color}88`,
          }}
        />
        <div
          className="w-16 h-0.5"
          style={{
            background: `linear-gradient(to left, transparent, ${settings.accent_color})`,
          }}
        />
      </div>

      {/* Slogan cuộc thi */}
      {settings.slogan && (
        <p
          className="max-w-4xl leading-snug"
          style={{
            fontFamily: getFontCss(settings.body_font),
            fontSize: `${sloganFontSize}px`,
            fontWeight: settings.slogan_weight,
            color: settings.slogan_color,
            filter: `drop-shadow(0 2px 12px ${settings.accent_color}30)`,
          }}
        >
          “{settings.slogan}”
        </p>
      )}
    </div>
  );
}
