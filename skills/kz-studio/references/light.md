# 05 Light

Build a restrained lighting and material system that reveals the form and reproduces across shots.

## Rules

- Identify the renderer's actual shading model and color management. Parameters do not carry over between engines.
- Start with one dominant key. Add fill and rim only when necessary.
- Keep light positions and intensities stable unless the animation calls for change.
- Use a shared material library rather than modifying duplicates one by one.
- Preserve readable text and enough foreground-to-background contrast.
- Record the color space, view transform, exposure, and intended output.
- Verify licenses for textures, HDRIs, and supplied models.

## Flow

1. Inspect geometry normals, scale, material assignments, and the approved camera framing.
2. Build a neutral test rig. Render a swatch of each proposed roughness or finish under the same light and exposure.
3. Choose a surface response. Create named, reusable materials with base color, roughness, metallic or its equivalent, and normal or displacement inputs.
4. Set one large key to define shape. Add restrained fill for dark detail, and a rim if edges need separation. Keep unnecessary lights disabled.
5. Test the look on a representative still and on the brightest and darkest frames of the moving sequence.
6. Tune exposure and reflections without cheating the approved palette. Check for temporal shimmer and visible texture repetition.
7. Lock the materials and lights. Save a cheap, reproducible render test so another shot can confirm the same treatment.

## `lighting.json`

Material IDs and parameters, asset sources, light transforms and intensities, environment settings, color transform, output intention, and renderer version. Version lighting and materials separately from geometry and animation.

## Checks

- Adjacent shots match under the same display transform.
- Specular highlights and shadow detail hold.
- Surfaces are continuous, with no flickering reflections.
- Text contrast is sufficient.

## Deliver

The named material library, the editable light rig, `lighting.json`, reference stills if rendered, the render command, and a concise comparison of chosen and rejected material tests. Report missing assets and color-management uncertainties.

Example: FORM compares copper at roughness near 0.70 (matte), 0.35 (satin), and 0.15 (polished) on a normalized control. Choose from the material test, not from these numbers.
