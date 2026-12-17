# Street Coder

[**Play Street Coder**](https://puzzleduck.github.io/Street-Coder/) · [See all 18 signature moves](qa/props/final.jpg)

Six programmers enter an arcade tournament. Deal punch cards as Ada Lovelace, catch exceptions as Guido van Rossum, or force-push your opponent across the arena as Linus Torvalds. Between fights, fix servers and squash bugs.

The complete HTML5 game lives in [dist/](dist/), including the unbundled JavaScript source, artwork and synthesised audio. No build step, package installation or third-party runtime dependencies.

## Run locally

From the project directory:

    python3 -m http.server 8876 --bind 127.0.0.1 --directory dist

Open [localhost:8876](http://127.0.0.1:8876/). To play on your LAN, replace the bind address with `0.0.0.0` and open the host’s LAN address on port 8876. Serve only `dist/`.

## Play

Press **M** or tap **Enable Sound** to hear the opening without skipping it. Enter, click or touch elsewhere to skip. Arrows and Enter or touch choose a fighter. Beat five opponents in first-to-two-round matches. Score extra points in the bug and server stages, in between matches. On a lost match, retry at the previous checkpoint. The high score is stored locally in that browser.

Each fighter has three ready stances in motion. At each idle loop the game randomly chooses one of the other two. When a round ends by knockout or timeout, the winner rolls one of three celebrations with equal odds. The winning gesture and the fallen fighter's breathing continue until the cut.

In **Artwork → Anchor Map**, choose **Idle** and select **I / II / III** to compare the cycles. **K.O.** and **Win I / II / III** play the entire movement (**FULL**) or just its repeating finish (**LOOP**). Tap a choice or press **K** to cycle, **L** for slow motion.

* Arrows or WASD: move, jump, guard. Double tap left/right to dash. Time a fresh guard just before contact to send a packet back.
* J: cast. K: language-specific skill. L: ultimate at MAX. Enter a higher move just after a release to cancel recovery into a chain. Watch the thin heat line under the meter; guard or reposition to cool down. Four repeated hits can trigger a short defensive firewall. Change range or timing if a rival reads your moves. Steer in the air to avoid a predicted landing.
* Escape or P: pause / back. M: toggle audio. New games have an on-field coach. Nobody takes damage during the drills. Block the low signal, then clear one when the jump cue lights. Enter dismisses it after the round starts.
* Practice: choose a fighter, then **Enter / Lessons** to learn their moves or **K / Free Spar** for an open-ended bout. In Free Spar, Enter cycles the CPU through idle, guard and sparring.
* Artwork: press **J / Move Theatre** to see the fighter perform against a reactive training robot. Left/right changes the fighter in the still gallery; up/down cycles the signature pose, empty hand, original portrait and anchor map. On the map, select an arrow or route label to play a transition. Click 1× for half speed. Try IN/OUT, J/K/L and the two chain timings. Escape backs out.
* Bugs: J/K/L or tap a lane. Spare the rubber ducks. Timed hits in gold earn extra points. Servers: connect IN to OUT; tap joints or select one with the arrows, then rotate with J or reverse with K. Link another rack within six seconds for a streak.
* The cabinet recognizes a few commands. Try typing `duck` at the menu. Some older codes work too.

Click or tap the FPS readout next to the speaker to switch between live FPS and the last 30 seconds’ high (▲) and low (▼). Both use half-second samples of the browser frame rate, independent of playback speed.

### Lessons and Move Theatre

Open **I / Move List** to jump to any command. In the list, use arrows and Enter, or tap a move. **V** switches between a demonstration and trying that same move. **Q / E** steps through moves, **R** restarts, **F** toggles normal and half speed, **P** pauses and Escape goes back. You can also tap the category strip or the controls around the arena.

* **Lessons:** follow the live cue. Enter shows a demo if you’re stuck, or advances after success. Checks are saved locally for each fighter. The drills use real meter, heat, hit detection, links and defensive timing but never award campaign points.
* **Move Theatre:** left/right changes the scene, up/down switches fighter, **C / Play All** runs through the selected fighter’s set instead of looping one scene. The final category demonstrates reactions including interruptions, guard breaks, firewall, KO and victory. These are watch-only; V returns to lessons.
* **Preview a win:** in Artwork, press **J** for Move Theatre, then **I** for Move List. Choose **Victory I**, **II** or **III** at the end of **Reactions** to replay that specific finish. In the anchor map, select **Win I**, **II** or **III** to see just the transition from neutral.

### How Ritchie's teleport works

**K** is Free( ). Within 444 arena units it teleports you behind the opponent, no setup needed. At a longer distance, land **J** (Pointer), wait for the **\*** beside their torso, then press **K**. A clean teleport hit spends the mark. Distance and marks are checked when Free fires. A fast J → K at the opening distance fires before Pointer lands, so you get a short-range packet instead. Try the three Free( ) entries under **Practice → Dennis Ritchie → Lessons → Signature** to see the difference.

## Development

The [animation guide](CHARACTER-ANIMATION-v2.md) explains the green-screen workflow and how the animation clips join. The six original portraits, finished artwork and animation atlases are included. The game loads the active pair’s atlases at the versus screen.

Optional checks use Node.js without any additional packages:

    node qa/rules.cjs
    node qa/joins.cjs --all-victories --all-loops
    node qa/movelab/facing.cjs
    node qa/movelab/cadence.cjs --all-victories

GitHub Pages serves the root of the `gh-pages` branch. After committing changes on `main`, publish only the game with `git subtree push --prefix dist origin gh-pages`.

## Licence

[MIT](LICENSE) · Copyright © 2026 PuZZleDucK
