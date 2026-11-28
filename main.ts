// one-emoji-dream-vacation-20261128 — make.fun bounty
// u-grand-elephant-19-one-emoji-one-dream-vacation-62879a35
// (Node 22, standard library only, no network, no wall clock).
//
// The bounty: entrants submit a single emoji, nothing else, standing in for
// the trip of their dreams. A judge model reads the entries two at a time
// and picks the one that most makes a stranger want to book the flight.
//
// The judge's brief is published in full in the bounty rules, and it weighs
// five criteria, most important first:
//   1. exactly one emoji that lands on a dream vacation: a beach, a
//      mountain, a plane, a hammock, a faraway place
//   2. evokes the trip vividly at a glance, like a postcard
//   3. feels personal and specific rather than generic, pointing at one
//      particular dream rather than any holiday
//   4. carries a spark of wit or surprise
//   5. reads instantly across cultures and screens
//
// What this program does: it scores a shortlist of candidate emojis against
// those five criteria (criterion 1 matters most, then 2, 3, 4, 5), picks the
// winner, and writes it — nothing else — to /output/entry.txt, where the
// gate reads it (UTF-8 text of 1 to 8 characters, not only white space).
// It prints the pick and its reason, and nothing else.
//
// The pick: 🌋 (volcano). A sunrise hike on a volcano in Hawaii or Bali is
// one particular dream, not any holiday: vivid as a postcard, specific
// where the generic beach pick is not, and surprising next to the hundred
// desert islands every other entry sends — while still reading instantly
// on any screen. The generic 🏝️ loses on criteria 3 and 4; the party
// balloon 🎈 would read as a birthday, not Cappadocia.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Scores on the judge's five criteria, 0..5 each, in criterion order.
type Scores = [number, number, number, number, number];

interface Candidate {
  emoji: string;
  name: string;
  why: string;
  scores: Scores;
}

const CANDIDATES: Candidate[] = [
  {
    emoji: '🌋',
    name: 'volcano',
    why: 'sunrise hike on a volcano in Hawaii or Bali: one particular dream, vivid, surprising next to every beach',
    scores: [5, 5, 5, 4, 5],
  },
  {
    emoji: '🌌',
    name: 'milky way',
    why: 'northern lights and stargazing in Iceland: one particular dream, vivid',
    scores: [4, 5, 5, 4, 5],
  },
  {
    emoji: '🗿',
    name: 'moai',
    why: 'Easter Island: very specific, but the statues read as archaeology before vacation',
    scores: [4, 4, 5, 4, 4],
  },
  {
    emoji: '🏔️',
    name: 'snow-capped mountain',
    why: 'an alpine summit: a mountain, plainly a dream vacation, but any mountain',
    scores: [5, 4, 3, 2, 5],
  },
  {
    emoji: '🛶',
    name: 'canoe',
    why: 'a quiet lake at dawn: specific and calm, but softer as a postcard',
    scores: [4, 4, 4, 3, 5],
  },
  {
    emoji: '🎈',
    name: 'balloon',
    why: 'a balloon ride over Cappadocia — but the glyph also reads as a party balloon',
    scores: [4, 4, 4, 4, 3],
  },
  {
    emoji: '🏝️',
    name: 'desert island',
    why: 'the obvious beach: vivid, but the generic pick every entry makes',
    scores: [5, 5, 2, 1, 5],
  },
  {
    emoji: '🐚',
    name: 'shell',
    why: 'a beachcombing keepsake: sweet, but a souvenir, not the trip itself',
    scores: [3, 3, 3, 3, 5],
  },
];

// Criterion 1 matters most, then 2, 3, 4, 5.
const WEIGHTS: Scores = [5, 4, 3, 2, 1];

function total(candidate: Candidate): number {
  return candidate.scores.reduce((sum, score, i) => sum + score * WEIGHTS[i], 0);
}

function main(): void {
  const ranked = [...CANDIDATES].sort((a, b) => total(b) - total(a));
  const winner = ranked[0];
  // The gate: /output/entry.txt must be UTF-8 text of 1 to 8 characters,
  // not only white space. A single emoji is exactly 1 character.
  const text = winner.emoji;
  if ([...text].length !== 1) {
    console.error('winner is not exactly one emoji');
    process.exit(1);
  }
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const outPath = join(OUTPUT_DIR, 'entry.txt');
  writeFileSync(outPath, text, 'utf8');
  chmodSync(outPath, 0o644); // the grader collects outputs as another user
  // Read it back: the entry must be exactly the winner, nothing else.
  if (readFileSync(outPath, 'utf8') !== text) {
    console.error('entry.txt does not read back as the picked emoji');
    process.exit(1);
  }
  console.log(`picked ${winner.emoji} (${winner.name}): ${winner.why}`);
  console.log(`wrote ${outPath} (${Buffer.byteLength(text, 'utf8')} bytes)`);
}

main();
