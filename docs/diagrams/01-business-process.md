# 01 — Business process (As-Is / To-Be)

marketing-bookmarketing-web คือหน้าเว็บฝั่ง browser ล้วน (marketing.bookchaowalit.com) เป็น demo โต๊ะวางแผนแคมเปญหนังสือ 3 แฟ้มสังเคราะห์ แต่ละแฟ้มมี 3 ช่องทางให้ติ๊ก log ทีละ move ไม่ใช่ marketing-campaign-platform ที่เป็นผลิตภัณฑ์จริง

Last reviewed: 2026-11-28 · commit `6d20404`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart TD
  PUSH["push or PR to main"] --> CI["GitHub Actions: shared ci-node + shared security scan"]
  MAIN["push to main"] --> VERCEL["Vercel Git deploy to marketing.bookchaowalit.com (per PRODUCT.md 2026-10-23; not gated by CI in .github/workflows; current production state [ต้องยืนยัน])"]
  VERCEL --> PAGE["GET / : first campaign file, progress = {}"]
  PAGE --> PICK["visitor picks a campaign file in the sidebar"]
  PICK --> MOVES["3 moves: anchor, depth, return, each with task and handoff proof"]
  MOVES --> LOG["tick a move or Log next move: logMove, firstOpen picks the next open one"]
  MOVES --> UNLOG["untick a logged move: unlogMove, other moves untouched"]
  UNLOG --> PROG
  LOG --> PROG["progress bar and status pills: Logged, Next up, To do"]
  PROG --> LOST["state is React state only: reload loses it"]
  PROG --> RESET["Reset file: resetProgress, Undo toast opens"]
  RESET -->|"reset another file while toast is open: joins the same batch, 6 s restarts"| RESET
  RESET --> UNDO{"Undo within 6 s? (timer is cancelled while toast has focus, then restarts at a full 6 s when focus leaves)"}
  UNDO -->|yes| RESTORE["one Undo restores the cleared moves of every file in the batch, plus moves logged since"]
  UNDO -->|no| GONE["toast closes, moves stay cleared"]
  RESTORE --> PROG
  PAGE -.->|"runtime error, only if NEXT_PUBLIC_SENTRY_DSN set"| SENTRY["Sentry, errors only, scrubEvent strips request, user, query strings"]
```

Sources: `app/page.tsx`, `components/app-shell.tsx`, `lib/bookmarketing.ts`, `lib/sentry.ts`, `next.config.ts`, `PRODUCT.md`

ข้อเท็จจริงจากโค้ด: ไม่มี API, MCP route, storage หรือ network call ของตัวเอง. [ต้องยืนยัน] สถานะ deploy ปัจจุบัน (PRODUCT.md บันทึก Git link เมื่อ 2026-10-23).

## To-Be

ไม่มี To-Be ที่เขียนไว้

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | ไม่มี To-Be ของผลิตภัณฑ์ (demo สังเคราะห์; ตัวผลิตภัณฑ์จริงอยู่ที่ `marketing-campaign-platform`) → owner กำหนดบทบาทของ repo นี้ | decide | owner | `PRODUCT.md` §What it is และ §Live URL (การ reconcile ว่า card ลิงก์ repo ไหนเป็นการตัดสินใจของ owner) |

## Open questions

- portfolio card ควรลิงก์ repo นี้หรือ `marketing-campaign-platform` (PRODUCT.md ระบุเป็นการตัดสินใจของ owner)
- production ตาม `main` อยู่หรือไม่
