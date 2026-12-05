export function trackTuesdayEvent(
  eventName: string,
  properties: Record<string, string | number | boolean | undefined> = {},
): void {
  if (typeof window === "undefined") return;
  window.hcTrackEvent?.(eventName, properties);
}
