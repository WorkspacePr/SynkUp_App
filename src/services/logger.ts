type Metadata = Record<string, string | number | boolean | undefined>;

export const logger = {
  info(event: string, metadata: Metadata = {}) {
    console.info(`[SynkUp] ${event}`, metadata);
  },
  error(error: unknown, metadata: Metadata = {}) {
    console.error("[SynkUp] captured_error", error, metadata);
    // Production seam: forward sanitized errors to Sentry/EAS Observe here.
  },
};
