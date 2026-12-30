# 03 Geometry

Grow a simple primitive into a designed structure from explicit parameters, so the shot can be changed and rendered again without losing its identity.

## Rules

- Separate geometry generation from animation time.
- Expose count, radius, thickness, phase, scale, color, and seed as named parameters.
- Use stable IDs and world units for all instances.
- Add variation only through a recorded seed and bounded ranges.
- Keep complexity proportionate to the approved render budget.

## Flow

1. Build one primitive and inspect its silhouette at the intended camera distance.
2. Derive the array of instances from its stable local transform. Store parameter defaults, ranges, and descriptions.
3. Define start, middle, and end states at exact frame indexes, with an interpolation that reaches each endpoint exactly.
4. Give each instance a deterministic phase offset.
5. Animate the primary transformation before any secondary variation. Preview in flat color to isolate shape and timing.
6. Apply the material intent from `look.json`; final materials come with the light stage. Inspect the busiest frame for intersections, flicker, aliasing, and visible geometry limits.
7. Save a versioned editable source and a reproducible render entry point. Export a small frame sequence before committing to a full render.

## `geometry.json`

Primitive type, seed, parameters, instance IDs, world transforms, frame range, dependencies, and renderer version. Each instance has one clear owner and one deterministic transform at any frame. Add measured render observations only when you have them.

## Checks

- One chosen frame rendered twice with identical inputs matches, by image or by transform state, whichever the renderer permits.
- First, midpoint, and end compositions were inspected.
- The transition reaches its intended endpoint.
- Adjacent shots can use the same object origin.
- No accidental intersections.

## Deliver

Editable geometry files, `geometry.json`, sample frames or a preview, the dependency list, exact build and render commands, and a concise quality report. When the renderer is missing, provide the code and label the media pending.

Example: FORM grows one ring into twelve around a shared origin over frames 000–071, then converges them into an organized sculpture. Its test settings are count 12, radius 1 world unit, phase spacing 30 degrees, and seed 42.
