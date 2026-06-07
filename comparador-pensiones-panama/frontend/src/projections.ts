import type { ProjectionInput, ProjectionResult } from "./types";

export function calculateProjection(_input: ProjectionInput): ProjectionResult {
  const pending = {
    estimatedMonthlyPension: null,
    replacementRate: null,
    message: "pendiente de implementación" as const,
  };

  return {
    sebd: pending,
    mixto: pending,
    sucgs: pending,
  };
}
