"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Home,
  LayoutGrid,
  LockOpen,
  Pause,
  Play,
  RotateCcw,
  Search,
  Trophy,
  X,
} from "lucide-react";
import {
  getCardTextColor,
  getFontCss,
  isLightHexColor,
  sortScenarios,
} from "@/lib/defaults";
import { soundEngine } from "@/lib/sound";
import { useStage } from "./StageContext";
import { HudCorners, StageFrame } from "./StageFrame";
import { StageHeaderHero } from "./StageHeaderHero";
import { StagePackageGrid } from "./StagePackageGrid";
import { StageTimerBox, setTimerRingProgress } from "./StageTimerBox";

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ScenarioStage() {
  const {
    settings,
    scenarios,
    loading,
    realtimeConnected,
    soundEnabled,
    toggleSound,
    isFullscreen,
    toggleFullscreen,
    showShortcuts,
    setShowShortcuts,
    lockedPackages,
    markPackageCompleted,
    resetLockedPackages,
  } = useStage();

  const orderedScenarios = useMemo(() => sortScenarios(scenarios), [scenarios]);

  const [selectedScenarioId, setSelectedScenarioId] = useState<number | null>(
    null,
  );
  const [displayedTime, setDisplayedTime] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [finished, setFinished] = useState(false);
  const [hideLocked, setHideLocked] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const remainingMsRef = useRef<number | null>(null);
  const timerRingRef = useRef<SVGRectElement | null>(null);

  const currentScenario = useMemo(
    () =>
      orderedScenarios.find((item) => item.id === selectedScenarioId) ?? null,
    [orderedScenarios, selectedScenarioId],
  );

  const isInteractionLocked = timerRunning && settings.lock_during_countdown;
  const cardTextColor = getCardTextColor(settings);
  const isLightCard = isLightHexColor(settings.card_color);
  const timeLeft = displayedTime ?? settings.scenario_duration;

  const getScenarioLockKey = useCallback(
    (scenario: { title: string; id: number }) =>
      scenario.title.trim() || `Câu ${scenario.id}`,
    [],
  );

  const startScenario = useCallback(
    (idStr: string) => {
      const id = Number(idStr);
      const found = orderedScenarios.find((item) => item.id === id);
      if (!found) return;
      if (lockedPackages.scenario.includes(getScenarioLockKey(found))) return;

      setSelectedScenarioId(id);
      remainingMsRef.current = null;
      setDisplayedTime(null);
      setTimerRunning(false);
      setShowGuide(false);
      setFinished(false);
      soundEngine.playLock();
    },
    [getScenarioLockKey, lockedPackages.scenario, orderedScenarios],
  );

  const handleBackToList = useCallback(() => {
    if (isInteractionLocked) return;
    setSelectedScenarioId(null);
    remainingMsRef.current = null;
    setDisplayedTime(null);
    setTimerRunning(false);
    setShowGuide(false);
    setFinished(false);
  }, [isInteractionLocked]);

  const handleFinishScenario = useCallback(() => {
    if (!currentScenario || isInteractionLocked) return;
    markPackageCompleted("scenario", getScenarioLockKey(currentScenario));
    setTimerRunning(false);
    setShowGuide(false);
    setFinished(true);
    soundEngine.playCorrect();
  }, [
    currentScenario,
    getScenarioLockKey,
    isInteractionLocked,
    markPackageCompleted,
  ]);

  const handleResetTimer = useCallback(() => {
    if (isInteractionLocked) return;
    setTimerRunning(false);
    remainingMsRef.current = null;
    setDisplayedTime(null);
    soundEngine.playLock();
  }, [isInteractionLocked]);

  const handleToggleTimer = useCallback(() => {
    if (isInteractionLocked) return;
    if (timeLeft <= 0) {
      remainingMsRef.current = settings.scenario_duration * 1000;
      setDisplayedTime(settings.scenario_duration);
      setTimerRunning(true);
      soundEngine.playLock();
      return;
    }
    if (remainingMsRef.current === null) {
      remainingMsRef.current = settings.scenario_duration * 1000;
      setDisplayedTime(settings.scenario_duration);
    }
    setTimerRunning((prev) => !prev);
  }, [isInteractionLocked, settings.scenario_duration, timeLeft]);

  // Cập nhật vòng tiến độ quanh ô đồng hồ khi không chạy
  useEffect(() => {
    if (timerRunning) return;
    const totalMs = Math.max(1, settings.scenario_duration) * 1000;
    const currentMs = remainingMsRef.current ?? totalMs;
    setTimerRingProgress(timerRingRef.current, currentMs / totalMs);
  }, [selectedScenarioId, displayedTime, settings.scenario_duration, timerRunning]);

  // Đồng hồ đếm ngược 60fps bằng requestAnimationFrame
  useEffect(() => {
    if (!timerRunning) return;

    const totalMs = Math.max(1, settings.scenario_duration) * 1000;
    if (remainingMsRef.current === null) {
      remainingMsRef.current = totalMs;
    }

    let lastFrameTime = performance.now();
    let lastShownSecond = Math.ceil(remainingMsRef.current / 1000);
    let rafId = 0;

    const frame = (now: number) => {
      const delta = now - lastFrameTime;
      lastFrameTime = now;

      const nextMs = Math.max(0, (remainingMsRef.current ?? totalMs) - delta);
      remainingMsRef.current = nextMs;

      setTimerRingProgress(timerRingRef.current, nextMs / totalMs);

      const nextSec = Math.ceil(nextMs / 1000);
      if (nextSec !== lastShownSecond) {
        lastShownSecond = nextSec;
        setDisplayedTime(nextSec);
        if (nextSec > 0 && nextSec <= 5) {
          soundEngine.playTick(nextSec <= 3);
        }
      }

      if (nextMs <= 0) {
        setDisplayedTime(0);
        setTimerRunning(false);
        soundEngine.playTimeUp();
        return;
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [settings.scenario_duration, timerRunning]);

  // Phím tắt điều khiển cho Phần 2
  useEffect(() => {
    if (!currentScenario) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isInteractionLocked) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (finished) return;

      if (e.key === "Enter") {
        e.preventDefault();
        handleToggleTimer();
      } else if (e.key === "Escape") {
        setShowGuide(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentScenario, finished, handleToggleTimer, isInteractionLocked]);

  const topLeftControls = currentScenario ? (
    <div className="flex items-center gap-2">
      <button
        type="button"
        title="Chọn câu khác"
        onClick={handleBackToList}
        className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-black/35 hover:bg-black/60 border border-white/15 text-white/90 backdrop-blur-md transition cursor-pointer opacity-70 hover:opacity-100"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
      <Link
        href="/"
        title="Trang chủ"
        className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-black/35 hover:bg-black/60 border border-white/15 text-white/90 backdrop-blur-md transition opacity-70 hover:opacity-100"
      >
        <Home className="h-4 w-4" />
      </Link>
    </div>
  ) : (
    <div className="flex items-center gap-2">
      <Link
        href="/"
        title="Về màn hình chính"
        className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-black/35 hover:bg-black/60 border border-white/15 text-white/95 backdrop-blur-md transition opacity-75 hover:opacity-100"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>
      {lockedPackages.scenario.length > 0 && (
        <>
          <button
            type="button"
            title={
              hideLocked ? "Hiện lại các câu đã thi" : "Ẩn các câu đã thi"
            }
            onClick={() => setHideLocked((v) => !v)}
            className={`inline-flex items-center justify-center h-9 w-9 rounded-xl border backdrop-blur-md transition cursor-pointer ${
              hideLocked
                ? "bg-cyan-500/25 border-cyan-400/60 text-cyan-200 opacity-100"
                : "bg-black/35 hover:bg-black/60 border-white/15 text-white/90 opacity-65 hover:opacity-100"
            }`}
          >
            {hideLocked ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            title="Mở khóa toàn bộ câu Tình huống"
            onClick={() => {
              if (window.confirm("Mở khóa lại tất cả câu Tình huống đã thi?")) {
                resetLockedPackages("scenario");
                setHideLocked(false);
              }
            }}
            className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-black/35 hover:bg-black/60 border border-white/15 text-white/90 backdrop-blur-md transition opacity-65 hover:opacity-100 cursor-pointer"
          >
            <LockOpen className="h-4 w-4" />
          </button>
        </>
      )}
      {orderedScenarios.length > 10 && (
        <button
          type="button"
          title="Tìm nhanh câu tình huống"
          onClick={() => {
            setShowSearch((v) => {
              if (v) setSearchQuery("");
              return !v;
            });
          }}
          className={`inline-flex items-center justify-center h-9 w-9 rounded-xl border backdrop-blur-md transition cursor-pointer ${
            showSearch
              ? "bg-cyan-500/25 border-cyan-400/60 text-cyan-200 opacity-100"
              : "bg-black/35 hover:bg-black/60 border-white/15 text-white/90 opacity-65 hover:opacity-100"
          }`}
        >
          <Search className="h-4 w-4" />
        </button>
      )}
    </div>
  );

  // MÀN HÌNH 1: CHỌN CÂU TÌNH HUỐNG ĐỘC LẬP (HIỂN THỊ THEO TITLE: CÂU 1, CÂU 2, ...)
  if (!currentScenario) {
    const isManyScenarios = orderedScenarios.length >= 7;

    return (
      <StageFrame
        settings={settings}
        topLeft={topLeftControls}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        showShortcuts={showShortcuts}
        onToggleShortcuts={() => setShowShortcuts((v) => !v)}
        realtimeConnected={realtimeConnected}
      >
        <div
          className={`flex-1 min-h-0 flex flex-col items-center w-full mx-auto ${
            isManyScenarios
              ? "max-w-7xl gap-3.5 justify-start"
              : "max-w-6xl gap-6 justify-center"
          }`}
        >
          <StageHeaderHero
            settings={settings}
            compact
            layout={isManyScenarios ? "dense" : "stacked"}
            badgeText="THI TÌNH HUỐNG"
          />

          <StagePackageGrid
            settings={settings}
            items={orderedScenarios.map((item) => ({
              key: String(item.id),
              lockKey: getScenarioLockKey(item),
              title: item.title,
            }))}
            lockedKeys={lockedPackages.scenario}
            loading={loading}
            accentColor={settings.accent_color}
            durationLabel={formatClock(settings.scenario_duration)}
            emptyLabel="Chưa có câu tình huống nào"
            emptyCtaLabel="Thêm tình huống"
            allLockedLabel="Tất cả câu tình huống đã được thi xong"
            searchPlaceholder="Gõ số hoặc tiêu đề câu..."
            hideLocked={hideLocked}
            showSearch={showSearch}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onCloseSearch={() => setShowSearch(false)}
            onSelectItem={startScenario}
          />
        </div>
      </StageFrame>
    );
  }

  // MÀN HÌNH HOÀN THÀNH CÂU TÌNH HUỐNG
  if (finished) {
    return (
      <StageFrame
        settings={settings}
        topLeft={topLeftControls}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        showShortcuts={showShortcuts}
        onToggleShortcuts={() => setShowShortcuts((v) => !v)}
        realtimeConnected={realtimeConnected}
      >
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 max-w-3xl mx-auto animate-reveal-pop">
          <div
            className="flex h-24 w-24 items-center justify-center rounded-3xl border-2 shadow-2xl"
            style={{
              backgroundColor: `${settings.accent_color}22`,
              borderColor: `${settings.accent_color}88`,
              color: settings.accent_color,
            }}
          >
            <Trophy className="h-12 w-12" />
          </div>

          <div className="space-y-2">
            <p
              className="text-sm font-bold uppercase tracking-[0.2em]"
              style={{ color: settings.slogan_color }}
            >
              {currentScenario.title}
            </p>
            <h2
              className="text-4xl md:text-5xl font-extrabold"
              style={{
                fontFamily: getFontCss(settings.heading_font),
                color: settings.text_color,
              }}
            >
              HOÀN THÀNH!
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleBackToList}
              className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-base font-bold text-slate-950 transition cursor-pointer"
              style={{
                background: `linear-gradient(90deg, ${settings.accent_color} 0%, #2563eb 100%)`,
                boxShadow: `0 0 14px ${settings.accent_color}4d`,
              }}
            >
              <LayoutGrid className="h-5 w-5" />
              Chọn câu khác
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-black/35 hover:bg-black/55 px-6 py-3 text-base font-bold transition"
            >
              <Home className="h-5 w-5" />
              Trang chủ
            </Link>
          </div>
        </div>
      </StageFrame>
    );
  }

  // MÀN HÌNH 2: TRÌNH CHIẾU CÂU TÌNH HUỐNG ĐỘC LẬP
  const isUrgent = timerRunning && timeLeft > 0 && timeLeft <= 5;
  const isTimeUp = timeLeft === 0;

  return (
    <StageFrame
      settings={settings}
      locked={isInteractionLocked}
      showHudVector={false}
      topLeft={topLeftControls}
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      isFullscreen={isFullscreen}
      onToggleFullscreen={toggleFullscreen}
      showShortcuts={showShortcuts}
      onToggleShortcuts={() => setShowShortcuts((v) => !v)}
      realtimeConnected={realtimeConnected}
    >
      <div className="flex-1 min-h-0 flex flex-col justify-between gap-4 max-w-7xl w-full mx-auto">
        {/* Tiêu đề câu tình huống & Đồng hồ đếm ngược */}
        <div className="flex items-center justify-between gap-4 shrink-0">
          <div
            className="rounded-2xl border px-5 py-2.5 backdrop-blur-md max-w-[60%]"
            style={{
              backgroundColor: `${settings.card_color}dd`,
              borderColor: `${settings.accent_color}66`,
            }}
          >
            <span
              className="text-xl md:text-2xl font-extrabold uppercase block truncate"
              style={{
                fontFamily: getFontCss(settings.heading_font),
                color: isLightCard ? "#0284c7" : settings.accent_color,
              }}
            >
              {currentScenario.title}
            </span>
          </div>

          {/* Đồng hồ đếm ngược riêng + nút Play / Pause / Reset */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleTimer}
              disabled={isInteractionLocked}
              title={timerRunning ? "Tạm dừng (Enter)" : "Bắt đầu (Enter)"}
              className="inline-flex items-center justify-center h-11 w-11 rounded-xl text-slate-950 transition hover:brightness-110 disabled:opacity-30 cursor-pointer shadow-lg"
              style={{
                background: timerRunning
                  ? "linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%)"
                  : `linear-gradient(90deg, ${settings.accent_color} 0%, #2563eb 100%)`,
              }}
            >
              {timerRunning ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleResetTimer}
              disabled={isInteractionLocked}
              title="Đặt lại đồng hồ"
              className="inline-flex items-center justify-center h-11 w-11 rounded-xl border border-white/20 bg-black/40 hover:bg-black/60 disabled:opacity-30 transition cursor-pointer"
            >
              <RotateCcw className="h-5 w-5" />
            </button>

            <StageTimerBox
              settings={settings}
              displayText={formatClock(timeLeft)}
              accentColor={settings.accent_color}
              isUrgent={isUrgent}
              isTimeUp={isTimeUp}
              ringRef={timerRingRef}
            />
          </div>
        </div>

        {/* Khung đề bài tình huống HUD có 4 góc định vị Sci-Fi */}
        <div
          className="relative flex-1 min-h-0 rounded-2xl p-7 md:p-10 backdrop-blur-md flex flex-col justify-center gap-5 overflow-y-auto custom-scrollbar"
          style={{
            backgroundColor: isLightCard
              ? settings.card_color
              : `${settings.card_color}eb`,
            border: `1.5px solid ${settings.accent_color}`,
            boxShadow: `0 0 32px ${settings.accent_color}29, inset 0 0 24px ${settings.accent_color}14`,
          }}
        >
          <HudCorners color={settings.accent_color} />

          <p
            className="leading-relaxed whitespace-pre-line"
            style={{
              fontFamily: getFontCss(settings.body_font),
              fontSize: `${settings.question_size}px`,
              fontWeight: settings.question_weight,
              color: cardTextColor,
            }}
          >
            {currentScenario.content}
          </p>
        </div>

        {/* Thanh điều khiển dưới cùng */}
        <div
          className={`flex items-center justify-between gap-3 pt-1 shrink-0 transition-opacity ${
            isInteractionLocked ? "pointer-events-none opacity-30" : ""
          }`}
        >
          <button
            type="button"
            onClick={handleBackToList}
            disabled={isInteractionLocked}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-slate-950/60 hover:bg-slate-900/80 disabled:opacity-30 px-4 py-2.5 text-sm font-semibold text-cyan-100 backdrop-blur-md transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Danh sách
          </button>

          <button
            type="button"
            disabled={isInteractionLocked}
            onClick={() => setShowGuide((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl border-2 px-5 py-2.5 text-sm md:text-base font-bold transition cursor-pointer backdrop-blur-md hover:brightness-110 disabled:opacity-30"
            style={{
              backgroundColor: showGuide
                ? "rgba(16, 185, 129, 0.25)"
                : `${settings.card_color}e0`,
              borderColor: showGuide ? "#34d399" : `${settings.accent_color}88`,
              color: showGuide
                ? "#6ee7b7"
                : isLightCard
                  ? "#0284c7"
                  : settings.accent_color,
            }}
          >
            <ClipboardCheck className="h-5 w-5" />
            Gợi ý chấm điểm
          </button>

          <button
            type="button"
            onClick={handleFinishScenario}
            disabled={isInteractionLocked}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm md:text-base font-extrabold text-slate-950 disabled:opacity-30 transition hover:brightness-110 cursor-pointer"
            style={{
              background: `linear-gradient(90deg, ${settings.accent_color} 0%, #2563eb 100%)`,
              boxShadow: `0 0 14px ${settings.accent_color}4d`,
            }}
          >
            <CheckCircle2 className="h-5 w-5" />
            Hoàn thành
          </button>
        </div>
      </div>

      {/* Bảng Gợi ý chấm điểm cho Ban giám khảo */}
      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-6"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="animate-reveal-pop relative w-full max-w-4xl max-h-[82vh] flex flex-col rounded-2xl border-2 border-emerald-400/50 bg-slate-950/95 text-slate-100 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-emerald-500/15 px-7 py-5">
              <div className="flex items-center gap-3">
                <ClipboardCheck className="h-6 w-6 text-emerald-400" />
                <h3 className="text-lg md:text-xl font-bold text-white">
                  Gợi ý chấm điểm — {currentScenario.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-xl p-2 hover:bg-white/10 transition cursor-pointer"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-7 overflow-y-auto custom-scrollbar">
              {currentScenario.grading_guide ? (
                <p
                  className="text-lg md:text-xl leading-relaxed whitespace-pre-line text-slate-100"
                  style={{ fontFamily: getFontCss(settings.body_font) }}
                >
                  {currentScenario.grading_guide}
                </p>
              ) : (
                <p className="text-base text-slate-400 italic">
                  Chưa có gợi ý chấm điểm.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </StageFrame>
  );
}
