# Where this comes from

Part of this repository is based on an MIT-licensed project by somebody else. Thank you.

| | |
|---|---|
| Original project | https://github.com/WinkLore/ricksclips-style-shorts |
| Author | WinkLore |
| Version | v1.4.0, commit `e11383974b805f225218572bb690062500d392f4` |
| Downloaded | December 27, 2026 |
| License | MIT, Copyright (c) 2026 WinkLore. The full text is in [LICENSE](LICENSE) and has to stay there |

This is a separate project. The original author has not reviewed it and does not endorse it.
It has no connection with any channel whose videos you choose to measure.

## What was kept, and what changed

All paths are inside `plugins/cartoon-stage-shorts/skills/cartoon-stage-shorts/`.

| Here | Original file | Changes |
|---|---|---|
| `starter/src/puppet/skeleton.ts`, `build.ts`, `paint.ts`, `motion.ts`, `hats.ts` | `starter/src/opening/kit/muneco3/` `esqueleto`, `construir`, `pintura`, `movimiento`, `gorros` | renamed; the sword, the hook, the three-cornered hat, the eye patch, the ready-made costumes and the special eyes that went with them were removed; working notes removed from the comments; the light on a turned puppet was corrected |
| `starter/src/kit/ink.ts`, `painted.ts`, `particles.ts` | `starter/src/opening/kit/` `tinta`, `madera_pintada`, `particulas` | renamed; comments trimmed |
| `starter/src/kit/camera.ts`, `rope.ts`, `light.ts` | `starter/src/opening/kit/` `camara`, `cuerda`, `luz` | renamed; working notes removed; `light.ts` keeps the sun, the painted sky, the haze and the contact shadow, without the photo skies; the color of the sky, the contact shadow and the default light were corrected |
| `starter/src/anim.ts` | same name | the file loader was removed |
| `starter/checks/dom.ts` | same name | shortened |
| `starter/package.json`, `package-lock.json` | same names | tools that are no longer used were removed; the versions that stay are the same |
| `checks/still_frame.py`, `side_by_side.py`, `ground_colour.py`, `held_pose.py` | same names | they now say what to install when a package is missing, and stop when there is nothing to measure; `still_frame.py` asks less of a single shot than of a finished short; `held_pose.py` says when it cannot tell; `side_by_side.py` can also compare with the numbers of the style |
| `reference/STYLE_NUMBERS.md` | same name | shortened and reordered; the rule for the first 3 seconds changed. The measurements are the original author's, not ours |

Written new for this repository: `SKILL.md`, the prompts, the rules, the README, `reference/GATE.md`, the templates, `setup/check.mjs`, and in the starter
`world.ts` (the empty stage), `actor.ts`, `cast.ts`, `direction.ts`, `words.ts`, `Shot.tsx`, `Root.tsx`, `remotion.config.ts`, `kit/looks.ts`, `checks/collisions.ts`, `checks/camera.ts` and `checks/acting.ts`.
The method follows ideas of the original (measure first, write notes, turn mistakes into checks).

Left out, and why:
- the example shorts with their characters, ships, deck, sky, sea, sails, cloth and textures: they belong to other stories;
- the Blender route, the forge, its downloaded models and `pass_through.py`, which only works on Blender scenes: this skill uses code and nothing else;
- `smooth_camera.py`: it measures a finished video and takes clean fast moves for jerks. `checks/camera.ts` reads the camera from the code;
- `compare.py`, `opening.ts`, `tutorial.ts` and `FINAL_LOOK.md`: they only check those examples.
