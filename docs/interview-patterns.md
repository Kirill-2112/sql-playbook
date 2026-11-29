# Interview patterns: how the set was chosen

The "Interview patterns" set in Practice (`INTERVIEW_IDS` in `src/content/writeTrack.ts`) is not a claim about what
interviewers ask most. Nobody publishes such numbers. It is the set of query patterns that public interview-prep
guides repeat most often, counted on 2026-11-29.

## Sources (read 2026-11-29)

| # | Source | What it lists |
|---|--------|---------------|
| S1 | CoPilot Interview, "SQL Interview Questions: The Patterns That Repeat" — copilotinterview.com/blog/sql-interview-questions | 8 patterns |
| S2 | dev.to (de_clerke), "SQL Interview Problems for Data Engineers: 30 Patterns That Actually Get Asked" | 21 problems |
| S3 | PracHub, "Top 50 SQL Interview Questions with Answers (2026)" — prachub.com/resources/top-50-sql-interview-questions-with-answers-2026 | 43 query questions |
| S4 | Huru, "SQL Interview Questions and Answers (2026)" — huru.ai/sql-interview-questions/ | 8 practice problems |
| S5 | Interview Pilot, "Advanced SQL Interview Questions for 2026" — interviewpilot.app/blog/advanced-sql-interview-questions | 8 questions |
| S6 | DataCamp, "Top 99 SQL Interview Questions and Answers" — datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners | query-writing questions |
| S7 | LeetCode, "SQL 50" study plan — leetcode.com/studyplan/top-sql-50/ | 50 problems |
| S8 | DataLemur, "20 Advanced SQL Interview Questions" — datalemur.com/blog/advanced-sql-interview-questions | 10 of the 20 titles read |

## Count

A pattern counts once per source, however many of its problems the source has.

| Pattern | Sources | Count |
|---------|---------|-------|
| Gaps and islands (consecutive days, streaks) | S1 S2 S3 S4 S5 S6 S7 S8 | 8 |
| Top N per group | S1 S2 S3 S4 S5 S6 S7 | 7 |
| Running total | S1 S2 S3 S4 S5 S6 S8 | 7 |
| Duplicates: find, delete, keep one | S1 S2 S3 S4 S6 S7 S8 | 7 |
| Compare with the previous period (LAG, month over month) | S1 S2 S3 S4 S7 S8 | 6 |
| Self-join (pairs, employee and manager) | S1 S2 S3 S4 S7 S8 | 6 |
| Second / Nth highest | S3 S4 S5 S6 S7 | 5 |
| Conditional aggregation, pivot (CASE) | S1 S2 S3 S6 S7 | 5 |
| Rows with no match (anti-join) | S1 S3 S4 S7 | 4 |
| Moving average | S2 S3 S5 S7 | 4 |
| First / latest row per group | S3 S4 S5 S7 | 4 |
| Groups that meet a condition (HAVING, "did both") | S2 S3 S7 | 3 |
| Percentages and ratios | S3 S7 S8 | 3 |
| Retention, cohorts | S2 S3 S7 | 3 |
| Recursive hierarchy | S2 S3 S5 | 3 |
| Funnel | S2 S3 S5 | 3 |
| Date windows ("within 7 days") | S2 S3 S7 | 3 |
| Median | S3 S8 | 2 |
| Above the group average | S3 S6 | 2 |
| Sessionization | S2 S3 | 2 |

## The set

Every pattern in at least half the sources (4 of 8) gets one exercise (two for gaps and islands, top N per group and duplicates); patterns in 3 sources get
one each. Funnel and date windows had no exercise, so two were written for this set: delivery-129 "The sign-up
funnel" and delivery-130 "An order in the first week" (2026-11-29). Dropped from the first version: "the latest rows", "in one set, not the other", "above the average",
the median, "every month, also the empty ones", "compare each row with its group".
