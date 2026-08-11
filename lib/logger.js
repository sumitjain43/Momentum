export const logger = {
  info(message, meta) {
    console.info(`[Momentum] ${message}`, meta ?? "");
  },
  warn(message, meta) {
    console.warn(`[Momentum] ${message}`, meta ?? "");
  },
  error(message, meta) {
    console.error(`[Momentum] ${message}`, meta ?? "");
  }
};
