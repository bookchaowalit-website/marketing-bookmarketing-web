# BookMarketing — design direction

## Identity (2026-12-11): the campaign poster

**One line:** each campaign file is a poster pasted on a grey wall: black and hot orange, condensed poster
type, the hook set as the campaign's headline.

- **Fonts** (`app/fonts.ts`, variables on `<html>`): Anton (one weight, no faux bold) for the brand, the campaign
  title, the posters, the hook, the move count and the working-rule title; Barlow 400–700 for everything you
  read. Thai system fonts (Noto Sans Thai, Leelawadee UI, Thonburi) stay in both stacks before the generic
  fallback. No Geist.
- **Palette, light** (shell tokens re-set at the end of `app/globals.css`): grey wall `#e8e8e8` with a faint
  halftone dot screen, sheets `#ffffff`, text `#111111` (15.4:1 / 18.9:1), muted `#4a4a4a` (7.2:1 / 8.9:1, 6.6:1
  on the selected tint), burnt-orange text `#b33a0b` (4.9:1 / 6.0:1), field edges `#6b6b6b` (4.4:1 on the wall),
  focus ring black. Hot orange `#ff5a1f` is never text on the light wall (2.6:1): the filled button carries black
  text (6.1:1) and a black 2px edge.
- **Palette, dark.** Wall `#0b0b0b`, sheets `#181818`, text `#f4f4f4` (17.9:1 / 16.1:1), muted `#b5b5b5`
  (9.6:1 / 8.7:1), orange text and focus ring `#ff7a45` (7.6:1 / 6.9:1), field edges `#8a8a8a` (5.1:1).
- **Posters** (both themes): black sheet, white title 18.9:1, grey lines 11.4:1, orange marks 6.1:1. The top bar is
  a black poster header with an orange rule in both themes (orange link 7.3:1 on it).
- **Signature: campaign cards as posters.** The three overview cards are black posters with a 10px orange top
  band, the file's mark (FN, QT, ML, from the data; drawn with CSS `content: attr(data-mark) / ""` so screen
  readers skip it) in big poster letters, and the title in upper case. The open file is printed in orange with a
  ring in the text colour, so it differs by fill and by edge, not by colour alone. The hook is the headline on a
  black sheet with an orange side band. Sheets are square with heavy top edges instead of soft shadow cards; the
  progress bar is orange on a black (dark: grey) track, 6.1:1 / 4.1:1.
- **Floor.** 3px focus ring; 44px tap targets; no horizontal scroll at 320/375; nothing animates. In forced colours
  the posters, hook and sheets get system-colour edges and the open poster an outline.

The notes below describe the page structure and still apply; where they mention Geist or the shell colours, the
identity above replaces them.

## Product surface

A design study for sequencing a book campaign around one clear promise. Pick one of three synthetic
campaign files and log each channel move (anchor, depth, return). Progress lasts for the visit only.

## System (2026-11-19)

The site uses the shared **App shell** (`app/app-shell.css`, `components/app-shell.tsx`, see
`APP-SHELL.md`), copied byte-identical from productivity-ideas-web. Colours are the shell's `--as-*`
tokens in light and dark (the cream/red theme, its 3.4–3.9:1 text and the hard-coded #e2dbcb,
#e7e0d3 and #47815b are gone); `.bm-*` additions in `app/globals.css` reuse them. Typography is Geist
via `app/fonts.ts`, with Thai system fonts (Noto Sans Thai, Leelawadee UI, Thonburi) before the
generic fallback.

- Sidebar: the three campaign files with the number of moves logged; on phones a row of
  pills that wraps onto a second line, so no file is cut off at the edge.
- Intro line above the title: one sentence on what the tool is for.
- Head: campaign title and audience, Log next move (the one filled button). Reset file (with Undo)
  sits in the progress card, away from it.
- The hook, a progress card (role="progressbar"), then the moves as rows with a round check (44px),
  and a status pill in words: Logged, Next up, To do — never colour alone. Results are announced
  in a polite live region.
- Footer back to bookchaowalit.com; `/more-projects` redirects there; sitemap/robots on
  marketing.bookchaowalit.com.
- Floor: text >= 12px, controls >= 44px, 3px focus ring, 4.5:1 text, 3:1 control edges, no horizontal scroll at 320px.

## Round 2 (2026-12-11): the poster reads top-down; a billboard header and footer

- **Hierarchy:** the campaign files are now a strip of small poster tabs (mark, title, state, next move) and the
  open file is one big black poster under an orange band: the title at up to 92px, the audience, Log next move,
  then the hook in orange under a rule. The headline is the first thing with weight; DOM order is unchanged.
- **Header:** a wheat-pasted billboard: the brand and tagline on a pasted orange label (black on orange 6.1:1,
  tilted 1.5°), the hub link as a white sticker (18.9:1), an orange torn edge under the black bar.
- **Footer:** a black band opened by the same orange torn edge, the links in Anton at 22px, white on black
  18.9:1, hover orange `#ff7a45` 6.9:1, focus ring `#ff7a45`.
- Phones (<=420px) shrink the label and sticker so nothing scrolls sideways at 320px.
