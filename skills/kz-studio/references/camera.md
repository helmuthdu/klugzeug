# 04 Camera

Design a deliberate move that reveals the subject without losing clarity, on an editable, frame-indexed rig.

## Rules

- Read the real scene bounds and coordinate system. Assume no camera or lens convention until verified.
- Specify the focal target and the camera position independently.
- Record focal length or field of view, aspect ratio, and near and far clipping.
- Protect the horizon, up direction, and front-facing screen direction unless rotation is intentional.
- Use one dominant motion at a time: push, orbit, track, or reveal.
- Avoid crossing geometry, abrupt speed changes, and depth of field that hides essential information.

## Flow

1. Identify the primary subject and its bounding volume across the whole shot. Decide what must stay visible in each framing.
2. Place the starting camera and choose the final framing before designing the path.
3. Add one midpoint pose that expresses depth or parallax. Record position, target, lens setting, and frame index.
4. Build the motion with smooth, explicit interpolation. Keep target tracking separate, so a path change does not accidentally spin the view.
5. Evaluate the projected subject bounds at sample frames and around the tightest composition. Adjust position or lens only where needed.
6. Preview the move in a simplified scene. Watch the full shot at normal speed for unwanted acceleration, motion sickness, clipping, or jerky aim.
7. Create framing presets for each approved ratio that preserve the subject and final title layout. Never stretch the horizontal composition.

## `camera.json`

Scene coordinate convention, frame range, camera transform keyframes, target positions, projection settings, lens or field of view, aperture if used, aspect-specific framing, and render command. Store the rig as a named, editable scene element.

## Checks

Inspect the start, middle, end, and maximum-motion frames.

- No visible contact with scene geometry and no clipping.
- No unintended screen-direction reversal.
- No cut that jumps in scale without reason.
- The camera settles at the declared frame.
- The subject and title stay inside the safe region.
- Playback is smooth at normal speed.

## Deliver

The editable rig, `camera.json`, a framing contact sheet, a low-cost preview if supported, exact commands, and review notes. Preserve the approved scene, and report proposed geometry or shot-timing changes separately.

Example: FORM's establishing shot starts wide at frame 000, pushes toward the ring sculpture by 036, and settles at 071. A plan-view sketch can describe the path; real distances depend on scene scale.
