"use client";

import { useState, useCallback, useRef } from "react";

export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
}

export interface StreamEvent {
  id: string;
  type: "system_read" | "skill_loading" | "file_fetch" | "file_write" | "tool_use" | "tool_result" | "memory_update";
  label: string;
  detail?: string;
  status: "running" | "done" | "error";
}

export interface ActiveFile {
  name: string;
  type: "read" | "write";
}

export function useChatStream() {
  const [messages, setMessages]           = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming]     = useState(false);
  const [activeEvents, setActiveEvents]  = useState<StreamEvent[]>([]);
  const [activeFiles, setActiveFiles]    = useState<ActiveFile[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isStreaming) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setIsStreaming(true);
    setActiveEvents([]);
    setActiveFiles([]);

    const assistantId = crypto.randomUUID();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, assistantMsg]);

    abortRef.current = new AbortController();

    try {
      const history = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: abortRef.current.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error(`HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (!raw || raw === "[DONE]") continue;

          let evt: Record<string, unknown>;
          try { evt = JSON.parse(raw); } catch { continue; }

          const type = evt.type as string;

          if (type === "delta") {
            setMessages(prev =>
              prev.map(m =>
                m.id === assistantId
                  ? { ...m, content: m.content + (evt.text as string) }
                  : m
              )
            );
          } else if (type === "done") {
            setIsStreaming(false);
            setActiveEvents(prev => prev.map(e => ({ ...e, status: "done" as const })));
          } else if (type === "error") {
            setMessages(prev =>
              prev.map(m =>
                m.id === assistantId
                  ? { ...m, content: `Error: ${evt.message}` }
                  : m
              )
            );
            setIsStreaming(false);
          } else if (["system_read", "skill_loading", "file_fetch", "file_write", "tool_use", "tool_result", "memory_update"].includes(type)) {
            const streamEvt: StreamEvent = {
              id: crypto.randomUUID(),
              type: type as StreamEvent["type"],
              label: (evt.label as string) || type,
              detail: evt.detail as string | undefined,
              status: "running",
            };
            setActiveEvents(prev => [...prev, streamEvt]);

            if (type === "file_fetch" || type === "file_write") {
              setActiveFiles(prev => [
                ...prev,
                { name: (evt.label as string) || "file", type: type === "file_write" ? "write" : "read" },
              ]);
            }
          }
        }
      }
    } catch (err: unknown) {
      if ((err as Error).name !== "AbortError") {
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantId
              ? { ...m, content: "Something went wrong. Please try again." }
              : m
          )
        );
      }
      setIsStreaming(false);
    }
  }, [messages, isStreaming]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  const clear = useCallback(() => {
    setMessages([]);
    setActiveEvents([]);
    setActiveFiles([]);
  }, []);

  return { messages, isStreaming, activeEvents, activeFiles, sendMessage, stop, clear };
}
