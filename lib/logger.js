import { redactObservabilityValue } from "@/lib/observability.mjs";

export const logger = {
  info(message, meta) {
    console.info(`[Momentum] ${message}`, redactObservabilityValue(meta ?? ""));
  },
  warn(message, meta) {
    console.warn(`[Momentum] ${message}`, redactObservabilityValue(meta ?? ""));
  },
  error(message, meta) {
    console.error(`[Momentum] ${message}`, redactObservabilityValue(meta ?? ""));
  }
};
