// Shared decision (approval-inbox) types — safe for client + server import.

export type DecisionKind =
  | "social-studio"
  | "content-studio"
  | "creative-studio"
  | "email-studio"
  | "campaign"
  | "event"
  | "lead-ops"
  | "website-ops";

export type DecisionStatus = "pending" | "approved" | "rejected";

export interface Decision {
  id: string;
  kind: DecisionKind;
  title: string;
  summary?: string;
  createdBy: string;
  createdAt: string;
  payload: unknown;
  refCollection?: string;
  refId?: string;
  status: DecisionStatus;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}
