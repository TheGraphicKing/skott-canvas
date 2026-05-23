"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
  ts: string;
}

export type ChatPhase = "idle" | "thinking" | "streaming" | "done" | "error";

export interface CmoAgentState {
  open: boolean;
  history: ChatTurn[];
  phase: ChatPhase;
  current: string;       // streaming buffer
  statusMsg: string | null;
  errorMsg: string | null;

  toggle: () => void;
  setOpen: (v: boolean) => void;
  clear: () => void;
  ask: (question: string, context?: { pathname?: string; feature?: string }) => Promise<void>;
  cancel: () => void;
}

declare global {
  // eslint-disable-next-line no-var
  var __lyzr_cmo_agent_store__: ReturnType<typeof createStore> | undefined;
}

let activeController: AbortController | null = null;

function createStore() {
  return create<CmoAgentState>()(
    persist(
      (set, get) => ({
        open: false,
        history: [],
        phase: "idle",
        current: "",
        statusMsg: null,
        errorMsg: null,

        toggle: () => set((s) => ({ open: !s.open })),
        setOpen: (v) => set({ open: v }),
        clear: () => set({ history: [], current: "", phase: "idle", errorMsg: null, statusMsg: null }),
        cancel: () => {
          activeController?.abort();
          activeController = null;
          set({ phase: "idle" });
        },

        ask: async (question, context) => {
          if (get().phase === "streaming" || get().phase === "thinking") return;
          activeController?.abort();
          const controller = new AbortController();
          activeController = controller;

          const userTurn: ChatTurn = { role: "user", content: question, ts: new Date().toISOString() };
          set((s) => ({
            history: [...s.history, userTurn],
            current: "",
            phase: "thinking",
            errorMsg: null,
            statusMsg: null,
          }));

          try {
            const res = await fetch("/api/cmo-agent", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                question,
                history: get().history.slice(-12),
                context,
              }),
              signal: controller.signal,
            });

            if (!res.ok || !res.body) {
              const txt = await res.text().catch(() => "");
              let msg = "Request failed.";
              try { msg = JSON.parse(txt).error || msg; } catch {}
              set({ phase: "error", errorMsg: msg });
              return;
            }

            set({ phase: "streaming" });
            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split("\n\n");
              buffer = lines.pop() ?? "";
              for (const line of lines) {
                if (!line.startsWith("data: ")) continue;
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.event === "delta") set((s) => ({ current: s.current + data.text, statusMsg: null }));
                  if (data.event === "pipeline_msg") set({ statusMsg: data.msg });
                  if (data.event === "error") set({ phase: "error", errorMsg: data.message || "Stream error.", statusMsg: null });
                } catch {}
              }
            }

            const finalText = get().current;
            if (finalText) {
              const assistantTurn: ChatTurn = { role: "assistant", content: finalText, ts: new Date().toISOString() };
              set((s) => ({
                history: [...s.history, assistantTurn],
                current: "",
                phase: "done",
              }));
            } else if (get().phase !== "error") {
              set({ phase: "idle" });
            }
          } catch (e) {
            if ((e as Error).name === "AbortError") return;
            set({ phase: "error", errorMsg: (e as Error).message });
          } finally {
            if (activeController === controller) activeController = null;
          }
        },
      }),
      {
        name: "lyzr-cmo-agent",
        partialize: (s) => ({ open: s.open, history: s.history }),
      },
    ),
  );
}

export const useCmoAgentStore =
  globalThis.__lyzr_cmo_agent_store__ ?? createStore();

if (typeof globalThis !== "undefined") {
  globalThis.__lyzr_cmo_agent_store__ = useCmoAgentStore;
}
