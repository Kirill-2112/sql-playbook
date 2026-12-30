/**
 * Does the task's text ask for a row order? Many solutions end in ORDER BY only so that their result is always the
 * same (`orderMatters` in the exercise). A learner who is not told to sort is not wrong without it, so the app checks
 * the order only when the text names one: "order by", "alphabetically", "most tracks first", ", by product_id".
 * "Ties by product_id" alone does not count: it says which rows to pick, not how to list them.
 */
const ASKS = [
  /\border(ed)?\s+by\b|\border:|\bsort(ed)?\b|\balphabetical|\bchronological|\bdescending\b|\bascending\b/i,
  // "in date order", but not "titles in time order joined by …" (the order inside one value)
  /\bin\s+(order|((alphabetical|calendar|date|time|reverse|id|name|departure|debut|cart|cabin)\s+order))\b(?!\s*(joined|as\b|\]|,\s*separated))/i,
  /\b(stores|departments|months|years)\s+in\s+order\b|\bin the order they were defined\b/i,
  // "…, most tracks first", but not "their first order"
  /\b(most|fewest|least|highest|lowest|largest|biggest|smallest|newest|oldest|latest|earliest|longest|shortest|cheapest|best|worst|busiest|fastest|slowest|widest|tallest|youngest|monday)(\s+[\w-]+){0,4}\s+first\b(?=\s*([.,;:()?!–—]|$|then\b|and\b))/i,
  // "…, by order_id." and "By product_id." as a sentence of its own
  /[,;]\s+by\s+[\w ,]+(?=[.;:()?!]|$)/i,
  /(^|[.!?]\s+)By\s+\w+/,
  // "The catalog lists products by name, 20 per page"
  /\blists\s[^.]{0,40}\bby\s+\w+/i,
]

export const asksForOrder = (prompt: string): boolean => ASKS.some((pattern) => pattern.test(prompt))
