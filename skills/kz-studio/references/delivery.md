# 07 Delivery

Turn the approved source into validated media with a reproducible project. Verify the exported file, not the intended settings.

## Rules

- Preserve the approved timing and source project.
- Use frame-indexed output with stable names and versions.
- Make the master and the review encodes distinguishable.
- Record the color transform, fps, resolution, codec, and audio settings.
- Derive other formats from an aspect-aware layout. Do not stretch, crop essential titles, or introduce duplicate frames.
- Use only provided, original, or properly cleared audio and assets.

## Flow

1. Validate scene dependencies, output paths, asset rights, and source versions. Calculate the expected inclusive frame count from the locked timeline.
2. Choose a short stress segment with rapid motion, dark gradients, fine detail, and the smallest title. Render and decode it before the full sequence.
3. Inspect it at normal speed and delivery size. Record defects and resolve them at the source, without changing the approved creative direction.
4. Render numbered frames or a master with the exact timeline settings. Save errors and logs, and keep the editable files for a rebuild.
5. Export the requested ratios with the approved framing presets. Add audio only if it is cleared and the brief requires it.
6. Probe each exported file for actual resolution, codec, frame rate, duration, decoded frame count, color tags, and audio channel layout. Compare with the expected values.
7. Play each final file. Inspect boundary frames, text holds, crop, and audio sync. When the tool cannot play it, those checks are `UNCHECKED`.

## `delivery.json`

One entry per deliverable: filename, dimensions, fps, frame count, duration, codec, color settings, source revision, exact render command, and a result for each check with its evidence path and what you observed.

```json
{
  "file": "<name>_master_v001.<ext>",
  "checks": [
    { "id": "frame-count", "expected": "<n>", "actual": "<n>", "result": "PASS", "evidence": "<probe output path>" },
    { "id": "playback", "result": "UNCHECKED", "reason": "<why the tool could not run it>" }
  ]
}
```

## Checks

- Frame count, fps, and duration match the locked timeline.
- Resolution and codec match the delivery spec.
- Safe-area crop holds in every ratio.
- Color tags are correct and the file decodes fully.
- Text holds, boundary frames, and audio sync are right in playback.
- Rights and approvals are recorded for every asset.

## Deliver

The master, requested review exports and ratio variants, editable source or reproducible build instructions, safe-area reference stills, `assets.json`, and `delivery.json`. When a render fails or cannot run, return the actual blocker and the remaining work. Wait for sign-off before publishing or deleting source material.

Example: FORM is 12 seconds at 24 fps, exactly 288 decoded frames, in 1920 x 1080, 1080 x 1920, and 1080 x 1080. These are sample formats, not defaults for another brief.
