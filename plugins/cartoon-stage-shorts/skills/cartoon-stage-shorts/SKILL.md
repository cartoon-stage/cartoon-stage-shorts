---
name: cartoon-stage-shorts
description: Make vertical cartoon shorts with code (1080x1920, 30 fps), flat-looking characters with a thick ink outline inside a lit, painted 3D world, using Remotion and three.js. Starts from an empty stage and follows five steps - measure a reference, build the world, build the characters, one agent builds and another reviews, and turn every note into a check. Use when the user wants an animated cartoon short, a history or story short with flat characters in 3D, or wants to measure, build, light, act, check or fix one.
---

# Cartoon stage shorts

Every frame is code: the place, the characters, the acting and the camera. You write it, render it, look at it and fix it.
Talk to the user in their language. The comments and many names inside `starter/src/puppet` and `starter/src/kit` are in Spanish.
If a prompt still has `[brackets]`, ask the user what goes there. `[folder]` in prompt 0 is the folder that is open now, unless they say another.

**The rule behind everything:** a mistake is fixed twice, once in the picture and once in a written rule or a check, so it cannot come back.
A check that passes is not an approval. Always look at the picture.

## Files
| Path | Use |
|---|---|
| `PROMPTS.md` | All the prompts, in order |
| `RULES.md` | The rules on one page: what to do and what proves it |
| `setup/check.mjs` | Is this Mac or Windows computer ready? It only looks, it installs nothing |
| `starter/` | The Remotion project: an empty stage that renders |
| `starter/src/world.ts` | The place. Starts as floor, walls, one lamp and one key light |
| `starter/src/cast.ts` | The characters. Starts with two bare mannequins |
| `starter/src/direction.ts` | Camera and acting, frame by frame |
| `starter/src/words.ts` | When each word is spoken. Change this one file and the short moves with the voice |
| `starter/src/puppet/` | The jointed puppet, its paint and its hats |
| `starter/src/kit/` | `ink` outline, `painted` wood, stone and metal, `particles`, `camera` moves, `light` for outdoor places, `rope`, `looks` for the four images of the world |
| `starter/checks/collisions.ts` | Finds things that go through things |
| `starter/checks/camera.ts` | Finds jerks, shakes, long stops and moves with more than one speed-up |
| `starter/checks/acting.ts` | Finds statues (still for more than 12 frames) and characters that disappear because of a broken number |
| `checks/*.py` | Movement, statues, ground color and side-by-side sheets |
| `reference/STYLE_NUMBERS.md` | Numbers to aim at when the user has no reference |
| `reference/GATE.md` | What a shot must prove before the user sees it |
| `templates/` | The sheet for the short, the notes, and the direction for one gesture |

## Set up (once per short)
Copy `starter/` into the user's own folder. The sheets go there too: copy each one from `templates/`, and `reference/GATE.md`, the first time you need it. Never write inside the plugin folder: updates overwrite it.
1. Look first. In the user's folder: `node "<skill>/setup/check.mjs"`. No `node`? Then Node.js is what is missing.
2. Say what is missing in plain words, one line each, and ask before you install it. Node.js 18 or newer is needed to start.
   After installing any of them, ask the user to quit and reopen the Claude app, or it will still look missing.
   Measuring reference shorts (step 1) and the movement checks (step 5) also need Python 3 and FFmpeg. With no reference shorts, they can wait until step 5.
   Put the Python packages in the project's own folder:
   Mac `python3 -m venv .venv`, then `.venv/bin/python -m pip install numpy opencv-python`;
   Windows `py -3 -m venv .venv`, then `.venv/Scripts/python -m pip install numpy opencv-python`. Use that Python for `checks/*.py`.
3. Prepare the stage and show `out/frame.png`:
```
npm ci
npm run collisions   # PASS  collisions
npm run camera       # PASS  camera
npm run frame        # out/frame.png, the empty stage (another moment: npm run frame -- --frame=20)
npm run lineup       # out/lineup.png, the two mannequins (only to test the puppet)
npm run looks        # out/looks, the four images of step 2: shapes, clay, paint, light
npm run strip        # out/strip, one still per frame at half size: for the reviewer of step 4
```
The first render downloads a small browser. If a render stops with `Waiting for root component to load`, unlock the screen and try again, or use the installed Chrome:
`npm run frame -- --browser-executable="<path to Google Chrome>"`.
Mac: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. Windows: `C:\Program Files\Google\Chrome\Application\chrome.exe`.

## The five steps

