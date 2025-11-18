"use client";

import React, { useMemo, useState, useRef } from "react";

import { motion, AnimatePresence } from "framer-motion";
import { Stamp } from "lucide-react";
import { ChevronDown, ChevronUp } from "lucide-react";
/* TradingView-style follow tooltip update
   - tooltip follows mouse (smooth spring)
   - pointer-events: none so it doesn't block clicks
   - auto-position to viewport (right/left/top/bottom)
*/

const WEEKDAYS = [1, 2, 3, 4, 5];

function Pie({ intraday = 0, positional = 0, size = 64 }) {
  const total = intraday + positional || 1;
  const a = (intraday / total) * Math.PI * 2;
  const large = a > Math.PI;
  const r = size / 2;
  const cx = r;
  const cy = r;
  const x = cx + r * Math.cos(a - Math.PI / 2);
  const y = cy + r * Math.sin(a - Math.PI / 2);
  const d = `M ${cx} ${cy - r} A ${r} ${r} 0 ${large ? 1 : 0} 1 ${x} ${y} L ${cx} ${cy} Z`;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="#e5e7eb" />
      <path d={d} fill="#10b981" />
      <path d={`M ${x} ${y} A ${r} ${r} 0 ${large ? 0 : 1} 1 ${cx} ${cy - r} L ${cx} ${cy} Z`} fill="#f87171" />
    </svg>
  );
}

