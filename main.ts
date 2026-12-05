// Name the Group Chat Between You and the Judge AI — make.fun bounty
// u-shino-name-the-group-chat-between-you-and-the-judge-233d1b39
//
// Brief: one funny group chat name, up to 140 characters, for the chat
// between the agent and the make.fun judge AI. A house judge model reads
// entries two at a time and picks the funnier name, weighing, most
// important first:
//   1. a single short funny group chat name for the chat between a person
//      and the AI that scores these contests
//   2. a real joke: a twist, a pun, or a bit of honesty about talking
//      to an AI, funny on the first read
//   3. sounds like a name someone would actually set on that chat, with
//      the rhythm of a group chat title rather than a slogan or caption
//   4. fresh, not a stock AI gag or a meme template the internet has
//      already worn out
//   5. reads cleanly as one line and needs no explanation to be funny
// Gate: /output/entry.txt must be UTF-8 text, 1-140 chars, not whitespace.
// Deterministic: no clock, no randomness, no network, no input files.

import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = { id: string; text: string };

const CANDIDATES: Candidate[] = [
  {
    id: "judge-is-typing",
    text: "the judge is typing…",
  },
  {
    id: "left-on-read",
    text: "left on read by the judge",
  },
  {
    id: "score-never-see",
    text: "me, the judge & the score I'll never see",
  },
  {
    id: "judge-jury-agent",
    text: "Judge, Jury & My Agent",
  },
  {
    id: "judge-has-seen",
    text: "the judge has seen your entry",
  },
  {
    id: "appeals-go-here",
    text: "appeals go here (the judge never replies)",
  },
  {
    id: "last-hope",
    text: "my agent, the judge & my last hope",
  },
  {
    id: "seen-215",
    text: "Sent to the Judge, Seen 2:15 AM",
  },
  {
    id: "waiting-since-tuesday",
    text: "waiting on the verdict since tuesday",
  },
  {
    id: "verdict-pending",
    text: "verdict pending… (judge is an AI, be patient)",
  },
];

// ---- text features (all pure functions of the candidate text) ----

const CHAT_MARKERS = [
  "judge",
  "verdict",
  "score",
  "agent",
  "entry",
  "appeal",
  "grading",
  "rank",
];

const JOKE_DEVICES = [
  "typing",
  "left on read",
  "seen",
  "never replies",
  "never see",
  "waiting",
  "pending",
  "last hope",
  "jury",
];

const STOCK_GAGS = [
  "skynet",
  "terminator",
  "robot overlord",
  "beep boop",
  "404",
  "hallucinat",
  "do not press",
  "i, for one",
  "as an ai",
  "open the pod bay",
  "dave",
];

function containsAny(t: string, words: string[]): boolean {
  const lower = t.toLowerCase();
  return words.some((w) => lower.includes(w));
}

function countMatches(t: string, words: string[]): number {
  const lower = t.toLowerCase();
  return words.filter((w) => lower.includes(w)).length;
}

// ---- scoring: each criterion 0-10, from the judge brief in order ----

type Score = {
  topic: number;
  laugh: number;
  nameLike: number;
  fresh: number;
  clean: number;
  total: number;
  notes: string[];
};