### 1. Measure, and write one table
- The user gives you reference shorts already saved on their computer. Do not download videos.
- **Before you measure, check what you are measuring.** Look at one frame of each file, say in one line what style it is, and ask if that is the look they want.
  Their own old shorts are not a reference unless they say so. Write the answer in `SHEET.md`.
- No reference? Use `reference/STYLE_NUMBERS.md` and say so.
- No script yet? Write it first: what the voice says, about 30 seconds. Show it before the table.
- Take whole frames, not crops. Measure size of the figures, brightness, color, shadows, how often something changes and how the camera moves.
  `python "<skill>/checks/still_frame.py" ref <folder>` measures how much the picture changes and keeps those numbers for the movement check of step 5. `side_by_side.py --ours <stills> --out sheet.jpg` prints light and color.
- Fill `templates/SHEET.md`: one row per shot, with what we see, the word it lands on, the camera and who reacts.
- No fact goes into the table without its source. Made-up lines are fine when anybody can see they are a joke.
- Tie each gesture to a word: `cue("alarm")` from `src/words.ts` gives its frame. Never write the second by hand.
- Take the way they work, never their characters, sentences, scenes or frames. Reference frames stay on the user's computer.

### 2. The world
- Build it in `world.ts` with small functions: a beam, a rail, a rock, a lamp. No two copies look identical.
- Go in this order and show a still after each: shapes, one plain clay color, paint, light (`npm run looks` makes the four). Do not hide weak shapes with light.
- `kit/painted.ts` paints wood, stone and metal. `kit/ink.ts` adds the outline: call `entintar(group)` after building it.
- One light is in charge. Lamps are real lights with a warm pool and a shadow. Shadows lean violet, not gray.
- The lamps do not reach the characters by themselves. `actor.draw()` takes the direction to the light and its color: aim from the head (`actor.solve()` first, then `actor.world("cabeza")`) to a point 2 to 3 m in front of the lamp, toward the camera, and pass `{ color: "#fff0d2", ambiente: "#8f7fc4" }` (lit side, shadow side).
  Any closer to the lamp, the shadow covers the face. In a bright room, `toKey` and no color is enough.
- Every foot has a shadow under it. Outdoors, take the lamp and the key light out of `world.ts` and use `kit/light.ts`: the sun, the sky and a contact shadow.
  `const PAL = paleta("#f3f6fa", "#56657a", "#c62828"), L = montarLuz(root, null, PAL); cielo(root, PAL, L.solDir).userData.soloLuz = true; L.seguir(new THREE.Vector3(0, 1, -1), 7);` and return `key: L.sol, toKey: L.solDir`.
  A rug must end less than 2 mm above the floor, or it hides the shadow and cuts the feet.
- Two places in one short? Build both in `world.ts`, 100 m apart so the checks never mix them. On the cut, move the camera and the characters (`actor.group.position`) to the other one.
  Light reaches every place: in `direct()`, leave `visible` only the place, the lights and the sky of the current shot, set `root.fog` to its haze and aim the characters at its light. `L.seguir()` takes the middle of its own place.
  The four images of the second place: write `{ "at": 440 }` (a frame of that place) in `looks.json` and run `npm run looks -- --props=looks.json`. It writes over `out/looks`.
- No wall ends inside the camera path. Mark solid pieces with `userData.solid = "name"`.
  A thing that is held or moves, like a cage, takes two marks with the same name: `userData.moving` and `userData.solid`. With only the first one, a hand can go through it and the check passes. The hand that holds it goes in `SHOT.allow`.
  The check sees boxes, so a thing that rests on another one goes there too, both ways: `"cake > tray"` and `"tray > cake"`.
  To hide one part of a thing, take it out (`group.remove(part)`): with `visible = false` it still collides.
- Check the important object of the story against real photos.

### 3. The characters
- Design them so a stranger could describe them after one second: a hat, a mustache, a scarf, a different height.
- The head is always a circle and its outline never turns. The face slides across it, the hat and the hair turn, and from behind there is no face.
  The head turns with the body (`giro`) unless you give it its own turn (`cabeza.giro`). The outline of the body stays put too: the clothes slide around it.
- `cast.ts`: style (`Estilo3`) says how they look, pose (`Pose3`) where hips, feet and hands are, in heads (1 head = 0.5 m). Hands and feet are solved for you. An arm reaches 1.1 heads from the shoulder: just over the top of the head.
- Useful pieces: `ropa` (clothes in layers), `gorro` (hat) or `null`, `pelo` (hair), `marca` (mustache or scar), `cara` (eyes, mouth, brows).
  New hats go in `puppet/hats.ts`: copy the closest one.
  The head is drawn 0.42 heads closer to the camera than `actor.world("cabeza")`. Bring anything you put on it just as close.
