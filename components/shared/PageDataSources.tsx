"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { getDataSourcesForPath, type DataSource } from "@/lib/page-data-sources";
import { Database } from "lucide-react";

const PRIMARY = "hsl(25,62%,25%)";
const MUTED   = "hsl(25,20%,50%)";
const BORDER  = "hsl(30,15%,87%)";

export function PageDataSources() {
  const pathname = usePathname() ?? "/";
  const sources = getDataSourcesForPath(pathname);

  if (sources.length === 0) return null;

  return (
    <div className="hidden lg:flex items-center gap-2" style={{ marginRight: 4 }}>
      <div className="flex items-center gap-1.5" style={{ color: MUTED }}>
        <Database size={11} />
        <span style={{ fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Data sources
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        {sources.map((s) => <SourceChip key={s.id} source={s} />)}
      </div>
    </div>
  );
}

function SourceChip({ source }: { source: DataSource }) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      title={source.name}
      style={{
        display: "inline-flex", alignItems: "center", gap: 5,
        padding: "3px 9px 3px 5px",
        borderRadius: 99,
        background: "#fff",
        border: `1px solid ${BORDER}`,
      }}
    >
      <span
        style={{
          width: 16, height: 16, borderRadius: 4,
          background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center",
          overflow: "hidden", flexShrink: 0,
        }}
      >
        {failed ? (
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: PRIMARY }} />
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={`https://logo.clearbit.com/${source.domain}?size=64`}
            alt={source.name}
            width={16}
            height={16}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            style={{ width: 16, height: 16, objectFit: "contain", display: "block" }}
          />
        )}
      </span>
      <span style={{ fontSize: 10.5, fontWeight: 600, color: "#3a1f0e", lineHeight: 1, whiteSpace: "nowrap" }}>
        {source.name}
      </span>
    </div>
  );
}
