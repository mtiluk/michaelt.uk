const WINDOW_MS = 60 * 60 * 1000;
const PER_VISITOR = 3;
const OVERALL = 30;

/** Kept in memory only, and forgotten after an hour. */
const recent: { visitor: string; at: number }[] = [];

function visitorOf(req: Request) {
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

/** Counts one signing, or returns false when this visitor, or everyone together, has signed too often. */
export function allowSigning(req: Request) {
  const now = Date.now();
  while (recent.length > 0 && now - recent[0].at > WINDOW_MS) recent.shift();

  const visitor = visitorOf(req);
  if (recent.length >= OVERALL || recent.filter((r) => r.visitor === visitor).length >= PER_VISITOR) return false;
  recent.push({ visitor, at: now });
  return true;
}
