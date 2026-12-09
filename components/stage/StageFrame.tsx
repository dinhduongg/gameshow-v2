"use client";

import React, { useId } from "react";
import Link from "next/link";
import {
  Keyboard,
  Maximize2,
  Minimize2,
  Settings,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  getFontCss,
  getHeroTitleColor,
  isLightHexColor,
} from "@/lib/defaults";
import type { ContestSettings } from "@/lib/types";

export function HudCorners({ color }: { color: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute -top-0.5 -left-0.5 w-4 h-4 border-t-[3px] border-l-[3px] rounded-tl-lg pointer-events-none"
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className="absolute -top-0.5 -right-0.5 w-4 h-4 border-t-[3px] border-r-[3px] rounded-tr-lg pointer-events-none"
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-0.5 -left-0.5 w-4 h-4 border-b-[3px] border-l-[3px] rounded-bl-lg pointer-events-none"
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-0.5 -right-0.5 w-4 h-4 border-b-[3px] border-r-[3px] rounded-br-lg pointer-events-none"
        style={{ borderColor: color }}
      />
    </>
  );
}

interface StageFrameProps {
  settings: ContestSettings;
  children: React.ReactNode;
  preview?: boolean;
  locked?: boolean;
  showHudVector?: boolean;
  topLeft?: React.ReactNode;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  showShortcuts?: boolean;
  onToggleShortcuts?: () => void;
  realtimeConnected?: boolean;
}