- Faces change in one frame and hold. No gesture without a reason in the scene.
- Fast gestures: 4-6 frames to wind up, 1-2 to act, 6-10 to settle. The others react 6-9 frames later.
- Nobody is still for more than 12 frames: breathing, a blink, a shift of weight.
- If a movement looks wrong, look for a wrong pose before you touch the timing.
- An animal that stands on two legs (a seagull, a penguin) can be the same puppet with parts added. Beak, snout or ears: a new hat in `puppet/hats.ts` that sticks out more than 0.57 heads, with the drawn mouth hidden (`bocaEsc: 0.001`).
  Wings, tail or big feet: a class that extends `Actor` and adds them to `this.drawn` after `super.draw()` (they use the joints in `this.joints`).
- Any other animal, or a thing that acts: build it in its own file with the paint, the ink and the face of the puppet
  (`matPintura`, `matTinta` and `texCara` in `puppet/paint.ts`; `ik2` in `puppet/skeleton.ts` bends a leg), with a round head and an outline as thick as theirs.
  Put it in `props`, give it `userData.moving = "name"`, and draw it in `direct()` also when `draw` is false: if not, the checks cannot see it.

### 4. One builds, another reviews
- When you can start another agent, give it only the render, the sheet and the reference frame. Never your explanations.
  An agent cannot watch a video: give it the stills of `npm run strip`, or a sheet of them (`side_by_side.py --ours out/strip --every 6 --labels --out sheet.jpg`).
- It answers with a numbered list: frame, what is wrong, how it would notice it is fixed. It does not touch the code.
- Fix the list, render again and send it back. Without a second agent, review from the picture alone before you reread the code.
- Before the user sees a shot, answer the 19 questions of `reference/GATE.md` with proof, in the copy you keep in their folder.

### 5. Every note becomes a check
- Write each note from the user in `NOTES.md`, numbered and in their own words, with the rule it becomes.
- If it can be measured, write a check that fails before the fix and passes after it.
- Run all of them before showing a shot:
```
npm run collisions                                    -> PASS  collisions  0 hits
npm run camera                                        -> PASS  camera
npm run acting                                        -> PASS  acting (nobody is a statue)
python "<skill>/checks/still_frame.py" out/clip.mp4   -> FAILS 0 (add --opening for the finished short)
```
- `npm run checks` runs the first three. They need no render. A thing that is meant to lie still, like a loaf on a table, goes in `HOLDS` (`checks/acting.ts`) with its frames.
  `held_pose.py` does the same with stills of other projects, if the camera does not travel.
- Write every cut in `SHOT.cuts` (`direction.ts`): the first frame of each new view. `npm run camera` fails if the picture jumps anywhere else.
- Never cheat a check. If `still_frame.py` fails, add acting: bigger poses, a reaction, something that moves in the place. Never a faster camera or a shake.
  The camera glides slowly through the whole shot: 1.5 to 2 px per frame is enough (`npm run camera -- --all` prints it).
  The empty stage fails `still_frame.py`, and that is right: nobody acts in it yet.
- No check sees that somebody is missing from the picture. Make the sheet of step 4 with `--every 10`: everybody in each row of `SHEET.md` has to be there.

## Sound, subtitles and render
- Tie each sound to the frame of what makes it. Nothing sounds that is not in the picture. The voice is always clear on top.
  Files go in `public/`, and each one is a line in `Shot.tsx`, after `</ThreeCanvas>`: `<Sequence from={96}><Html5Audio src={staticFile("clink.wav")} volume={0.15} /></Sequence>` (the three names come from `remotion`).
- The subtitles come from `src/words.ts`: white, low, up to 3 words at a time. If they cover a face or a hand, move them with `subtitleTop` in `Shot.tsx`. If the user wants none, delete the line `<Subtitles />`.
- Use only sounds, music and voices the user is allowed to use. Keep a list with their source and license.
- `npm run preview` renders at half size while you work (`out/preview.mp4`). `npm run clip` renders at full size (`out/clip.mp4`).
  Watch it once with no sound and once small, like on a phone.
- Finish with what still looks weak. Say it before the user finds it.

## Limits
- It is not a button. A shot takes several rounds, and the user's eye decides.
- Never promise views or income.
- No random numbers that change between frames: use `hash()` from `anim.ts`.
- Do not start paid services, create accounts or publish anything unless the user asks.
