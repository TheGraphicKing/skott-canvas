"use client";

/**
 * Shared content calendar.
 *
 * Used by both Social Studio (`/social`) and Content Operations (`/content-ops`)
 * so the experience is identical: month grid, campaigns + events overlaid,
 * click-to-add panel, persisted to localStorage.
 */

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X as XIcon, Check, Plus } from "lucide-react";
import { useCampaignStore } from "@/lib/campaign-store";
import { useEventStore } from "@/lib/event-store";

// ─── Design tokens ────────────────────────────────────────────────────────────
const PRIMARY    = "hsl(25,62%,25%)";
const MUTED      = "hsl(25,20%,50%)";
const CARD       = "hsl(36,30%,97%)";
const BORDER     = "hsl(30,15%,87%)";
const PAGE_BG    = "hsl(36,33%,94%)";
const DARK_TEXT  = "#3a1f0e";
const BLUE       = "#2563eb";
const GREEN      = "hsl(142,55%,35%)";

// ─── Types & persistence ──────────────────────────────────────────────────────
type CalendarEntry = {
  id: string;
  type: "campaign" | "event";
  name: string;
  status: "live" | "scheduled" | "draft";
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM
  color: string;
};

const CALENDAR_STORE_KEY = "lyzr-calendar-entries";

function loadCalendarEntries(): CalendarEntry[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(CALENDAR_STORE_KEY) || "[]"); } catch { return []; }
}
function saveCalendarEntries(entries: CalendarEntry[]) {
  if (typeof window !== "undefined")
    localStorage.setItem(CALENDAR_STORE_KEY, JSON.stringify(entries));
}

