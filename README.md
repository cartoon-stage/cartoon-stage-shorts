# Cartoon Stage Shorts

A free skill to make cartoon Shorts with Claude Code.

**[Already installed? Here are the prompts from the video, to copy](plugins/cartoon-stage-shorts/skills/cartoon-stage-shorts/PROMPTS.md)**

## Install

You need a Mac or Windows computer, the Claude app with a paid plan that includes Claude Code, and [Git](https://git-scm.com/downloads), which is free.

1. In the Claude app, open **Code** and click **+** → **Plugins** → **Manage plugins**. If you don't see it, click **+** → **Add plugins**.
2. At the top right, click **Add** → **Add marketplace** → **Add from a repository**. Paste this and click **Sync**:

   ```
   https://github.com/cartoon-stage/cartoon-stage-shorts
   ```

3. On **cartoon-stage-shorts**, click **Install**.
4. Start a new session in an empty folder and paste this, with your story at the end:

   ```
   Use the cartoon-stage-shorts skill. Copy its starter into this folder, set it up and show me the empty stage. My story is: [who, where, what goes wrong, how it ends].
   ```

5. See an empty room with one lamp? It works. Move on to **[the other prompts](plugins/cartoon-stage-shorts/skills/cartoon-stage-shorts/PROMPTS.md)**.

If a free program is missing (Node.js, Python or FFmpeg), Claude tells you and asks before installing it.

<details>
<summary><b>Stuck? Open this</b></summary>

**I don't know if I have Git.**

- **Mac:** open Terminal, type `git --version` and press Return. If it's missing, your Mac offers to install it.
- **Windows:** get it from [git-scm.com](https://git-scm.com/downloads/win) and keep the options it suggests.
- Then quit and reopen the Claude app.

**I don't see those buttons.** They change a little from one version to the next. Instead of Manage plugins you may see **Browse plugins**. The last button may say **Add** instead of Install.

**It asks me something.** Where to install it: **Install for me**. It will also remind you to add only marketplaces you trust.

**I can't find how to open the folder.** In the new session, under the box where you type, pick the first option in the **Local** group, then **Open folder…** and an empty folder.

**I use the terminal.** Type these two lines inside Claude Code instead of steps 1, 2 and 3:

```
/plugin marketplace add https://github.com/cartoon-stage/cartoon-stage-shorts
/plugin install cartoon-stage-shorts@cartoon-stage
```

**What was tested on Windows?** The setup, the stage, the characters, a short clip and the checks.

</details>

<details>
<summary><b>What you get</b></summary>

A free Claude Code skill for making cartoon Shorts with nothing but code: flat-looking characters in a lit 3D world. No drawing software. No video generator.

- **Every prompt from the video** in one file, ready to copy and paste.
- **An empty stage** that already works: a room with one lamp. The code that draws the ink outline and paints wood, stone and metal is ready too.
- **A base puppet, already built:** jointed, gray, no clothes, and a plain face. Later, you swap it for your own.
- **The rules** on one page, and a list of 19 questions every shot has to answer.
- **Six ready-made tests**: collisions, camera, movement, frozen characters, ground color, and a side-by-side with your reference.
- **Three blank sheets**: the table for your Short, the gestures, and your notes.

</details>

<details>
<summary><b>Do you have Shorts you like, or none?</b></summary>

- **You have Shorts you like:** save them in a folder. Step 1 measures them. Make sure they have the look you're after, and that they're not just your own old Shorts.
- **You don't have any:** in prompt 1, swap the first three sentences for this one: "I have no reference shorts: use the numbers in reference/STYLE_NUMBERS.md."

</details>

<details>
<summary><b>The workflow</b></summary>

| Step | What you do | What you see at the end |
|---|---|---|
| 1 | Measure, and make one table | Your whole Short in one table |
| 2 | Build the world | Four stills: shapes, clay, paint and light |
| 3 | Make the characters | Two characters you can tell apart by their shape |
| 4 | One builds, another reviews | The first version next to the last one |
| 5 | Every note becomes a test | The test fails on the old version and passes on the new one |

Then come the sound and the full render. Don't paste the next prompt until you're happy with the picture.

</details>

<details>
<summary><b>Read this before you start</b></summary>

- It's not a magic button. Every shot takes several rounds, and you look at each one.
- It has no voice, music, sound effects or finished characters.
- The base puppet isn't a flat cutout like the miners in the video: it has a little volume, and its outline always faces the camera.
- Everything renders on your own computer. Not on a phone.
- Claude Code is paid. The skill is free. The parts it downloads are free for individuals and small companies.
- It doesn't promise views or money.
- Learn how the Shorts you measure are made. Don't copy their characters, lines or scenes.
- Some names inside the code are in Spanish. You never have to touch them: just ask Claude.

</details>

MIT license, built on another author's open-source project: [LICENSE](LICENSE), [NOTICE.md](NOTICE.md) and [CREDITS.md](CREDITS.md).
