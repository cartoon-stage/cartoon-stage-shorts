# The prompts, in order

Copy, change what is in [brackets], paste. Finish one before you go to the next.

## 0. Start
> Use the cartoon-stage-shorts skill. Copy its starter into [folder], set it up and show me the empty stage. My story is: [who, where, what goes wrong, how it ends].

**Look:** you see an empty room with one lamp.

## 1. Measure
> In [folder] there are [number] shorts I like. Look at whole frames and measure: how big the characters are, how bright and colorful it is, how dark the shadows are, how often something changes and how the camera moves. Put it in one table. Then turn my story into templates/SHEET.md, one row per shot, with the word each thing happens on. Do not copy their characters, sentences or scenes.

**Look:** can you read the table and see your short in your head?

**No saved shorts?** Swap the first three sentences for this one: “I have no reference shorts: use the numbers in reference/STYLE_NUMBERS.md.”

## 2. The world
> Build [the place] in world.ts, piece by piece, with small functions. No two pieces the same. Show me four stills from the same camera: only shapes, plain clay, painted, and lit. The light comes from [the lantern hanging from the ceiling]. No characters yet.

**Look:** cover the lamp with your finger. Is it still a place, or just a box?

**Outdoors, in daylight?** Look at the shadows: they should all fall the same way.

> The light looks flat. Before you change anything, put our frame next to the reference and tell me what they do that we don't, with numbers. Then do that.

**Look:** put the new frame next to the reference. Is it closer than before?

## 3. The characters
> Design [two characters] in cast.ts. I want to tell them apart by their shape alone. [First one: big mustache, sure of himself. Second one: shorter, scarf, scared.] Show me both standing, their faces for [calm, scared, proud], and one turning around.

**Look:** squint. Do you still know who is who?

> Now the first shot. [First one] wants [this]. [Second one] wants [that]. One reacts first and the other a moment later. At frame 0 it is already happening. Write the direction with templates/DIRECTION.md before you animate it.

**Look:** watch it with no sound. Do you understand what is going on?

## 4. One builds, another reviews
> Start a second agent. Give it only the render, the sheet and the reference frame, not your reasons. It must list what is wrong, with frame numbers, and not touch the code. Fix its list, render again and send it back until it only finds small things. Show me the first version and the last one side by side.

**Look:** compare the same second in both.

## 5. Notes that become checks
> My note: "[the hand goes through the cage]". Write it in NOTES.md with my words and a number. Fix it. Then add a check that would have caught it, show me that it fails on the old version and passes on the new one, and run it on every shot from now on.

**Look:** stop on five frames at random. Look only at the hands and the feet.

## 6. Sound and render
> List every sound this short needs and the frame it belongs to. Use only files from [folder] and write down where each one comes from. The voice stays on top. Then render it at full size, fill in reference/GATE.md and tell me honestly what still looks weak.

**Look:** watch it once with no sound, and once small, like on a phone.
