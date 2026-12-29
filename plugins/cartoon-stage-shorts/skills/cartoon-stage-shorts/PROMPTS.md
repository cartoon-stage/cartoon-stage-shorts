# The prompts

Copy, change what is in [brackets] and paste. One at a time, in this order.

## 0. Start

```text
Use the cartoon-stage-shorts skill. Copy its starter into [folder], set
it up and show me the empty stage. My story is: [who, where, what goes
wrong, how it ends].
```

## 1. Measure your Shorts

```text
In [folder] there are [number] shorts I like. Look at whole frames and
measure: how big the characters are, how bright and colorful it is, how
dark the shadows are, how often something changes and how the camera
moves. Put it in one table. Then turn my story into templates/SHEET.md,
one row per shot, with the word each thing happens on. Do not copy their
characters, sentences or scenes.
```

## 2. Build the world

```text
Build [the place] in world.ts, piece by piece, with small functions. No
two pieces the same. Show me four stills from the same camera: only
shapes, plain clay, painted, and lit. The light comes from [the lantern
hanging from the ceiling]. No characters yet.
```

## 3. Make the characters

```text
Design [two characters] in cast.ts. I want to tell them apart by their
shape alone. [First one: big mustache, sure of himself. Second one:
shorter, scarf, scared.] Show me both standing, their faces for [calm,
scared, proud], and one turning around.
```

## 3b. Animate the first shot

```text
Now the first shot. [First one] wants [this]. [Second one] wants [that].
One reacts first and the other a moment later. At frame 0 it is already
happening. Write the direction with templates/DIRECTION.md before you
animate it.
```

## 4. One builds, another reviews

```text
Start a second agent. Give it only the render, the sheet and the
reference frame, not your reasons. It must list what is wrong, with
frame numbers, and not touch the code. Fix its list, render again and
send it back until it only finds small things. Show me the first version
and the last one side by side.
```

## 5. Every mistake becomes a check

```text
My note: "[the hand goes through the cage]". Write it in NOTES.md with
my words and a number. Fix it. Then add a check that would have caught
it, show me that it fails on the old version and passes on the new one,
and run it on every shot from now on.
```

## 6. Sound and final video

```text
List every sound this short needs and the frame it belongs to. Use only
files from [folder] and write down where each one comes from. The voice
stays on top. Then render it at full size, fill in reference/GATE.md and
tell me honestly what still looks weak.
```

<details>
<summary><b>Help: what to look for after each prompt</b></summary>

- **0. Start:** You see an empty room with one lamp.
- **1. Measure your Shorts:** Can you read the table and see your short in your head?
- **2. Build the world:** Cover the lamp with your finger. Is it still a place, or just a box?
- **3. Make the characters:** Squint. Do you still know who is who?
- **3b. Animate the first shot:** Watch it with no sound. Do you understand what is going on?
- **4. One builds, another reviews:** Compare the same second in both.
- **5. Every mistake becomes a check:** Stop on five frames at random. Look only at the hands and the feet.
- **6. Sound and final video:** Watch it once with no sound, and once small, like on a phone.

**Outdoors, in daylight?** Look at the shadows: they should all fall the same way.

If you have no saved Shorts, swap the first three sentences of prompt 1 for this one:

```text
I have no reference shorts: use the numbers in
reference/STYLE_NUMBERS.md.
```

If the light looks flat, paste this:

```text
The light looks flat. Before you change anything, put our frame next to
the reference and tell me what they do that we don't, with numbers. Then
do that.
```

Put the new frame next to the reference. Is it closer than before?

</details>