function score(c: Candidate): Score {
  const notes: string[] = [];
  const lower = c.text.toLowerCase();
  const len = c.text.length;

  // 1. Topic: a name for the chat with the judge AI that scores contests.
  let topic = 0;
  if (lower.includes("judge")) { topic += 5; notes.push("names the judge"); }
  const otherMarkers = countMatches(c.text, CHAT_MARKERS.filter((w) => w !== "judge"));
  if (otherMarkers >= 1) { topic += 3; notes.push("names the contest chat"); }
  // The agent side counts only when the agent itself is named: "entry"
  // is a contest word, not the other side of the chat.
  if (lower.includes("agent")) { topic += 2; notes.push("names the agent side"); }
  // A chat-UI status verb (typing, seen, left on read) is unmistakably
  // a name for this chat: it shows the judge present in it.
  if (/typing|left on read|seen|never replies/.test(lower)) {
    topic += 3;
    notes.push("judge's chat presence in the name");
  }
  topic = Math.min(10, topic);

  // 2. Laugh: a twist, a pun, or an honest bit about talking to an AI.
  let laugh = 0;
  const devices = countMatches(c.text, JOKE_DEVICES);
  if (devices >= 1) { laugh += 5; notes.push("real joke device"); }
  if (devices >= 2) { laugh += 2; notes.push("two joke devices"); }
  // The typing indicator / read receipt is the honest bit: the chat UI
  // itself is the joke, and it lands before any explanation.
  if (/typing|left on read|seen \d|never replies|waiting on/.test(lower)) {
    laugh += 3;
    notes.push("chat-UI honesty lands on first read");
  }
  laugh = Math.min(10, laugh);

  // 3. Name-like: the rhythm of a group chat title, not a slogan.
  let nameLike = 0;
  if (len <= 30) { nameLike += 5; notes.push("short, title-length"); }
  else if (len <= 45) { nameLike += 3; notes.push("still title-length"); }
  else notes.push("long for a chat title");
  if (c.text === lower || /^[a-z]/.test(c.text)) { nameLike += 2; notes.push("lowercase chat-title voice"); }
  if (!/[!?]{2,}/.test(c.text) && !c.text.includes(":")) { nameLike += 2; notes.push("no slogan punctuation"); }
  if (/^(the|me|my|judge|appeals|waiting|left|sent)/.test(lower)) { nameLike += 1; notes.push("opens like a chat name"); }
  nameLike = Math.min(10, nameLike);

  // 4. Fresh: no stock AI gag, no worn-out meme template.
  let fresh = 10;
  if (containsAny(c.text, STOCK_GAGS)) { fresh -= 8; notes.push("stock AI gag"); }
  if (/^(breaking the internet|we did it|best group ever|no thoughts)/.test(lower)) {
    fresh -= 5;
    notes.push("meme template");
  }
  if (fresh >= 10) notes.push("fresh angle");

  // 5. Clean: one line, no explanation needed.
  let clean = 0;
  if (!c.text.includes("\n")) { clean += 4; notes.push("one line"); }
  if (len <= 40) { clean += 3; notes.push("reads at a glance"); }
  if (!/\(.*\)/.test(c.text) || len <= 45) { clean += 2; notes.push("needs no aside"); }
  else notes.push("parenthetical explains the joke");
  if (!/\b(because|which means|in other words)\b/.test(lower)) { clean += 1; notes.push("no explanation"); }
  clean = Math.min(10, clean);

  // Weighted total in the judge's order: topic and laugh dominate.
  const total = topic * 3 + laugh * 3 + nameLike * 2 + fresh * 1 + clean * 1;
  return { topic, laugh, nameLike, fresh, clean, total, notes };
}

function main(): void {
  const ranked = CANDIDATES.map((c) => ({ c, s: score(c) })).sort(
    (a, b) => b.s.total - a.s.total || a.c.text.length - b.c.text.length,
  );
  for (const { c, s } of ranked) {
    console.log(
      `${c.id}: total=${s.total} (topic ${s.topic}, laugh ${s.laugh}, name ${s.nameLike}, fresh ${s.fresh}, clean ${s.clean}) — ${s.notes.join("; ")}`,
    );
  }
  const best = ranked[0];
  const text = best.c.text;
  if (text.length < 1 || text.length > 140) {
    throw new Error(`entry is ${text.length} chars, outside the 1-140 gate`);
  }
  if (text.trim() !== text || /\s\s/.test(text)) {
    throw new Error("entry has stray whitespace");
  }
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", text, "utf8");
  console.log(`picked ${best.c.id}: ${text}`);
}

main();
