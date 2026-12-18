"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Lock, Search, X } from "lucide-react";
import {
  getCardTextColor,
  getFontCss,
  isLightHexColor,
} from "@/lib/defaults";
import type { ContestSettings } from "@/lib/types";

export interface StageGridItem {
  key: string;
  lockKey: string;
  title: string;
  subtitle?: string;
}

interface StagePackageGridProps {
  settings: ContestSettings;
  items: StageGridItem[];
  lockedKeys: string[];
  loading: boolean;
  accentColor: string;
  durationLabel: string;
  emptyLabel?: string;
  emptyCtaLabel?: string;
  allLockedLabel?: string;
  searchPlaceholder?: string;
  hideLocked: boolean;
  showSearch: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCloseSearch: () => void;
  onSelectItem: (key: string) => void;
}

export function StagePackageGrid({
  settings,
  items,
  lockedKeys,
  loading,
  accentColor,
  durationLabel,
  emptyLabel = "Chưa có bộ đề nào",
  emptyCtaLabel = "Thêm bộ đề",
  allLockedLabel = "Tất cả bộ đề đã được thi xong",
  searchPlaceholder = "Gõ số hoặc tên...",
  hideLocked,
  showSearch,
  searchQuery,
  onSearchChange,
  onCloseSearch,
  onSelectItem,
}: StagePackageGridProps) {
  const cardTextColor = getCardTextColor(settings);
  const isLightCard = isLightHexColor(settings.card_color);

  const indexedItems = useMemo(
    () =>
      items.map((item, index) => ({
        item,
        index,
        isLocked: lockedKeys.includes(item.lockKey),
      })),
    [items, lockedKeys],
  );

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return indexedItems.filter(({ item, index, isLocked }) => {
      if (hideLocked && isLocked) return false;
      if (!q) return true;
      const numStr = String(index + 1).padStart(2, "0");
      return (
        item.title.toLowerCase().includes(q) ||
        numStr.includes(q) ||
        String(index + 1) === q
      );
    });
  }, [hideLocked, indexedItems, searchQuery]);

  if (loading) {
    return <div className="text-center py-12 opacity-75">Đang tải...</div>;
  }

  if (items.length === 0) {
    return (
      <div
        className="mx-auto max-w-md rounded-2xl border p-8 text-center backdrop-blur-md"
        style={{
          backgroundColor: `${settings.card_color}dd`,
          borderColor: `${accentColor}66`,
        }}
      >
        <p
          className="text-lg font-semibold mb-4"
          style={{ color: cardTextColor }}
        >
          {emptyLabel}
        </p>
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-slate-950 transition"
          style={{
            background: `linear-gradient(90deg, ${accentColor} 0%, #2563eb 100%)`,
          }}
        >
          {emptyCtaLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  // Tự động chọn mật độ cột & kích thước thẻ theo số lượng mục (không phân trang)
  const count = visibleItems.length;
  const density: "large" | "medium" | "compact" | "ultra" =
    count <= 3
      ? "large"
      : count <= 6
        ? "medium"
        : count <= 12
          ? "compact"
          : "ultra";

  const gridClass =
    count <= 1
      ? "grid-cols-1 max-w-md mx-auto"
      : count === 2
        ? "grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto"
        : count <= 6
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          : count <= 12
            ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
            : count <= 20
              ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
              : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6";

  const gapClass =
    density === "large"
      ? "gap-5"
      : density === "medium"
        ? "gap-4"
        : density === "compact"
          ? "gap-3.5"
          : "gap-2.5";

  const cardPaddingClass =
    density === "large"
      ? "p-6 gap-5"
      : density === "medium"
        ? "p-5 gap-4"
        : density === "compact"
          ? "p-4 gap-3"
          : "p-3.5 gap-2.5";

  const numberBadgeClass =
    density === "large"
      ? "h-11 w-11 text-base"
      : density === "medium"
        ? "h-10 w-10 text-base"
        : density === "compact"
          ? "h-9 w-9 text-sm"
          : "h-8 w-8 text-xs";

  const titleClass =
    density === "large"
      ? "text-xl"
      : density === "medium"
        ? "text-lg"
        : density === "compact"
          ? "text-base"
          : "text-sm";

  const cardSurface = isLightCard
    ? settings.card_color
    : `linear-gradient(135deg, ${settings.card_color}e0 0%, color-mix(in srgb, ${settings.card_color} 55%, #020617) 100%)`;

  return (
    <div className="w-full flex-1 min-h-0 flex flex-col gap-3">
      {/* Thanh tìm nhanh gọn (chỉ hiện khi kỹ thuật viên bấm nút kính lúp) */}
      {showSearch && (
        <div className="mx-auto w-full max-w-md shrink-0">
          <div className="relative">
            <Search className="h-4 w-4 text-cyan-300/75 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full rounded-xl border border-cyan-400/40 bg-slate-950/80 pl-10 pr-9 py-2 text-sm text-white placeholder:text-cyan-200/50 backdrop-blur-md focus:border-[#00f2fe] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                onCloseSearch();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Vùng lưới chiếm trọn chiều cao còn lại, cuộn dọc mượt khi rất nhiều mục */}
      {visibleItems.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div
            className="rounded-2xl border px-6 py-5 text-center backdrop-blur-md"
            style={{
              backgroundColor: `${settings.card_color}d0`,
              borderColor: `${accentColor}45`,
              color: cardTextColor,
            }}
          >
            <p className="text-base font-semibold">
              {hideLocked && !searchQuery
                ? allLockedLabel
                : "Không tìm thấy kết quả phù hợp"}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-1 py-1 flex flex-col">
          <div className={`grid w-full my-auto ${gridClass} ${gapClass}`}>
            {visibleItems.map(({ item, index, isLocked }) => (
              <button
                key={item.key}
                type="button"
                disabled={isLocked}
                title={item.title}
                onClick={() => onSelectItem(item.key)}
                className={`group relative overflow-hidden rounded-2xl text-left transition-all duration-200 backdrop-blur-md flex flex-col justify-between ${cardPaddingClass} ${
                  isLocked
                    ? "opacity-40 grayscale cursor-not-allowed"
                    : "hover:-translate-y-0.5 hover:brightness-110 cursor-pointer"
                }`}
                style={{
                  background: cardSurface,
                  border: `1.5px solid ${
                    isLocked ? "rgba(255,255,255,0.16)" : `${accentColor}80`
                  }`,
                  boxShadow: isLocked
                    ? "0 6px 18px rgba(0,0,0,0.35)"
                    : `0 10px 26px rgba(0, 0, 0, 0.42), 0 0 18px ${accentColor}1c`,
                }}
              >
                <div className="relative flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex shrink-0 items-center justify-center rounded-xl font-extrabold ${numberBadgeClass}`}
                    style={{
                      background: isLocked
                        ? "rgba(255,255,255,0.1)"
                        : `linear-gradient(135deg, ${accentColor} 0%, #0284c7 100%)`,
                      color: isLocked ? "rgba(255,255,255,0.65)" : "#020617",
                      boxShadow: isLocked
                        ? undefined
                        : `0 0 14px ${accentColor}4d`,
                      fontFamily: getFontCss(settings.heading_font),
                    }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {isLocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white/80">
                      <Lock className="h-3 w-3" />
                      Đã thi
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: isLightCard
                          ? "rgba(15, 23, 42, 0.08)"
                          : "rgba(255, 255, 255, 0.1)",
                        color: cardTextColor,
                      }}
                    >
                      <Clock className="h-3 w-3 opacity-80" />
                      {durationLabel}
                    </span>
                  )}
                </div>

                <div className="relative flex items-end justify-between gap-2 min-w-0">
                  <div className="min-w-0">
                    <h3
                      className={`font-bold leading-snug line-clamp-2 ${titleClass}`}
                      style={{
                        fontFamily: getFontCss(settings.heading_font),
                        color: cardTextColor,
                      }}
                    >
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <p
                        className={`opacity-75 mt-0.5 ${
                          density === "ultra" ? "text-xs" : "text-xs sm:text-sm"
                        }`}
                        style={{ color: cardTextColor }}
                      >
                        {item.subtitle}
                      </p>
                    )}
                  </div>

                  {isLocked ? (
                    <Lock className="h-4 w-4 shrink-0 opacity-65" />
                  ) : (
                    <ArrowRight
                      className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"
                      style={{ color: accentColor }}
                    />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
