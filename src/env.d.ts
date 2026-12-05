/// <reference path="../.astro/types.d.ts" />

interface Window {
  hcAnalyticsClickTrackingReady?: boolean;
  hcTrackEvent: (
    eventName: string,
    properties?: Record<string, string | number | boolean | undefined>,
  ) => void;
}