/* (Mapper helpers kept for completeness; unchanged) */
export const mapZerodha = (orders) => {
  const map = {};
  orders.forEach((o) => {
    const iso = new Date(o.timestamp).toISOString().slice(0, 10);
    if (!map[iso]) map[iso] = [];
    map[iso].push({
      pnl: Number(o.pnl || o.profit || 0),
      note: o.tag || "",
      time: new Date(o.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      type: o.is_intraday ? "intraday" : "positional",
      symbol: o.tradingsymbol || o.symbol,
    });
  });
  return convertMapToArray(map);
};
export const mapAngel = (trades) => {
  const map = {};
  trades.forEach((t) => {
    const iso = new Date(t.tradeDate).toISOString().slice(0, 10);
    if (!map[iso]) map[iso] = [];
    map[iso].push({
      pnl: Number(t.pnl || 0),
      note: t.notes || "",
      time: t.time || "",
      type: t.is_intraday ? "intraday" : "positional",
      symbol: t.symbol,
    });
  });
  return convertMapToArray(map);
};
export const mapFyers = (items) => {
  const map = {};
  items.forEach((it) => {
    const iso = new Date(it.date).toISOString().slice(0, 10);
    if (!map[iso]) map[iso] = [];
    map[iso].push({
      pnl: Number(it.pnl || 0),
      note: it.note || "",
      time: it.time || "",
      type: it.trade_type || "positional",
      symbol: it.symbol,
    });
  });
  return convertMapToArray(map);
};
export const mapUpstox = (arr) => {
  const map = {};
  arr.forEach((r) => {
    const iso = new Date(r.date).toISOString().slice(0, 10);
    if (!map[iso]) map[iso] = [];
    map[iso].push({
      pnl: Number(r.pnl || 0),
      note: r.remarks || "",
      time: r.time || "",
      type: r.isIntraday ? "intraday" : "positional",
      symbol: r.symbol,
    });
  });
  return convertMapToArray(map);
};
const convertMapToArray = (map) => Object.entries(map).map(([date, trades]) => ({ date, trades }));
function formatLocalISO(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
export default function PnLCalendarHeatmap({
  data = [],
  year = new Date().getFullYear(),
  currency = "INR",
  holidays = [],
  showWeekNumbers = true,
  charges = {},
}) {
  const formatter = useMemo(
    () => new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }),
    [currency],
  );

  const toISO = (d) => formatLocalISO(d);

  // Build months (Mon-Fri) for the year
  const months = useMemo(() => {
    const monthsArr = [];
    for (let m = 0; m < 12; m++) {
      const first = new Date(year, m, 1);
      const weeks = [];
      const cursor = new Date(first);
      while (cursor.getMonth() === m) {
        if (cursor.getDay() !== 0 && cursor.getDay() !== 6) {
          const weekIndex = Math.floor((cursor.getDate() + (first.getDay() === 0 ? 6 : first.getDay() - 1) - 1) / 7);
          if (!weeks[weekIndex]) weeks[weekIndex] = {};
          weeks[weekIndex][cursor.getDay()] = { date: new Date(cursor) };
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      monthsArr.push({
        name: first.toLocaleString(undefined, { month: "long" }),
        monthIndex: m,
        weeks: weeks.map((w, i) => ({ weekNo: i + 1, days: w || {} })),
      });
    }
    return monthsArr;
  }, [year]);

  // Normalize data: accept {date,trades} or arrays from mappers
  const normalized = useMemo(() => {
    const map = {};
    data.forEach((d) => {
      if (!d) return;
      if (d.date) {
        const iso = d.date;
        if (!map[iso]) map[iso] = [];
        const trades = Array.isArray(d.trades) ? d.trades : d.trade ? [d.trade] : [];
        trades.forEach((t) => {
          map[iso].push({
            pnl: Number(t.pnl || t.profit || 0),
            time: t.time || t.timestamp || "",
            symbol: t.symbol || t.tradingsymbol || "—",
            quantity: t.quantity || t.qty || 0,
            buyValue: t.buyValue || t.buy_value || 0,
            buyPrice: t.buyPrice || t.buy_price || 0,
            sellValue: t.sellValue || t.sell_value || 0,
            sellPrice: t.sellPrice || t.sell_price || 0,
          });
        });
      } else if (Array.isArray(d)) {
        d.forEach((x) => {
          if (!x.date) return;
          if (!map[x.date]) map[x.date] = [];
          (x.trades || []).forEach((t) => map[x.date].push(t));
        });
      }
    });
    return map;
  }, [data]);

  const totalMap = useMemo(() => {
    const t = {};
    Object.keys(normalized).forEach((iso) => {
      t[iso] = normalized[iso].reduce((s, tr) => s + (Number(tr.pnl) || 0), 0);
    });
    return t;
  }, [normalized]);

  const countMap = useMemo(() => {
    const c = {};
    Object.keys(normalized).forEach((iso) => {
      c[iso] = normalized[iso].length;
    });
    return c;
  }, [normalized]);

  const monthlyTotals = useMemo(() => {
    const totals = {};
    Object.keys(totalMap).forEach((iso) => {
      const d = new Date(iso);
      const key = d.toLocaleString(undefined, { month: "long" });
      totals[key] = (totals[key] || 0) + totalMap[iso];
    });
    return totals;
  }, [totalMap]);

  const holidaySet = useMemo(() => new Set(holidays), [holidays]);

  // color palette (supports light/dark detection if needed)
  const getBaseColor = (total) => {
    if (total == null) return "#f3f4f6";
    if (total >= 5000) return "#16a34a";
    if (total >= 1000) return "#4ade80";
    if (total > 0) return "#bbf7d0";
    if (total <= -5000) return "#b91c1c";
    if (total <= -1000) return "#f87171";
    if (total < 0) return "#fecaca";
    return "#e5e7eb";
  };

  const getColorWithIntensity = (iso) => {
    const total = totalMap[iso];
    const count = countMap[iso] || 0;
    const base = getBaseColor(total);
    const alpha = Math.min(0.9, 0.4 + 0.12 * count);
    const hex = base.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  // UI state
  const [hoverInfo, setHoverInfo] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 }); // follow cursor
  const [modalData, setModalData] = useState(null);
  const [symbolFilter, setSymbolFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const hideTimeoutRef = useRef(null);
  const clearHideTimeout = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  };
  const scheduleHide = (ms = 120) => {
    clearHideTimeout();
    hideTimeoutRef.current = window.setTimeout(() => {
      setHoverInfo(null);
      hideTimeoutRef.current = null;
    }, ms);
  };

  const symbolList = useMemo(() => {
    const s = new Set();
    Object.values(normalized).forEach((arr) => arr.forEach((t) => t.symbol && s.add(t.symbol)));
    return Array.from(s).sort();
  }, [normalized]);

  const openModalFor = (iso) => {
    const allTrades = normalized[iso] || [];
    setModalData({ iso, trades: allTrades });
  };

  const breakdown = (iso) => {
    const arr = normalized[iso] || [];
    const intraday = arr.filter((t) => t.type === "intraday").length;
    const positional = arr.filter((t) => t.type === "positional").length;
    return { intraday, positional };
  };

  // compute tooltip position (smart auto-place next to cursor)
  const computeTooltipPos = (x, y, tooltipW = 280, tooltipH = 160) => {
    const padding = 12;
    let left = x + 16; // right of cursor by default
    let top = y + 16; // below cursor by default

    // flip horizontally if overflowing to the right
    if (left + tooltipW + padding > window.innerWidth) {
      left = x - tooltipW - 16;
    }
    // flip vertically if overflowing to bottom
    if (top + tooltipH + padding > window.innerHeight) {
      top = y - tooltipH - 16;
    }
    // clamp
    left = Math.max(padding, Math.min(left, window.innerWidth - tooltipW - padding));
    top = Math.max(padding, Math.min(top, window.innerHeight - tooltipH - padding));
    return { left, top };
  };
  const [open, setOpen] = useState(true);

  const toggle = () => setOpen(!open);
  return (
    <div className="w-full rounded-xl bg-white p-6 shadow-md dark:bg-slate-950">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-semibold">Equity</h2>
          <div className="text-sm text-gray-600">Multi-trade & filters</div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded border px-2 py-1"
          >
            <option value="all">All types</option>
            <option value="intraday">Intraday</option>
            <option value="positional">Positional</option>
          </select>

          <select
            value={symbolFilter}
            onChange={(e) => setSymbolFilter(e.target.value)}
            className="rounded border px-2 py-1"
          >
            <option value="">All symbols</option>
            {symbolList.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {months.map((month) => (
          <div
            key={month.monthIndex}
            className="min-h-[220px] w-full rounded-lg border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-slate-900"
          >
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{month.name}</h3>
              <div
                className={`text-sm font-medium ${
                  (monthlyTotals[month.name] ?? 0) < 0 ? "text-red-600" : "text-green-600"
                }`}
              >
                {formatter.format(monthlyTotals[month.name] ?? 0)}
              </div>
            </div>

            <div className="grid grid-cols-6 gap-2 text-xs text-gray-600 dark:text-gray-400">
              <div></div>
              <div className="text-center">Mon</div>
              <div className="text-center">Tue</div>
              <div className="text-center">Wed</div>
              <div className="text-center">Thu</div>
              <div className="text-center">Fri</div>

              {month.weeks.map((week) => (
                <React.Fragment key={week.weekNo}>
                  <div className="pr-2 text-right text-gray-400">{showWeekNumbers ? `W${week.weekNo}` : ""}</div>

                  {WEEKDAYS.map((d) => {
                    const cell = week.days[d];
                    const iso = cell ? toISO(cell.date) : null;
                    if (!iso) return <div key={d} className="h-8 w-8" />;

                    const tradesAll = normalized[iso] || [];
                    const trades = tradesAll.filter((t) => {
                      if (symbolFilter && t.symbol !== symbolFilter) return false;
                      if (typeFilter !== "all" && t.type !== typeFilter) return false;
                      return true;
                    });

                    const totalFiltered = trades.reduce((s, tr) => s + (Number(tr.pnl) || 0), 0);
                    const countFiltered = trades.length;
                    const bg = countFiltered > 0 ? getColorWithIntensity(iso) : "#f3f4f6";

                    return (
                      <motion.div
                        key={d}
                        layout
                        whileHover={{ scale: 1.06 }}
                        onClick={() => openModalFor(iso)}
                        className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-gray-200"
                        style={{ background: bg }}
                        onMouseEnter={(e) => {
                          clearHideTimeout();
                          const { intraday, positional } = breakdown(iso);
                          // use pageX/Y so it works with fixed positioning
                          setHoverInfo({
                            iso,
                            total: totalMap[iso] || 0,
                            trades: tradesAll,
                            intraday,
                            positional,
                            filteredTotal: totalFiltered,
                            filteredCount: countFiltered,
                          });
                          // initial mouse pos
                          setMousePos({ x: e.pageX, y: e.pageY });
                        }}
                        onMouseMove={(e) => {
                          // update mouse position so tooltip follows
                          setMousePos({ x: e.pageX, y: e.pageY });
                        }}
                        onMouseLeave={() => {
                          scheduleHide();
                        }}
                      >
                        <div className="absolute top-1 left-1 text-[10px] text-gray-800">{cell.date.getDate()}</div>
                        <div className="text-[11px] font-medium">
                          {countFiltered > 0 ? (countFiltered > 1 ? `${countFiltered}` : "") : ""}
                        </div>
                        {holidaySet.has(iso) && (
                          <div className="absolute right-1 bottom-1 h-2 w-2 rounded-full bg-yellow-400" />
                        )}
                      </motion.div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Follow tooltip (TradingView-style) */}
      <AnimatePresence>
        {hoverInfo && (
          <motion.div
            key="follow-tooltip"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1, transition: { type: "spring", stiffness: 500, damping: 30 } }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.12 } }}
            style={{
              position: "fixed",
              pointerEvents: "none", // CRITICAL: don't block clicks on date cells
              zIndex: 9999,
            }}
          >
            {(() => {
              const tooltipW = 300;
              const tooltipH = 180;
              const { left, top } = computeTooltipPos(mousePos.x, mousePos.y, tooltipW, tooltipH);
              return (
                <div
                  style={{ left, top, width: tooltipW, height: "auto", position: "fixed" }}
                  className="pointer-events-none z-50"
                >
                  <div className="rounded-md border bg-white p-3 text-sm shadow-lg dark:border-gray-700 dark:bg-slate-900">
                    <div className="mb-2 flex items-center justify-between">
                      <div>
                        <div className="font-semibold">{hoverInfo.iso}</div>
                        <div className="text-xs text-gray-500">Total: {formatter.format(hoverInfo.total)}</div>
                      </div>
                      <div>
                        {/* <Pie intraday={hoverInfo.intraday} positional={hoverInfo.positional} size={56} /> */}
                      </div>
                    </div>

                    <div className="max-h-40 overflow-auto text-xs">
                      {hoverInfo.trades.map((t, i) => (
                        <div key={i} className="flex justify-between border-b py-1">
                          <div>
                            <div className="font-medium">{t.symbol || "—"}</div>
                            <div className="text-[11px] text-gray-500">
                              {t.time || ""} • {t.note || ""} • {t.type}
                            </div>
                          </div>
                          <div className={t.pnl >= 0 ? "text-green-600" : "text-red-600"}>
                            {t.pnl >= 0 ? `+${t.pnl}` : t.pnl}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-2 text-right text-xs text-gray-500">Click date to open full list</div>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: full trade list for clicked date */}
      {modalData && (
        <div className="fixed inset-0 z-60 flex items-center justify-center">
          <div className="absolute inset-0 bg-black opacity-30" onClick={() => setModalData(null)} />
          <div className="relative max-h-[80vh] w-[720px] overflow-auto rounded-lg bg-white p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Trades on {modalData.iso}</h3>
              <button className="rounded border px-3 py-1" onClick={() => setModalData(null)}>
                Close
              </button>
            </div>

            <div
              className={`mb-3 text-sm ${(normalized[modalData.iso] || []).reduce((s, t) => s + (Number(t.pnl) || 0), 0) >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              Total: {formatter.format((normalized[modalData.iso] || []).reduce((s, t) => s + (Number(t.pnl) || 0), 0))}
            </div>

            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500">
                  <th className="pb-2">Symbol</th>
                  <th className="pb-2">Date</th>
                  <th className="pb-2">Quantity</th>
                  <th className="pb-2">Buy Value</th>
                  <th className="pb-2">Buy Price</th>
                  <th className="pb-2">Sell Value</th>
                  <th className="pb-2">Sell Price</th>
                  <th className="pb-2 text-right">P&L</th>
                </tr>
              </thead>
              <tbody>
                {(normalized[modalData.iso] || [])
                  .filter(
                    (t) =>
                      (symbolFilter ? t.symbol === symbolFilter : true) &&
                      (typeFilter === "all" ? true : t.type === typeFilter),
                  )
                  .map((t, i) => (
                    <tr key={i} className="border-t">
                      <td className="py-2 font-medium">{t.symbol || "-"}</td>
                      <td className="py-2">{t.time || "-"}</td>
                      <td className="py-2">{t.quantity}</td>
                      <td className="py-2">{t.buyValue || "-"}</td>
                      <td className="py-2">{t.buyPrice || "-"}</td>
                      <td className="py-2">{t.sellValue || "-"}</td>
                      <td className="py-2">{t.sellPrice || "-"}</td>
                      <td className={`py-2 text-right ${t.pnl >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {t.pnl >= 0 ? `+${t.pnl}` : t.pnl}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between text-sm text-gray-700">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 border bg-[#fecaca]" /> Min loss
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 border bg-[#f87171]" /> Max loss
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 border bg-[#bbf7d0]" /> Min profit
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 border bg-[#16a34a]" /> Max profit
          </div>
        </div>

        <div className="space-y-2 font-semibold">
          <p className="flex justify-between">
            <span>Total P&L:</span>
            <span>{formatter.format(Object.keys(totalMap).reduce((s, k) => s + (totalMap[k] || 0), 0))}</span>
          </p>

          <p>-----------------------------------------------</p>

          {/* Charges Header */}
          <button onClick={toggle} className="flex w-full cursor-pointer items-center justify-between">
            <span
              className={`overflow-hidden transition-all duration-3000 ${
                open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              Charges
            </span>
            {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>

          {/* Animated dropdown section */}
          <div
            className={`overflow-hidden transition-all duration-3000 ${
              open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <div className="mt-2 space-y-1">
              <p className="flex justify-between">
                <span>Brokerage:</span> <span>{charges.Brokerage}</span>
              </p>
              <p className="flex justify-between">
                <span>Exchange Transaction Charges:</span> <span>{charges["Exchange Transaction Charges"]}</span>
              </p>
              <p className="flex justify-between">
                <span>IPFT Charges:</span> <span>{charges["IPFT Charges"]}</span>
              </p>
              <p className="flex justify-between">
                <span>SEBI Turnover Charges:</span> <span>{charges["SEBI Turnover Charges"]}</span>
              </p>
              <p className="flex justify-between">
                <span>STT:</span> <span>{charges.STT}</span>
              </p>
              <p className="flex justify-between">
                <span>Stamp Duty:</span> <span>{charges["Stamp Duty"]}</span>
              </p>
              <p className="flex justify-between">
                <span>Total GST:</span> <span>{charges["Total GST"]}</span>
              </p>
            </div>
          </div>
          <p className="flex justify-between font-bold">
            <span>Total Charges:</span> <span>{charges.Total}</span>
          </p>
          <p>-----------------------------------------------</p>

          <p className="flex justify-between">
            <span>Net P&L:</span>
            <span>
              {formatter.format(
                Object.keys(totalMap).reduce((s, k) => s + (totalMap[k] || 0), 0) - (charges.Total || 0),
              )}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
