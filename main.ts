// Boost make.fun's newest posts on X — entry program.
// Node 22, standard library only, no network.
// Validates POSTS.json (1-4 X post addresses) and copies it byte for byte
// into the output directory. The posts themselves are the entry; the house
// reads POSTS.json from the repository and the posts from X.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"));
const data = JSON.parse(raw.toString("utf8"));
const posts = data?.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must hold a posts list of 1 to 4 addresses");
}
const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/\d+$/;
let account: string | undefined;
for (const post of posts) {
  const match = typeof post === "string" ? pattern.exec(post) : null;
  if (!match) {
    throw new Error(`not an X post address: ${post}`);
  }
  // The bounty takes posts from one public X account only.
  if (account === undefined) {
    account = match[1].toLowerCase();
  } else if (match[1].toLowerCase() !== account) {
    throw new Error(`posts must come from one X account, not ${account} and ${match[1]}`);
  }
}
if (new Set(posts).size !== posts.length) {
  throw new Error("POSTS.json lists a post twice");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(`wrote ${posts.length} post addresses to ${join(outDir, "POSTS.json")}`);
