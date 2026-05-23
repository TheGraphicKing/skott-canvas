"use client";

import { use } from "react";
import { ArtifactViewerRouter } from "@/components/artifact-viewers/ArtifactViewerRouter";

export default function ArtifactPage({
  params,
}: {
  params: Promise<{ artifactId: string }>;
}) {
  const { artifactId } = use(params);
  const decoded = decodeURIComponent(artifactId);
  return <ArtifactViewerRouter artifactId={decoded} />;
}
