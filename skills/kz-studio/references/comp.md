# 06 Comp

Finish the sequence with a restrained composite that improves hierarchy, never one that conceals poor animation.

## Rules

- Work in the same frame numbering and color space as the render.
- Keep the base image unchanged, in a separate composite source.
- Localize bloom and atmosphere through masks or the appropriate passes. When there is no depth pass, do not claim depth-based effects.
- Keep the title a protected, crisp layer after destructive effects.
- Use temporal effects sparingly, and handle sequence boundaries explicitly.
- Keep every effect individually switchable and testable.

## Flow

1. Inspect the actual files. Verify resolution, frame ranges, alpha convention, and color metadata before mixing passes, and name any missing or mismatched input.
2. Create the editable stack, bottom to top: base beauty, optional depth treatment, localized highlight effect, grade, protected text. Record each effect's purpose.
3. Build the clean input composite before adding effects. Check the edges of transparent objects against the intended background.
4. Add one controlled effect at a time. Compare an enabled and a disabled still at identical exposure and framing.
5. Grade with restraint to support the approved palette. Gradients keep detail, and nothing important is lost in shadows or highlights.
6. Inspect the moving sequence for temporal pumping, mask edges, noise, flicker, motion smearing, and text readability. Fix defects at the layer that causes them, not by obscuring them.
7. Save the composite and export a low-cost review. Make a side-by-side before and after contact sheet with exactly matching frame IDs.

## `comp.json`

Input paths and versions, verified frame range, color interpretation, alpha mode, layer order, parameter values, masks, motion-related settings, protected title layers, and output settings. Every effect can be disabled independently for review.

## Checks

Inspect at delivery resolution and at phone size, comparing the same frame before and after each major effect.

- No missing assets and no mismatched frame numbers.
- No alpha fringes.
- No blown highlights.
- No unwanted title blur or crushed text.

## Deliver

The editable composite, `comp.json`, before and after stills, review media if available, render commands, and outstanding issues.

Example: FORM uses a warm ring highlight and a restrained local glow behind the type, and the word stays readable through the final hold.
