# The prompts

These are the ones from the video, in the same order. Copy one, change what is in [brackets] to yours, and paste it. Look at the result before you go to the next one.

## 0. Start

Sets everything up and shows you the empty stage. Tell it your story here.

```text
Use the cartoon-stage-shorts skill. Copy its starter into [an empty
folder], set it up and show me the empty stage. My story is: [two miners
and a canary: the bird faints, one laughs, the other wants to run; they
revive it with a cage that has its own oxygen tank].
```

## 1. Measure your Shorts

Measures the Shorts you like and turns your story into a table, shot by shot.

```text
In [my references folder] there are [3] shorts I like. Look at whole
frames and measure: how big the characters are, how bright and colorful
it is, how dark the shadows are, how often something changes and how the
camera moves. Put it in one table. Then turn my story into
templates/SHEET.md, one row per shot, with the word each thing happens
on. Do not copy their characters, sentences or scenes.
```

## 1b. Make the voice

Copy this and paste it. Claude makes the voice and finds the second of every word. You only sign in to your ElevenLabs account and say yes to the price, which is paid with your credits. **No voice in your Short? Skip it.** (This one is not in the video.)

```text
Make the voice of my Short with ElevenLabs. The text is the
one in my story: take it from the table we made and show it to me first.

1. If there is already an audio file with that text in this folder, use
   it and go to step 4.
2. If ElevenLabs is not connected, connect it yourself with its official
   MCP server, https://api.elevenlabs.io/v1/mcp, and tell me step by
   step what to click to sign in to my account. If the session has to
   restart, tell me. Never ask me for keys or passwords.
3. Choose a voice that fits the text. Tell me which one it is, how many
   credits it costs and whether my plan lets me use it on YouTube, and
   wait for my yes. Make one single take, download it and save it in
   this folder as voice.mp3. If you can't download it, tell me which
   button to click.
4. Claude Code can't listen to audio by itself, so install a free
   speech-to-text tool that runs on this computer. Transcribe the audio,
   use my text to fix any word it hears wrong, and save the start and
   end of every word in src/words.ts.
5. Show me the list of words with their seconds, and stop. From now on,
   every shot and every caption must match it.
```

## 2. Build the world

Builds your place, with no characters yet.

```text
Build [a mine tunnel] in world.ts, piece by piece, with small functions.
No two pieces the same. Show me four stills from the same camera: only
shapes, plain clay, painted, and lit. The light comes from [the lantern
hanging from the ceiling]. No characters yet.
```

## 2b. Fix the light

Only if the light looks flat.

```text
The light looks flat. Before you change anything, put our frame next to
the reference and tell me what they do that we don't, with numbers. Then
do that.
```

## 3. Make the characters

Makes your characters, so you can tell them apart by their shape.

```text
Design [two miners] in cast.ts. I want to tell them apart by their shape
alone. [First one: big mustache, sure of himself. Second one: shorter,
scarf, scared.] Show me both standing, their faces for [calm, scared,
proud], and one turning around.
```

## 3b. Animate the first shot

Makes the two of them act in the first shot. (The video does not show this one in full.)

```text
Now the first shot. [First one] wants [this]. [Second one] wants [that].
One reacts first and the other a moment later. At frame 0 it is already
happening. Write the direction with templates/DIRECTION.md before you
animate it.
```

## 4. One builds, another reviews

One agent builds, and another one, who does not know your reasons, finds the mistakes.

```text
Start a second agent. Give it only the render, the sheet and the
reference frame, not your reasons. It must list what is wrong, with
frame numbers, and not touch the code. Fix its list, render again and
send it back until it only finds small things. Show me the first version
and the last one side by side.
```

## 5. Every mistake becomes a check

Turns every mistake into a test, so it does not come back.

```text
My note: "[the hand goes through the cage]". Write it in NOTES.md with
my words and a number. Fix it. Then add a check that would have caught
it, show me that it fails on the old version and passes on the new one,
and run it on every shot from now on.
```

## 6. Sound and final video

Adds the sounds and makes the finished video. (The video does not show this one in full.)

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

</details>
