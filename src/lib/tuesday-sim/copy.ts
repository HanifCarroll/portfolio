import type { Locale } from "../../i18n";
import type { DayMetrics } from "./engine";
import { TUESDAY_COMPANY } from "./story";

type OutcomeCounts = Pick<DayMetrics, "dropped" | "complaints" | "carried">;
const { name, people, weeklyFieldJobs } = TUESDAY_COMPANY;

export const ONE_TUESDAY_PATH = "/projects/one-tuesday/";

const mirrorQuestionEn = "Which of these problems show up in your business?";

const en = {
  title: "One Tuesday, twice",
  kicker: "Interactive project",
  company: `${name} is a fictional ${people}-person service company handling about ${weeklyFieldJobs} field jobs a week. Bookings, changes, quote requests, and issues arrive throughout each day.`,
  old: "Old Tuesday",
  new: "New Tuesday",
  yes: "Yes",
  no: "No",
  booking: "Book a 30-minute fit call",
  duration(minutes: number) {
    const rounded = Math.round(minutes);
    if (rounded < 60) return `${rounded} minutes`;
    const hours = Math.floor(rounded / 60);
    const remainder = rounded % 60;
    return remainder === 0 ? `${hours} hours` : `${hours}h ${remainder}m`;
  },
  hours: (minutes: number) => `${(minutes / 60).toFixed(1)} hours`,
  minutesShort: (minutes: number) => `${Math.round(minutes)}m`,
  hoursShort: (minutes: number) => `${(minutes / 60).toFixed(1)}h`,
  count: (value: number, total: number) => `${value} of ${total}`,
  sameRequests: (arrivals: number, end: "." | ":" = ".") =>
    `Both runs receive the same ${arrivals} requests, and both operators work continuously. Only the workflow changes${end}`,
  reader: {
    intro: (arrivals: number) =>
      `Follow the same ${arrivals} requests through two versions of the workflow: first through the original setup, then after six changes.`,
    heroAlt: "Laptop showing the original One Tuesday simulation",
    launchNote:
      "Run the three-part experience to feel the queue, add each change, and compare both workflows under the same demand.",
    launch: "Run the interactive project",
    old: "The old Tuesday",
    intake:
      "Requests arrive through email threads, phone calls, texts, walk-ins, and sticky notes. Nobody owns intake, so everyone does it a little.",
    status:
      "A request gets answered twice or not at all. Finding the status of a job means finding the person who last touched it.",
    day: (arrivals: number) =>
      `Across the nine-and-a-half-hour day, ${arrivals} requests arrive while the operator works continuously:`,
    coordination:
      "Even with the operator working continuously, the old workflow spends most of the day finding, re-keying, forwarding, and confirming requests.",
    build: "Six changes to the workflow",
    changes: "Each change removes one source of repeated work, delay, or uncertainty from the day.",
    compare: (arrivals: number) => `The same ${arrivals} requests, twice`,
    comparison: (handled: number, carried: number, hours: string) =>
      `The redesigned workflow handles ${handled} more requests, carries ${carried} fewer into tomorrow, and spends ${hours} less on coordination.`,
    stress: "The stress test",
    stressSetup: "Double the requests, take the dispatcher out, and disable the scheduling API:",
    assumptions: "What drives the simulation",
    measure: "Measure",
    underStress: "Under stress",
    arrivals: "Requests arrived",
    handled: "Handled",
    forgotten: "Forgotten entirely",
    carried: "Carried into tomorrow",
    duplicates: "Duplicate requests",
    angry: "Angry customer calls",
    average: "Average wait for an answer",
    manual: "Operator time on coordination",
    mirrorQuestion: mirrorQuestionEn,
    instructions: "Answer Yes or No for each statement.",
    legend: "Problems that show up in your business",
    answered: (value: number | "{answered}", total: number) => `${value} of ${total} answered`,
    closing:
      "If these problems show up in your business, start with the workflow causing the most delay or repeated work.",
    email: "Email me about your workflow",
  },
  chrome: {
    read: "Read the story",
    intro:
      "You’ll run one of its Tuesdays twice — first with requests scattered across five inboxes and one person’s memory, then after adding six workflow changes one at a time.",
    start: "Clock in",
    preferReader: "Prefer prose? Read the story instead",
    acts: [
      "Act I — The Old Tuesday",
      "Act II — The Build",
      "Act III — The New Tuesday",
      "The Mirror",
    ],
    end: "End of the day",
    handled: ["You handled ", " of ", " requests."],
    counts: ({ dropped, complaints, carried }: OutcomeCounts) => [
      dropped === 1 ? " was forgotten." : " were forgotten.",
      complaints === 1 ? " customer called angry." : " customers called angry.",
      carried === 1 ? " rolls into tomorrow." : " roll into tomorrow.",
    ],
    oldRun: "That was your run through the old workflow.",
    next: "Next, add six workflow changes. In the final comparison, both versions receive the same demand and the operator works continuously. Only the workflow changes.",
    continue: "See what changed",
  },
  actOne: {
    section: "Act 1: the old Tuesday",
    stage: "Act 1: run the old Tuesday",
    time: "Time of day",
    handled: "Handled",
    forgotten: "Forgotten",
    angry: "Angry calls",
    backlog: "Backlog",
    busy: "You’re tied up…",
    free: "You’re free — take a request",
    skip: "Skip the day",
    demand: "Requests come in through five places at once.",
    compactAction: "Watch the operator fall behind.",
    compactNote: "The day runs about 30 seconds — skip it in the top right.",
    action: "Click one to deal with it.",
    note: "You can only handle one at a time. Get to 6:12\u00a0PM — or skip the day in the top right.",
    channels: {
      inbox: "Inbox",
      phone: "Phone",
      text: "Texts",
      walkin: "Walk-ins",
      sticky: "Sticky notes",
    },
    actions: { quote: "Quoting", booking: "Booking", change: "Re-scheduling", issue: "Forwarding" },
    kinds: { quote: "quote", booking: "booking", change: "change", issue: "issue" },
    extra: (total: number) => `+${total} more`,
    duplicate: "duplicate?",
    complaint: "angry call",
  },
  actTwo: {
    weeks: "Weeks 1–11",
    title: "Six changes, one at a time",
    compactIntro:
      "No platform rewrite. One decision per week, each one visible in the numbers below.",
    intro:
      "No platform rewrite. One decision per week, each one visible on the map as it lands. Keep scrolling.",
    handled: "handled",
    forgotten: "forgotten",
    angry: "angry calls",
    average: "avg wait",
    coordination: "coordination",
    channels: ["Email", "Phone", "Text", "Walk-in", "Sticky"],
    intake: "Front door",
    queue: "every request, one queue",
    record: "Job record",
    shared: "one per job · everyone reads it",
    customers: "Customers",
    updates: "hear from us first",
    triage: "AI triage",
    exampleKind: "booking",
    exampleTime: "Tue AM",
    dashboard: "This week",
    dashboardCount: "forgotten: 0",
  },
  actThree: {
    kicker: "Same Tuesday, twice",
    title: "What the same day looks like with the system in place",
    demand:
      "Both runs receive the same modeled demand, and both operators work continuously. Only the workflow changes.",
    counts: ({ dropped, carried, complaints }: DayMetrics) =>
      `${dropped} forgotten · ${carried} carried · ${complaints} angry calls`,
    savings: (hours: number) =>
      `The redesigned workflow uses ${hours.toFixed(1)} fewer modeled hours on coordination.`,
    oldCaption: "The old workflow under the same demand.",
    newCaption: "The redesigned workflow under the same demand.",
    handled: (_count?: number) => "handled",
    waiting: "waiting",
    forgotten: (_count?: number) => "forgotten",
    backlog: (_count: number) => "backlog",
    angry: (_count: number) => "angry",
    skip: "Skip to results",
    verdict: "Same day, both ways:",
    verdictDetail: (before: DayMetrics, after: DayMetrics, hours: number) =>
      `the old workflow handles ${before.completed} of ${before.arrivals}, forgets ${before.dropped}, and carries ${before.carried} into tomorrow. The redesigned workflow handles ${after.completed} of ${after.arrivals}, forgets ${after.dropped}, and uses ${hours.toFixed(1)} fewer modeled hours on coordination.`,
  },
  mirror: {
    heading: "The mirror",
    label: "How does your operation compare",
    question: mirrorQuestionEn,
    closing: "If any of that sounds like your week, tell me what’s getting harder to run.",
    email: "Or email me your Tuesday",
  },
};

export const getTuesdayCopy = (_locale: Locale = "en") => en;
