type Props = Record<string, string | number | boolean | undefined>;

export function trackEvent(name: string, props?: Props) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { __familycare_events?: { name: string; props?: Props; at: number }[] };
  w.__familycare_events = w.__familycare_events || [];
  w.__familycare_events.push({ name, props, at: Date.now() });
  if (w.__familycare_events.length > 200) w.__familycare_events.shift();
}