export function StageFrame({
  settings,
  children,
  preview = false,
  locked = false,
  showHudVector = true,
  topLeft,
  soundEnabled = true,
  onToggleSound,
  isFullscreen = false,
  onToggleFullscreen,
  showShortcuts = false,
  onToggleShortcuts,
  realtimeConnected = false,
}: StageFrameProps) {
  const uid = useId().replace(/:/g, "");
  const grad1Id = `cyberGrad1_${uid}`;
  const grad2Id = `cyberGrad2_${uid}`;

  const hasBgImage =
    settings.background_mode === "image" && Boolean(settings.background_url);
  const overlayAlpha = Math.min(85, Math.max(0, settings.overlay_opacity)) / 100;
  const isLightTheme = !hasBgImage && isLightHexColor(settings.bg_color);
  const isDefaultCyber =
    settings.bg_color.toLowerCase() === "#020617" &&
    settings.accent_color.toLowerCase() === "#00f2fe";

  const ambientGradient = isLightTheme
    ? `radial-gradient(ellipse at 50% 0%, ${settings.accent_color}18 0%, transparent 60%), radial-gradient(circle at 85% 90%, ${settings.slogan_color}18 0%, transparent 45%), linear-gradient(180deg, ${settings.bg_color} 0%, #e2e8f0 100%)`
    : isDefaultCyber
      ? "radial-gradient(circle at 15% 15%, rgba(0, 242, 254, 0.18) 0%, transparent 40%), radial-gradient(circle at 85% 20%, rgba(99, 102, 241, 0.22) 0%, transparent 45%), radial-gradient(circle at 50% 88%, rgba(14, 165, 233, 0.24) 0%, transparent 50%), linear-gradient(135deg, #020617 0%, #071936 50%, #0284c7 100%)"
      : `radial-gradient(circle at 15% 15%, ${settings.accent_color}2e 0%, transparent 40%), radial-gradient(circle at 85% 20%, rgba(99, 102, 241, 0.22) 0%, transparent 45%), radial-gradient(circle at 50% 88%, ${settings.accent_color}38 0%, transparent 50%), linear-gradient(135deg, ${settings.bg_color} 0%, color-mix(in srgb, ${settings.bg_color} 68%, ${settings.accent_color} 32%) 55%, color-mix(in srgb, ${settings.bg_color} 42%, ${settings.accent_color} 58%) 100%)`;

  const gridLineColor = isLightTheme
    ? `${settings.accent_color}14`
    : `${settings.accent_color}0e`;

  return (
    <div
      className={`relative w-full overflow-hidden flex flex-col select-none ${
        preview ? "h-full" : "min-h-screen h-screen"
      }`}
      style={{
        backgroundColor: settings.bg_color,
        color: getHeroTitleColor(settings),
        fontFamily: getFontCss(settings.body_font),
        background: hasBgImage ? undefined : ambientGradient,
      }}
    >
      {/* Lớp 1: Ảnh nền tùy chỉnh + lớp phủ tối (hoặc Nền Gradient ánh sáng đa điểm ở container) */}
      {hasBgImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.background_url ?? ""}
            alt="Hình nền sân khấu"
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          />
          <div
            className="absolute inset-0 pointer-events-none transition-colors duration-300"
            style={{
              backgroundColor: `rgba(2, 6, 23, ${overlayAlpha})`,
            }}
          />
        </>
      ) : (
        <>
          {/* Lớp 2 + Lớp 3: Lưới kỹ thuật số 48x48 + Vector SVG mạch điện tử / lục giác / vòng HUD */}
          <div
            className={`absolute inset-0 pointer-events-none ${
              showHudVector ? "" : "opacity-75"
            }`}
            style={{
              backgroundImage: `linear-gradient(${gridLineColor} 1px, transparent 1px), linear-gradient(90deg, ${gridLineColor} 1px, transparent 1px)`,
              backgroundSize: "48px 48px",
            }}
          >
            {showHudVector && !isLightTheme && (
              <svg
                className="w-full h-full opacity-35"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMid slice"
              >
                <defs>
                  <linearGradient id={grad1Id} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={settings.accent_color} stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1" />
                  </linearGradient>
                  <linearGradient id={grad2Id} x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={settings.slogan_color} stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.06" />
                  </linearGradient>
                </defs>

                {/* Mạch điện tử góc trên trái */}
                <path
                  d="M0 120 H180 L240 180 H420"
                  stroke={`url(#${grad1Id})`}
                  strokeWidth="2"
                  fill="none"
                />
                <circle cx="420" cy="180" r="5" fill={settings.accent_color} />
                <path
                  d="M0 240 H110 L160 290 H310"
                  stroke={`url(#${grad1Id})`}
                  strokeWidth="1.5"
                  fill="none"
                />
                <circle cx="310" cy="290" r="4" fill={settings.slogan_color} />

                {/* Mạch điện tử góc trên phải */}
                <path
                  d="M1440 140 H1240 L1180 200 H980"
                  stroke={`url(#${grad2Id})`}
                  strokeWidth="2"
                  fill="none"
                />
                <circle cx="980" cy="200" r="5" fill={settings.accent_color} />
                <path
                  d="M1440 260 H1300 L1250 310 H1110"
                  stroke={`url(#${grad2Id})`}
                  strokeWidth="1.5"
                  fill="none"
                />
                <circle cx="1110" cy="310" r="4" fill={settings.slogan_color} />

                {/* Cụm lục giác công nghệ góc dưới */}
                <polygon
                  points="120,680 155,660 190,680 190,720 155,740 120,720"
                  stroke={settings.accent_color}
                  strokeWidth="1.2"
                  fill="none"
                  opacity="0.45"
                />
                <polygon
                  points="165,710 200,690 235,710 235,750 200,770 165,750"
                  stroke={settings.slogan_color}
                  strokeWidth="1.2"
                  fill="none"
                  opacity="0.35"
                />
                <polygon
                  points="1260,650 1295,630 1330,650 1330,690 1295,710 1260,690"
                  stroke={settings.accent_color}
                  strokeWidth="1.2"
                  fill="none"
                  opacity="0.45"
                />
                <polygon
                  points="1215,680 1250,660 1285,680 1285,720 1250,740 1215,720"
                  stroke="#6366f1"
                  strokeWidth="1.2"
                  fill="none"
                  opacity="0.35"
                />

                {/* Vòng tròn HUD nét đứt ở tâm */}
                <circle
                  cx="720"
                  cy="450"
                  r="390"
                  stroke={`url(#${grad1Id})`}
                  strokeWidth="1"
                  strokeDasharray="10 14"
                  fill="none"
                  opacity="0.4"
                />
                <circle
                  cx="720"
                  cy="450"
                  r="440"
                  stroke={`url(#${grad2Id})`}
                  strokeWidth="1"
                  strokeDasharray="4 18"
                  fill="none"
                  opacity="0.3"
                />
              </svg>
            )}
          </div>
        </>
      )}

      {/* Viền phát sáng đỉnh sân khấu HUD */}
      <div
        className="absolute top-0 inset-x-0 h-[3px] z-20 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${settings.accent_color} 35%, ${settings.slogan_color} 65%, transparent 100%)`,
          boxShadow: `0 0 16px ${settings.accent_color}88`,
        }}
      />

      {/* Thanh tiện ích nổi gọn (chỉ dùng icon để không làm rối sân khấu LED) */}
      {!preview && (
        <header
          aria-hidden={locked || undefined}
          className={`relative z-30 flex items-center justify-between gap-3 px-6 pt-3 pb-1 shrink-0 transition-opacity ${
            locked ? "pointer-events-none opacity-25" : ""
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">{topLeft}</div>

          <div className="flex items-center gap-1.5 shrink-0 opacity-60 hover:opacity-100 transition-opacity">
            {realtimeConnected && (
              <span
                title="Đã kết nối Supabase Realtime"
                className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-slate-950/50 border border-cyan-400/25"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              </span>
            )}

            {onToggleShortcuts && (
              <button
                type="button"
                onClick={onToggleShortcuts}
                title="Phím tắt bút trình chiếu"
                className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-slate-950/50 hover:bg-slate-900/80 border border-cyan-400/25 text-cyan-100 backdrop-blur-md transition cursor-pointer"
              >
                <Keyboard className="h-4 w-4" />
              </button>
            )}

            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                title={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
                className={`inline-flex items-center justify-center h-9 w-9 rounded-xl border backdrop-blur-md transition cursor-pointer ${
                  soundEnabled
                    ? "bg-slate-950/50 hover:bg-slate-900/80 border-cyan-400/25 text-cyan-100"
                    : "bg-red-950/70 hover:bg-red-900/80 border-red-400/50 text-red-200"
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
            )}

            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
                className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-slate-950/50 hover:bg-slate-900/80 border border-cyan-400/25 text-cyan-100 backdrop-blur-md transition cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
            )}

            <Link
              href="/admin"
              title="Trang quản trị (/admin)"
              className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-slate-950/50 hover:bg-slate-900/80 border border-cyan-400/25 text-cyan-100 backdrop-blur-md transition"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </header>
      )}

      {/* Nội dung chính sân khấu */}
      <main
        className={`relative z-10 flex-1 min-h-0 flex flex-col ${
          preview ? "p-4" : "px-6 md:px-12 pb-6 pt-1"
        }`}
      >
        {children}
      </main>

      {/* Lớp chắn ngăn mọi thao tác chuột/cảm ứng khi đang đếm ngược */}
      {!preview && locked && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 cursor-not-allowed"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        />
      )}

      {/* Modal hướng dẫn phím tắt bút trình chiếu */}
      {!preview && !locked && showShortcuts && onToggleShortcuts && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={onToggleShortcuts}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border border-cyan-400/40 bg-[#081c42]/95 p-6 text-slate-100 shadow-[0_0_40px_rgba(0,242,254,0.18)]"
            onClick={(e) => e.stopPropagation()}
          >
            <HudCorners color={settings.accent_color} />
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <Keyboard className="h-5 w-5 text-[#00f2fe]" />
                <h3 className="text-lg font-bold">
                  Phím tắt &amp; Bút trình chiếu (Remote)
                </h3>
              </div>
              <button
                type="button"
                onClick={onToggleShortcuts}
                className="rounded-lg p-1.5 hover:bg-white/10 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4 rounded-xl bg-slate-950/60 border border-cyan-500/20 px-4 py-3">
                <span className="text-cyan-100/90">
                  Chuyển bước tuần tự (Hiện câu hỏi → Đếm ngược → Mở đáp án →
                  Câu tiếp)
                </span>
                <div className="flex items-center gap-1 shrink-0 font-mono text-xs">
                  <kbd className="rounded bg-cyan-400/20 border border-cyan-400/30 px-2 py-1 text-cyan-200">
                    →
                  </kbd>
                  <kbd className="rounded bg-cyan-400/20 border border-cyan-400/30 px-2 py-1 text-cyan-200">
                    PgDn
                  </kbd>
                  <kbd className="rounded bg-cyan-400/20 border border-cyan-400/30 px-2 py-1 text-cyan-200">
                    Space
                  </kbd>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl bg-slate-950/60 border border-cyan-500/20 px-4 py-3">
                <span className="text-cyan-100/90">Quay lại câu trước</span>
                <div className="flex items-center gap-1 shrink-0 font-mono text-xs">
                  <kbd className="rounded bg-cyan-400/20 border border-cyan-400/30 px-2 py-1 text-cyan-200">
                    ←
                  </kbd>
                  <kbd className="rounded bg-cyan-400/20 border border-cyan-400/30 px-2 py-1 text-cyan-200">
                    PgUp
                  </kbd>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl bg-slate-950/60 border border-cyan-500/20 px-4 py-3">
                <span className="text-cyan-100/90">
                  Chọn nhanh đáp án A / B / C / D
                </span>
                <div className="flex items-center gap-1 shrink-0 font-mono text-xs">
                  <kbd className="rounded bg-cyan-400/20 border border-cyan-400/30 px-2 py-1 text-cyan-200">
                    1-4
                  </kbd>
                  <span className="text-cyan-200/75">hoặc</span>
                  <kbd className="rounded bg-cyan-400/20 border border-cyan-400/30 px-2 py-1 text-cyan-200">
                    A-D
                  </kbd>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl bg-slate-950/60 border border-cyan-500/20 px-4 py-3">
                <span className="text-cyan-100/90">
                  Bật / Tạm dừng đồng hồ đếm ngược
                </span>
                <kbd className="rounded bg-cyan-400/20 border border-cyan-400/30 px-2.5 py-1 font-mono text-xs text-cyan-200 shrink-0">
                  Enter
                </kbd>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
