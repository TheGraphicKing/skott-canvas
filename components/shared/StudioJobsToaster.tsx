"use client";

import { useRouter, usePathname } from "next/navigation";
import { Loader2, Check, AlertTriangle, X as XIcon, Sparkles } from "lucide-react";
import {
  useStudioJobs,
  STUDIO_ROUTES,
  STUDIO_LABEL,
  type StudioJob,
} from "@/lib/studio-jobs";

const PRIMARY = "#EA580C";
const CARD = "#FFFFFF";
const BORDER = "#E5E7EB";
const MUTED = "#6B7280";
const DARK_TEXT = "#111827";
const GREEN = "#16A34A";
const RED = "#DC2626";

export default function StudioJobsToaster() {
  const router = useRouter();
  const pathname = usePathname();
  const jobs = useStudioJobs((s) => s.jobs);
  const dismissJob = useStudioJobs((s) => s.dismissJob);
  const setOpenIntent = useStudioJobs((s) => s.setOpenIntent);

  const visible = Object.values(jobs).filter((j) => j.visible);
  if (visible.length === 0) return null;

  function handleOpen(job: StudioJob) {
    setOpenIntent({ studioKind: job.studioKind, jobId: job.jobId });
    const route = STUDIO_ROUTES[job.studioKind];
    if (pathname !== route) {
      router.push(route);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        right: 20,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        maxWidth: 360,
      }}
    >
      {visible.map((job) => {
        const isRunning = job.status === "running";
        const isDone = job.status === "done";
        const isError = job.status === "error";
        const saved = !!job.savedId;

        let statusLabel = "Generating…";
        let statusColor = PRIMARY;
        let Icon = Loader2;
        let spin = true;

        if (isDone && saved) {
          statusLabel = "Saved to library";
          statusColor = GREEN;
          Icon = Check;
          spin = false;
        } else if (isDone) {
          statusLabel = job.saveError ? "Done — save failed" : "Done";
          statusColor = job.saveError ? RED : GREEN;
          Icon = job.saveError ? AlertTriangle : Check;
          spin = false;
        } else if (isError) {
          statusLabel = job.error || "Error";
          statusColor = RED;
          Icon = AlertTriangle;
          spin = false;
        }

        return (
          <div
            key={job.jobId}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 10,
              background: CARD,
              border: `1px solid ${BORDER}`,
              boxShadow: "0 8px 24px rgba(0,0,0,0.10)",
              minWidth: 260,
            }}
          >
            <button
              onClick={() => handleOpen(job)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                flex: 1,
                minWidth: 0,
                padding: 0,
                textAlign: "left",
              }}
              title="Open studio"
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: "rgba(234, 88, 12, 0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Sparkles size={14} color={PRIMARY} />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: DARK_TEXT,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {job.name || STUDIO_LABEL[job.studioKind]}
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    color: statusColor,
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    marginTop: 2,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <Icon
                    size={11}
                    className={spin ? "animate-spin" : undefined}
                  />
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {STUDIO_LABEL[job.studioKind]} · {statusLabel}
                  </span>
                </div>
              </div>
            </button>
            <button
              onClick={() => dismissJob(job.jobId)}
              style={{
                background: "transparent",
                border: "none",
                color: MUTED,
                cursor: "pointer",
                padding: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
              title="Dismiss"
              disabled={isRunning}
            >
              <XIcon size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
