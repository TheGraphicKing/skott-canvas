import { useAgentThinkingStore, type WorkflowRun, type ThinkingEntry } from "./agent-thinking-store";
import { toast } from "./toast-store";

export interface StubStepConfig {
  agentName: string;
  title: string;
  thinkingLines: Array<{ type: ThinkingEntry["type"]; content: string; delayMs: number }>;
  summary: string;
}

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export async function runStubWorkflow(name: string, steps: StubStepConfig[]) {
  const store = useAgentThinkingStore.getState;
  const workflowId = `wf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  const workflow: WorkflowRun = {
    id: workflowId,
    name,
    status: "running",
    startedAt: Date.now(),
    completedAt: null,
    steps: steps.map((s, i) => ({
      id: `${workflowId}_step${i}`,
      stepNumber: i + 1,
      agentName: s.agentName,
      title: s.title,
      status: "pending",
      elapsedMs: null,
      thinkingLog: [],
      summary: null,
      artifactUrl: null,
      expanded: false,
    })),
  };

  useAgentThinkingStore.getState().openPanel(workflow);
  toast(`Started: ${name}`, { type: "info" });

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const stepId = `${workflowId}_step${i}`;
    const stepStart = Date.now();

    // Bail if a different workflow took over
    if (useAgentThinkingStore.getState().workflow?.id !== workflowId) return;

    const wfStatus = useAgentThinkingStore.getState().workflow?.status;
    if (wfStatus === "aborted") return;

    store().setStepStatus(stepId, "running");
    store().setStepExpanded(stepId, true);

    for (const line of step.thinkingLines) {
      await delay(line.delayMs);

      const s = useAgentThinkingStore.getState();
      if (s.workflow?.id !== workflowId) return;
      if (s.workflow?.status === "aborted") return;

      // Pause loop
      while (useAgentThinkingStore.getState().workflow?.status === "paused") {
        await delay(400);
        if (useAgentThinkingStore.getState().workflow?.id !== workflowId) return;
      }

      store().appendThinking(stepId, {
        type: line.type,
        content: line.content,
        timestamp: Date.now(),
      });
    }

    const elapsed = Date.now() - stepStart;
    store().setStepElapsed(stepId, elapsed);
    store().setStepStatus(stepId, "done");
    store().setStepSummary(stepId, step.summary);
    store().setStepExpanded(stepId, false);

    await delay(350);
  }

  if (useAgentThinkingStore.getState().workflow?.id !== workflowId) return;

  store().completeWorkflow();

  const finalWorkflow = useAgentThinkingStore.getState().workflow;
  toast(`${name} complete`, {
    type: "success",
    action: {
      label: "View",
      onClick: () => {
        if (finalWorkflow) useAgentThinkingStore.getState().openPanel(finalWorkflow);
      },
    },
  });
}
