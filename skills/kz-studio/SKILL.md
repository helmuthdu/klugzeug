---
name: kz-studio
description: Direct and produce motion design and cinematic title films in seven stages — art direction, kinetic typography, procedural geometry, camera, lighting and materials, compositing, and validated delivery. Use when asked to design, animate, render, or export a title sequence, brand film, logo reveal, or kinetic type, or to run one of those stages on an existing film project.
argument-hint: '<film project path> [full | direction | type | geometry | camera | light | comp | delivery] [brief or focus]'
---

# kz-studio

Read `references/contract.md` next to this SKILL.md and the profile, then only the reference of the current stage.

## Stages

| Stage | Reference | Needs | Produces |
| --- | --- | --- | --- |
| direction | `references/direction.md` | brief, approved references, brand assets | `LOOK.md`, `look.json`, three style frames |
| type | `references/type.md` | approved copy, `look.json`, licensed fonts | `type.json`, editable type scenes |
| geometry | `references/geometry.md` | `look.json`, scene dimensions, renderer | `geometry.json`, editable scene |
| camera | `references/camera.md` | scene geometry, shot timing, `look.json` | `camera.json`, camera rig |
| light | `references/light.md` | `look.json`, scene, camera | `lighting.json`, material library |
| comp | `references/comp.md` | approved renders and passes, `look.json`, `type.json` | `comp.json`, editable composite |
| delivery | `references/delivery.md` | approved composite, delivery spec, asset manifest | master, exports, `delivery.json` |

`full` runs them in order; skip one the film does not need and say so. A named stage runs alone. With neither, start at the first stage without approved output.

## Before any stage

1. Read the brief, the existing project, and the outputs of earlier stages.
2. Settle the spec: fps, frame range, aspect ratios, safe areas, audience, and budget. Ask once for missing facts that materially change the result.
3. Check which renderers, fonts, and codecs are installed, with versions, and choose from those.
4. When a needed input is missing or not approved, stop with `[BLOCKED]` and name the stage that produces it. Never invent a stand-in.

## Rules

- **Approved inputs only.** Use supplied, original, or licensed assets, and record source and license in the `assets.json` manifest. A reference image is never an original asset.
- **Frames, not seconds.** Number frames globally from 000 with inclusive ranges, so a range holds `last - first + 1` frames. Derive time from frame index and fps, never the wall clock.
- **Deterministic.** The same frame, parameters, and recorded seed give the same output in any render order.
- **Editable and reversible.** Keep named layers, parameters, and source files. Never overwrite an approved source; save a new version.
- **Cheap before expensive.** Prove each step with stills or a low-cost preview. No full render before the look is approved.
- **Only what you saw.** Report a visual result only from a frame or playback you inspected, not from settings. Label unrendered media pending.

Each stage's JSON is the contract later stages read. Stage files live at the project root unless it says otherwise. Besides its own fields, record the fps, frame range, input versions, renderer version, exact render command, and approval state (`pending` until the user approves). When a stage needs an earlier contract changed, report it; never edit it silently.

## Pauses

Besides the contract's gates, stop with `[BLOCKED]` before:

- moving past direction without an approved look;
- changing approved copy, branding, brand font, timing, or creative direction;
- exceeding the render budget;
- uploading, publishing, or deleting source material.

## Checks

Give every check a stage lists one result: `PASS`, `FAIL`, or `UNCHECKED`. `PASS` needs evidence, such as a frame path or probe output. A check the tools cannot run is `UNCHECKED`; list it in the report as `[VERIFY]` with the reason. A successful encode is not visual approval.

## Example

References illustrate with FORM, a fictional 12-second film at 24 fps: 288 frames, where a copper ring assembles into a wordmark. Frames 000–071 establish the shape, 072–191 reveal the word, 192–287 resolve and hold. Take its method, never its values, copy, or look.

## Report

- **Stage** and its approval state.
- **Files**: contracts, sources, and media, with pending media marked.
- **Checks**: results, evidence, and exact commands.
- **Assets**: fonts and media used, and unclear licenses.
- **Open**: `[BLOCKED]`, `[VERIFY]`, and `[DEFERRED]` items, and the next stage.
