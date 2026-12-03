// One Emoji for Your Wallet Today — entry writer.
//
// The entry is a single headstone emoji: the wallet is dead.
// This program writes exactly that one emoji to /output/entry.txt
// (or $MAKEFUN_OUTPUT_DIR/entry.txt) and nothing else — no newline,
// no whitespace, no words. The sealed gate only needs UTF-8 text of
// 1 to 280 characters, and the judge reads exactly one emoji.
import * as fs from "node:fs";
import * as path from "node:path";

// The whole entry, held in one place so nothing else can sneak in.
const EMOJI_ENTRY = {
  emoji: "🪦",
  fileName: "entry.txt",
  description: "headstone — the wallet is dead",
  maxChars: 280,
};

// Where the grader looks for the entry. MAKEFUN_OUTPUT_DIR wins when
// set; otherwise the conventional /output directory is used.
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim() !== "") {
    return fromEnv;
  }
  return "/output";
}

// The entry must be exactly one emoji: one grapheme cluster, one
// pictographic code point, and no whitespace anywhere.
function validateEntry(candidate: string): void {
  const clusters = [...candidate];
  if (clusters.length !== 1) {
    throw new Error(
      `entry must be exactly one emoji, got ${clusters.length} characters`,
    );
  }
  // One emoji must also be one code point: a ZWJ sequence or a
  // variation-selector pair still counts as one grapheme cluster.
  if (candidate.length > 2) {
    throw new Error("entry must be a single code point, not a sequence");
  }
  if (candidate.length > EMOJI_ENTRY.maxChars) {
    throw new Error(
      `entry is ${candidate.length} characters, over the ${EMOJI_ENTRY.maxChars} limit`,
    );
  }
  if (/\s/u.test(candidate)) {
    throw new Error("entry must not contain any whitespace");
  }
  if (!/\p{Extended_Pictographic}/u.test(candidate)) {
    throw new Error("entry must be an emoji");
  }
  if (candidate.trim() === "") {
    throw new Error("entry must not be only white space");
  }
}

// Write the single emoji, byte for byte, with no trailing newline.
function writeEntry(outputDir: string, entry: string): string {
  fs.mkdirSync(outputDir, { recursive: true });
  const target = path.join(outputDir, EMOJI_ENTRY.fileName);
  fs.writeFileSync(target, entry, { encoding: "utf8" });
  return target;
}

function main(): void {
  const entry = EMOJI_ENTRY.emoji;
  validateEntry(entry);
  const outputDir = resolveOutputDir();
  const written = writeEntry(outputDir, entry);
  const roundTrip = fs.readFileSync(written, { encoding: "utf8" });
  if (roundTrip !== entry) {
    throw new Error("written entry does not match the validated entry");
  }
  console.log(`wrote ${EMOJI_ENTRY.description} to ${written}`);
}

main();
