# 01 Direction

Turn the brief into one recognizable visual system that every later scene can use.

## Design language

- One central motif, with its meaning explained. Favor a distinct silhouette over decorative complexity.
- Palette limited to a base, an accent, a neutral, and an optional secondary, with exact color values.
- Licensed or supplied fonts, with family, weight, tracking, line height, and safe-area margins.
- Scale, negative space, camera intent, and light direction are decided here, not later.

## Flow

1. Read the brief and available media. Write the intended emotion, audience, and visual payoff in `LOOK.md`, reduced to one memorable transformation.
2. Develop three directions that differ in composition, contrast, and motion personality, not just hue. Name each in plain language.
3. Build an editable style frame for each with installed tools. When rendering is not possible, supply an editable layout or detailed board and mark the rendered preview pending.
4. Compare the three at identical scale and in a phone-sized view. Say how each supports or weakens the message.
5. Present the strongest direction with one alternative, and wait for the decision.
6. Translate the approved direction into `look.json`.
7. Make three reference frames: start, transformation, and end hold. Give each a persistent ID and its intended frame.

## `look.json`

Palette, type tokens, spacing, material intent, light references, aspect-safe regions, logo usage, and reference frame IDs with their frames.

## Checks

- Type is legible at 120 px wide.
- The motif is recognizable in silhouette.
- The primary message survives a vertical crop.
- Frames were compared under the same viewing transform.

Record what you saw, not what should happen.

## Deliver

`LOOK.md`, `look.json`, the three editable style boards, reference frames if rendered, asset provenance, and unresolved decisions. Add one short instruction for the animation stages on how to preserve the look.

Example: FORM compared Editorial (warm paper, ink), Industrial (dark field, copper), and Sculptural, and selected Sculptural: ink, copper, cream, and sage, with one ring that assembles into the wordmark.
