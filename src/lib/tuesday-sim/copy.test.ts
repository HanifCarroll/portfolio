import { describe, expect, test } from "bun:test";
import { getTuesdayCopy } from "./copy";
import { formatClock, INTERVENTION_ORDER } from "./engine";
import { getTuesdayStory } from "./story";

const en = getTuesdayStory("en");

describe("One Tuesday copy", () => {
  test("keeps the expected interventions and checklist score bands", () => {
    expect(en.chapters.map(({ id }) => id)).toEqual(INTERVENTION_ORDER);
    for (const { headline, body } of en.readouts) {
      expect(headline?.trim()).toBeTruthy();
      expect(body?.trim()).toBeTruthy();
    }
    expect(en.statements.length).toBeGreaterThan(0);
    expect(en.assumptions.length).toBeGreaterThan(0);
  });

  test("uses singular labels only when exactly one request or call is counted", () => {
    const one = { dropped: 1, complaints: 1, carried: 1 };
    expect(getTuesdayCopy("en").chrome.counts(one)).toEqual([
      " was forgotten.",
      " customer called angry.",
      " rolls into tomorrow.",
    ]);
    expect(getTuesdayCopy("en").chrome.counts({ dropped: 0, complaints: 2, carried: 0 })).toEqual([
      " were forgotten.",
      " customers called angry.",
      " roll into tomorrow.",
    ]);
  });

  test("formats times and durations cleanly", () => {
    expect([formatClock(0), formatClock(565)]).toEqual(["8:47 AM", "6:12 PM"]);
    expect(getTuesdayCopy("en").duration(78)).toBe("1h 18m");
    expect(getTuesdayCopy("en").hoursShort(90)).toBe("1.5h");
  });
});
