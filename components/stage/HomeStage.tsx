"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ListChecks, MessageSquareQuote } from "lucide-react";
import {
  getCardTextColor,
  getFontCss,
  groupByPackage,
  isLightHexColor,
} from "@/lib/defaults";
import { useStage } from "./StageContext";
import { HudCorners, StageFrame } from "./StageFrame";
import { StageHeaderHero } from "./StageHeaderHero";

export function HomeStage() {
  const {
    settings,
    mcqs,
    scenarios,
    loading,
    realtimeConnected,
    soundEnabled,
    toggleSound,
    isFullscreen,
    toggleFullscreen,
    showShortcuts,
    setShowShortcuts,
  } = useStage();

  const mcqPackages = useMemo(() => groupByPackage(mcqs), [mcqs]);
  const scenarioPackages = useMemo(() => groupByPackage(scenarios), [scenarios]);
  const cardTextColor = getCardTextColor(settings);
  const isLightCard = isLightHexColor(settings.card_color);

  const cardSurface = isLightCard
    ? settings.card_color
    : `linear-gradient(135deg, ${settings.card_color}e0 0%, color-mix(in srgb, ${settings.card_color} 55%, #020617) 100%)`;

  return (
    <StageFrame
      settings={settings}
      showHudVector
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      isFullscreen={isFullscreen}
      onToggleFullscreen={toggleFullscreen}
      showShortcuts={showShortcuts}
      onToggleShortcuts={() => setShowShortcuts((v) => !v)}
      realtimeConnected={realtimeConnected}
    >
      <div className="flex-1 flex flex-col items-center justify-center gap-8 lg:gap-12 max-w-6xl w-full mx-auto">
        <StageHeaderHero settings={settings} />

        {/* 2 lựa chọn phần thi chính phong cách Cyber HUD */}
        <div className="w-full max-w-4xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Option 1: Thi Trắc nghiệm */}
            <Link
              href="/trac-nghiem"
              className="group relative rounded-2xl p-8 transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between gap-6 backdrop-blur-md"
              style={{
                background: cardSurface,
                border: `1.5px solid ${settings.accent_color}85`,
                boxShadow: `0 10px 30px rgba(0, 0, 0, 0.45), 0 0 24px ${settings.accent_color}22`,
              }}
            >
              <HudCorners color={settings.accent_color} />

              <div className="relative flex items-center justify-between gap-4">
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${settings.accent_color} 0%, #0284c7 100%)`,
                    boxShadow: `0 0 18px ${settings.accent_color}66`,
                    color: "#020617",
                  }}
                >
                  <ListChecks className="h-9 w-9" />
                </div>
                <ArrowRight
                  className="h-6 w-6 transition-transform group-hover:translate-x-1.5"
                  style={{ color: settings.accent_color }}
                />
              </div>

              <div className="relative space-y-1.5">
                <h2
                  className="text-2xl md:text-3xl font-extrabold tracking-tight"
                  style={{
                    fontFamily: getFontCss(settings.heading_font),
                    color: cardTextColor,
                  }}
                >
                  THI TRẮC NGHIỆM
                </h2>
                {!loading && (
                  <p
                    className="text-sm font-medium opacity-75"
                    style={{ color: cardTextColor }}
                  >
                    {mcqPackages.length} bộ đề • {mcqs.length} câu hỏi
                  </p>
                )}
              </div>
            </Link>

            {/* Option 2: Thi Tình huống */}
            <Link
              href="/tinh-huong"
              className="group relative rounded-2xl p-8 transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between gap-6 backdrop-blur-md"
              style={{
                background: cardSurface,
                border: `1.5px solid ${settings.accent_color}85`,
                boxShadow: `0 10px 30px rgba(0, 0, 0, 0.45), 0 0 24px ${settings.accent_color}22`,
              }}
            >
              <HudCorners color={settings.accent_color} />

              <div className="relative flex items-center justify-between gap-4">
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${settings.slogan_color} 0%, ${settings.accent_color} 100%)`,
                    boxShadow: `0 0 18px ${settings.accent_color}55`,
                    color: "#020617",
                  }}
                >
                  <MessageSquareQuote className="h-9 w-9" />
                </div>
                <ArrowRight
                  className="h-6 w-6 transition-transform group-hover:translate-x-1.5"
                  style={{ color: settings.accent_color }}
                />
              </div>

              <div className="relative space-y-1.5">
                <h2
                  className="text-2xl md:text-3xl font-extrabold tracking-tight"
                  style={{
                    fontFamily: getFontCss(settings.heading_font),
                    color: cardTextColor,
                  }}
                >
                  THI TÌNH HUỐNG
                </h2>
                {!loading && (
                  <p
                    className="text-sm font-medium opacity-75"
                    style={{ color: cardTextColor }}
                  >
                    {scenarioPackages.length} bộ đề • {scenarios.length} tình
                    huống
                  </p>
                )}
              </div>
            </Link>
          </div>
        </div>
      </div>
    </StageFrame>
  );
}
