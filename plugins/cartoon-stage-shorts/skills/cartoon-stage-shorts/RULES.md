# The rules

They stop Claude from approving its own work. A check that passes is not enough: always look at the picture.

| Step | Rule | How it is checked |
|---|---|---|
| 1 | Before you measure, look at what you are measuring: it has to be the look you want | One line in `templates/SHEET.md` |
| 1 | The whole Short in one table before you build | `templates/SHEET.md` |
| 1 | A fact with no source stays out of the table | The source, next to the fact |
| 1 | Every gesture within 2 frames of its word | `cue()` in `starter/src/words.ts` |
| 2 | First the place, empty: 4 stills from the same camera | Shapes, clay, paint and light |
| 2 | One light is in charge | Cover it with your finger: is it still a place? |
| 2 | A shadow under every foot | Crop of the feet |
| 3 | You can tell them apart by their shape alone | Both filled in black |
| 3 | Every gesture in 3 beats: wind up, act, settle | `templates/DIRECTION.md` |
| 3 | Nobody still for more than 12 frames | `npm run acting` |
| 3 | The other one reacts 6 to 9 frames later | Strip of stills |
| 4 | The builder doesn't judge: another agent reviews, without hearing the reasons | Its list, with frame numbers |
| 4 | 19 questions, each one with proof | `reference/GATE.md` |
| 5 | Every note goes down in your own words, with a number | `templates/NOTES.md` |
| 5 | If it can be measured, it becomes a check: it fails on the old version and passes on the new one | Both outputs |
| 5 | Nothing goes through anything | `npm run collisions` |
| 5 | The camera: one speed-up per move, never stopped for more than 13 frames | `npm run camera` |

**Cheats that don't count:** moving the camera to hide that nobody is acting, loosening a check so it passes, or hiding an object that collides.