export function CalendarTab() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [addMode, setAddMode] = useState<"campaign" | "event" | null>(null);
  const [entries, setEntries] = useState<CalendarEntry[]>([]);
  const [detailDate, setDetailDate] = useState<string | null>(null);

  const { campaigns } = useCampaignStore();
  const { workflows } = useEventStore();

  useEffect(() => {
    const local = loadCalendarEntries();
    const auto: CalendarEntry[] = [];

    campaigns.forEach((c) => {
      if (!c.launchStatus || c.launchStatus === "draft") return;
      const dateStr = c.launchStatus === "scheduled" && c.scheduledFor
        ? c.scheduledFor.slice(0, 10)
        : c.launchTime?.slice(0, 10) ?? null;
      if (!dateStr) return;
      if (!local.some((e) => e.id === `auto-camp-${c.id}`)) {
        auto.push({
          id: `auto-camp-${c.id}`, type: "campaign", name: c.brief.name,
          status: c.launchStatus, date: dateStr,
          time: c.launchStatus === "scheduled" && c.scheduledFor ? c.scheduledFor.slice(11, 16) : c.launchTime?.slice(11, 16),
          color: BLUE,
        });
      }
    });

    workflows.forEach((w) => {
      if (!w.launchStatus || w.launchStatus === "draft") return;
      const dateStr = w.launchStatus === "scheduled" && w.scheduledFor
        ? w.scheduledFor.slice(0, 10)
        : w.launchTime?.slice(0, 10) ?? null;
      if (!dateStr) return;
      if (!local.some((e) => e.id === `auto-event-${w.id}`)) {
        auto.push({
          id: `auto-event-${w.id}`, type: "event", name: w.name,
          status: w.launchStatus, date: dateStr,
          time: w.launchStatus === "scheduled" && w.scheduledFor ? w.scheduledFor.slice(11, 16) : w.launchTime?.slice(11, 16),
          color: GREEN,
        });
      }
    });

    const merged = [
      ...local.filter((e) => !e.id.startsWith("auto-")),
      ...local.filter((e) => e.id.startsWith("auto-")),
      ...auto,
    ].filter((e, idx, arr) => arr.findIndex((x) => x.id === e.id) === idx);
    setEntries(merged);
  }, [campaigns, workflows]);

  function addEntry(entry: CalendarEntry) {
    const updated = [...entries.filter((e) => e.id !== entry.id), entry];
    setEntries(updated);
    saveCalendarEntries(updated.filter((e) => !e.id.startsWith("auto-")));
  }
  function removeEntry(id: string) {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    saveCalendarEntries(updated.filter((e) => !e.id.startsWith("auto-")));
  }

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  const cells: { day: number; thisMonth: boolean; dateStr: string }[] = [];
  for (let i = 0; i < firstDay; i++) {
    const day = daysInPrev - firstDay + 1 + i;
    const d = new Date(year, month - 1, day);
    cells.push({ day, thisMonth: false, dateStr: d.toISOString().slice(0, 10) });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, month, d);
    cells.push({ day: d, thisMonth: true, dateStr: dt.toISOString().slice(0, 10) });
  }
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const dt = new Date(year, month + 1, d);
    cells.push({ day: d, thisMonth: false, dateStr: dt.toISOString().slice(0, 10) });
  }

  const todayStr = today.toISOString().slice(0, 10);
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  function entriesForDate(dateStr: string) {
    return entries.filter((e) => e.date === dateStr);
  }
  const detailEntries = detailDate ? entriesForDate(detailDate) : [];

  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => { if (month === 0) { setMonth(11); setYear((y) => y - 1); } else setMonth((m) => m - 1); }}
              style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: DARK_TEXT, fontSize: 16 }}>‹</button>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: DARK_TEXT, margin: 0, minWidth: 200, textAlign: "center" }}>
              {monthNames[month]} {year}
            </h2>
            <button onClick={() => { if (month === 11) { setMonth(0); setYear((y) => y + 1); } else setMonth((m) => m + 1); }}
              style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: DARK_TEXT, fontSize: 16 }}>›</button>
          </div>
          <button onClick={() => { setYear(today.getFullYear()); setMonth(today.getMonth()); }}
            style={{ padding: "6px 16px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, fontSize: 12, fontWeight: 600, color: MUTED, cursor: "pointer" }}>
            Today
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, marginBottom: 4 }}>
          {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => (
            <div key={d} style={{ textAlign: "center", fontSize: 11, fontWeight: 700, color: MUTED, padding: "6px 0", textTransform: "uppercase", letterSpacing: "0.06em" }}>{d}</div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
          {cells.map((cell, idx) => {
            const cellEntries = entriesForDate(cell.dateStr);
            const isToday = cell.dateStr === todayStr;
            const isSelected = cell.dateStr === selectedDate || cell.dateStr === detailDate;
            return (
              <motion.div key={idx} whileHover={{ scale: 1.01 }}
                onClick={() => {
                  if (cell.dateStr === detailDate) { setDetailDate(null); setSelectedDate(null); }
                  else if (cellEntries.length > 0) { setDetailDate(cell.dateStr); setSelectedDate(cell.dateStr); setAddMode(null); }
                  else { setSelectedDate(cell.dateStr); setDetailDate(null); setAddMode(null); }
                }}
                style={{
                  minHeight: 88, borderRadius: 10, padding: "8px 10px", cursor: "pointer",
                  background: isSelected ? PRIMARY + "12" : isToday ? PRIMARY + "08" : CARD,
                  border: `1.5px solid ${isSelected ? PRIMARY : isToday ? PRIMARY + "44" : BORDER}`,
                  opacity: cell.thisMonth ? 1 : 0.38,
                  transition: "all 0.12s",
                  display: "flex", flexDirection: "column", gap: 4,
                }}>
                <div style={{
                  width: 26, height: 26, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  background: isToday ? PRIMARY : "transparent",
                  color: isToday ? "#fff" : isSelected ? PRIMARY : DARK_TEXT,
                  fontSize: 13, fontWeight: isToday || isSelected ? 800 : 500, flexShrink: 0,
                }}>
                  {cell.day}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
                  {cellEntries.slice(0, 2).map((e) => (
                    <div key={e.id} style={{
                      fontSize: 10, fontWeight: 600, color: "#fff",
                      background: e.type === "event" ? GREEN : BLUE,
                      borderRadius: 4, padding: "2px 5px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {e.type === "event" ? "🗓" : "📣"} {e.name}
                    </div>
                  ))}
                  {cellEntries.length > 2 && (
                    <div style={{ fontSize: 10, color: MUTED, fontWeight: 600 }}>+{cellEntries.length - 2} more</div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 16, marginTop: 14, flexWrap: "wrap" }}>
          {[
            { color: BLUE, label: "Campaign (scheduled)" },
            { color: GREEN, label: "Event (scheduled)" },
            { color: PRIMARY, label: "Campaign (posted)" },
            { color: "hsl(142,55%,42%)", label: "Event (posted)" },
          ].map((l) => (
            <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: l.color }} />
              <span style={{ fontSize: 11, color: MUTED }}>{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {(selectedDate || detailDate) && (
          <motion.div key={selectedDate ?? detailDate}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            style={{ width: 320, flexShrink: 0, display: "flex", flexDirection: "column", gap: 14 }}>

            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "16px 18px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <p style={{ margin: 0, fontSize: 11, color: MUTED, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Selected Date</p>
                  <p style={{ margin: "4px 0 0", fontSize: 18, fontWeight: 800, color: DARK_TEXT }}>
                    {new Date((selectedDate ?? detailDate!) + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" })}
                  </p>
                </div>
                <button onClick={() => { setSelectedDate(null); setDetailDate(null); setAddMode(null); }}
                  style={{ background: "transparent", border: "none", cursor: "pointer", color: MUTED, padding: 4 }}>
                  <XIcon size={16} />
                </button>
              </div>
            </div>

            {detailEntries.length > 0 && (
              <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
                <p style={{ margin: "0 0 6px", fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Scheduled on this date</p>
                {detailEntries.map((e) => (
                  <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: PAGE_BG, border: `1px solid ${BORDER}` }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: e.type === "event" ? GREEN : BLUE, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: DARK_TEXT, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.name}</p>
                      <p style={{ margin: 0, fontSize: 11, color: MUTED }}>
                        {e.type === "event" ? "Event" : "Campaign"} · {e.status === "live" ? "Posted" : e.status === "scheduled" ? "Scheduled" : "Draft"}{e.time ? ` · ${e.time}` : ""}
                      </p>
                    </div>
                    {!e.id.startsWith("auto-") && (
                      <button onClick={() => removeEntry(e.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: MUTED, padding: 2 }}>
                        <XIcon size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "14px 16px" }}>
              <p style={{ margin: "0 0 12px", fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Add to this date</p>
              <div style={{ display: "flex", gap: 8, marginBottom: addMode ? 14 : 0 }}>
                <button onClick={() => setAddMode(addMode === "campaign" ? null : "campaign")}
                  style={{ flex: 1, padding: "9px 0", borderRadius: 9, border: `1.5px solid ${addMode === "campaign" ? BLUE : BORDER}`, background: addMode === "campaign" ? BLUE + "0e" : "transparent", fontSize: 12, fontWeight: 700, color: addMode === "campaign" ? BLUE : MUTED, cursor: "pointer", transition: "all 0.15s" }}>
                  📣 Campaign
                </button>
                <button onClick={() => setAddMode(addMode === "event" ? null : "event")}
                  style={{ flex: 1, padding: "9px 0", borderRadius: 9, border: `1.5px solid ${addMode === "event" ? GREEN : BORDER}`, background: addMode === "event" ? GREEN + "0e" : "transparent", fontSize: 12, fontWeight: 700, color: addMode === "event" ? GREEN : MUTED, cursor: "pointer", transition: "all 0.15s" }}>
                  🗓 Event
                </button>
              </div>

              <AnimatePresence>
                {addMode === "campaign" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} style={{ overflow: "hidden" }}>
                    {campaigns.length === 0 ? (
                      <p style={{ fontSize: 12, color: MUTED, margin: 0 }}>No campaigns yet. Create one in Campaign Planning.</p>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {campaigns.map((c) => {
                          const dateKey = selectedDate ?? detailDate!;
                          const alreadyAdded = entries.some((e) => e.date === dateKey && (e.id === `auto-camp-${c.id}` || e.id === `manual-camp-${c.id}-${dateKey}`));
                          return (
                            <button key={c.id} disabled={alreadyAdded}
                              onClick={() => {
                                addEntry({
                                  id: `manual-camp-${c.id}-${dateKey}`, type: "campaign", name: c.brief.name,
                                  status: c.launchStatus ?? "draft", date: dateKey, color: BLUE,
                                });
                              }}
                              style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 9, border: `1px solid ${alreadyAdded ? GREEN + "44" : BORDER}`, background: alreadyAdded ? GREEN + "08" : PAGE_BG, cursor: alreadyAdded ? "default" : "pointer", textAlign: "left", transition: "all 0.12s" }}>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: DARK_TEXT, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.brief.name}</p>
                                <p style={{ margin: 0, fontSize: 10, color: MUTED }}>{c.brief.objective || "Campaign"} · {c.launchStatus ?? "draft"}</p>
                              </div>
                              {alreadyAdded ? <Check size={13} color={GREEN} /> : <Plus size={13} color={MUTED} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
                {addMode === "event" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} style={{ overflow: "hidden" }}>
                    {workflows.length === 0 ? (
                      <p style={{ fontSize: 12, color: MUTED, margin: 0 }}>No events yet. Create one in Events.</p>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {workflows.map((w) => {
                          const dateKey = selectedDate ?? detailDate!;
                          const alreadyAdded = entries.some((e) => e.date === dateKey && (e.id === `auto-event-${w.id}` || e.id === `manual-event-${w.id}-${dateKey}`));
                          return (
                            <button key={w.id} disabled={alreadyAdded}
                              onClick={() => {
                                addEntry({
                                  id: `manual-event-${w.id}-${dateKey}`, type: "event", name: w.name,
                                  status: w.launchStatus ?? "draft", date: dateKey, color: GREEN,
                                });
                              }}
                              style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 9, border: `1px solid ${alreadyAdded ? GREEN + "44" : BORDER}`, background: alreadyAdded ? GREEN + "08" : PAGE_BG, cursor: alreadyAdded ? "default" : "pointer", textAlign: "left", transition: "all 0.12s" }}>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: DARK_TEXT, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{w.name}</p>
                                <p style={{ margin: 0, fontSize: 10, color: MUTED }}>{w.type} · {w.launchStatus ?? "draft"}</p>
                              </div>
                              {alreadyAdded ? <Check size={13} color={GREEN} /> : <Plus size={13} color={MUTED} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
