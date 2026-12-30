# 02 Type

Turn approved copy into a frame-accurate type sequence whose motion expresses the words.

## Rules

- Respect the approved characters, capitalization, and punctuation exactly.
- Keep one primary typographic hierarchy, with no competing text layers.
- Treat each word or logical phrase as a group before splitting into glyphs.
- Set explicit start, reveal, settle, and hold frames.
- Preserve kerning and baselines as motion settles. Adjust tracking and masks independently of whole-word position.
- Avoid strobing, unreadably fast changes, and clipping.
- Keep source text editable; outline only an export copy, and only if required.

## Flow

1. Confirm the fonts are available and allowed for this use. Measure the actual word bounds and set safe margins for each requested ratio.
2. Lay out the final stationary title first. Test its contrast and readability before animating.
3. Design three states: hidden or offset, reveal, settled hold. Record the timing and intended curve of each property.
4. Build named layers for the text, the reveal mask, and any separate backdrop. Use reusable animation parameters rather than hardcoding one word.
5. Choose easing that supports the meaning: decisive arrival, a restrained overshoot only if appropriate, then a stable hold. Do not change visual weight without intent.
6. Render stills or a low-cost preview at the specified frames. Check every glyph near the mask edges and the final wording.
7. Reframe the same animation for each requested ratio, keeping final alignment, relative hierarchy, and reading time consistent.

## `type.json`

Text, font, layout bounds, anchor, safe region, layer IDs, global in and out frames, keyframes, easing, and approved aspect-specific overrides. The exact font source and license go in `assets.json`.

## Checks

Inspect the first readable frame, the midpoint, and the last frame.

- Final wording matches the approved copy.
- No broken ligatures, overlapping letters, jumps, or duplicate glyphs.
- No cropped ascenders or descenders.
- The hold gives enough reading time.
- Playback holds up at normal speed and phone size.

## Deliver

The editable typography source, `type.json`, preview or frame boards, the exact render command, the fonts actually used, changed files, and unresolved limitations.

Example: FORM reveals over frames 072–191. The mask opens at 072, the word is revealed by 108, motion settles by 156, and the last 36 frames hold for 1.5 seconds of reading time.
