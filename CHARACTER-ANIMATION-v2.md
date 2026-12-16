# Character animation, second edition

This method builds a fighter whose moves can start, stop, interrupt and chain on a precise gameplay tick. It is not a method for generating a single long fight scene.

**The motion source is opaque green-screen footage. Transparency comes after motion.** A transparent still is useful for checking an anchor and for drawing the exact join in a game. It is not the frame you feed into the motion pass.

## The two paths through production

```
portrait → illustration with prop → matching clean body → pair approval
                                  ↓
                   design and approve directed routes
                                  ↓
                     one green still per pose
                        ↙                 ↘
         make transparent still      retain original green
                        ↘                 ↙
               approve each pair, then the live map
                       ↓                   ↓
            transparent joins       align green boards
                       │                   ↓
                       │           green motion takes
                       │                   ↓
                       │         inspect and key frames
                       └─────────┬─────────┘
                       pack, time, test in play
```

Work on one fighter at a time. Use a separate reviewer. Keep sources immutable and make a fresh attempt for every retry. The next step starts only after the preceding gate passes.

### 1. Establish identity

Start from the approved character portrait. Draw the full body in an expressive stance with the signature prop. After approval, use **that drawing** as the reference for a second version with the removable prop gone. Hold the hand in place and preserve clothing, permanent accessories, face, lighting, camera and boot positions. Generate these two illustrations with native transparency.

Inspect full resolution, then actual play size. Composite on light, dark and checkered backgrounds. A file with an alpha channel can still contain a smoky rectangle. Check the corners, hairline, fingers, cuffs, silhouette and both soles. Compare the two versions by flipping between them.

**Pass:** both drawings are obviously the same person in the same pose. Display them separately in the art viewer with the prop version first. Keep the original portrait available. Actually select all three before designing the motion. Do not assume the illustration is also the gameplay idle.

### 2. Design the joins before drawing them

Read the live combat rules. List every locomotion state, input, release beat, hold, hit reaction, cancel, interrupt and terminal outcome. Draw a directed arrow for each legal transition. A reverse trip needs its own arrow. A cancel goes straight to its destination; drawing a detour through ready inserts an unintended pause.

- **Anchor:** a specific drawing shared by all clips meeting at that join. A similar drawing is not interchangeable.
- **Socket:** a point on a drawing, such as the centre of the casting palm. It can change every frame. Keep sockets separate from the art.
- **Root:** the point that the simulation positions on the stage, usually between the boots on a common ground line. An airborne drawing has a virtual root.
- **Exposure:** how long a particular drawing remains on screen. A motion source's frame rate does not set gameplay timing.

For example, a cast can use the following small graph:

| From | Event | To | How to play |
| --- | --- | --- | --- |
| Ready | breathe | Ready | loop without repeating the seam |
| Ready | quick cast | Release | once, palm reaches the release beat at 110 ms |
| Release | recover | Ready | once, 260 ms unless interrupted |
| Release | cancel into skill | Release | direct new gesture, 210 ms to next release |
| Ready or Release | take damage | Recoil | one distinct incoming arrow from each source |
| Recoil | last health lost | Down | play once and hold; never reverse to ready |

Record when each arrow becomes legal, what can interrupt it, and its duration, release points and playback type. Add guard entry, loop, absorb and exit separately. Draw the jump apex with tucked legs, not one frame after takeoff. Include landing, air actions, both walking directions, dash, repeated damage, victory and defeat. Share a clip only when the body action really is the same. Record each reuse and its timing.

**Pass:** the reviewer can follow every live action and interruption on paper and can identify the exact drawing needed at each end.

### 3. Draw each pose twice, green first

Start with ready. Reference the clean body, not another pose. Ask for the side, facing, framing, balance, hands, foot contacts and a flat, opaque chroma-green field. Use positive, concrete directions. For example:

> Side view, facing left, full figure. Front knee bent, rear foot planted well behind. Both open hands held near the chest. Her whole silhouette fits inside generous solid green margins.

Keep the prompt short. Check that the pose reads as its action. For a prone pose, pad the clean body reference to a landscape canvas before the edit. Ask for the head and back resting on the same line, both boots visible in profile. A camera or aspect ratio that hides a limb is a staging error.

Keep this original green still. Make a **separate** transparent still from it, asking for the same framing and pose, removing only the background. Verify zero-alpha corners, both ends of the 0–255 alpha range and clear margins. Compare green and transparent silhouettes side by side on the three mattes. Faint invisible residue is different from visible haze. Check hands, accessory count, costume seams, eye line, heel height and contact points against the body reference.

**Pass:** the reviewer accepts ready before any other pose. Each further pair needs its own verdict. Track rejected variants, too. If a boot was missing in the green drawing, removing the green cannot fix it.

### 4. Check the entire pose set together

Build a wide, interactive diagram from the accepted transparent drawings, not a generated lineup. Put ready in the centre. Match body scale; match the length of the prone pose to standing height. Keep terminal poses at the edge and the prone pose beside its predecessor. Use letter badges, short action labels, separate incoming and outgoing lanes, small loops over heads, and curved long routes around other drawings. Avoid route lists, headers and names beneath poses.

Each arrow should select a preview alongside the graph without covering it. Start with idle. Include extra loops for actions with shared endpoints. Make timing variants selectable. Until footage exists, label the preview as endpoints only.

Check which foot is nearer the camera across each grounded pair. Two excellent stills can be a bad pair. In one cast test the lead leg changed depth between ready and release. The performer took an unwanted step on every attempt, even when asked to keep both boots planted. Changing the release drawing to match ready fixed both directions. Archive the old set, check the revised map again and regenerate affected takes. To retain any unaffected takes, verify that both of their original input boards are byte-for-byte unchanged.

**Pass:** the reviewer opens the viewer at actual size, selects and traces every arrow, verifies contact points and compares identities. Fix a wrong pose here, before spending time on footage.

### 5. Make the motion on opaque boards

1. Start from the **original green stills**. Match subject scale using stable facial or costume landmarks, not total silhouette height: a crouch is shorter without shrinking the person. Keep the entire source canvas, uniformly scaled, and add green padding. Place grounded feet on a common line. Preserve the intended height of airborne poses.
2. Prepare both ends at exactly the same width and height. Useful high-detail sizes are 864 × 1152 upright and 1152 × 864 horizontal. For a fall, make a wide version of the standing source as well as the destination. Extend the green field, never crop the silhouette. Verify that both boards are opaque. Recheck every edge after padding.
3. Generate one take per directed action. Supply the start and end boards, using the same board twice for a loop. Specify fixed camera, flat green field, same person, constant scale, then describe only the movement in order. For example: “She extends the lead palm straight forward; the other hand remains visible beside her chest.” The supplied destination already defines where she finishes.
4. Save every native frame losslessly and in order. A short source can suffice; a 22-frame source need not occupy 22 display ticks. Keep an overview of first/middle/last and a numbered sheet of **all** frames. Inspect hands, face and foot contacts enlarged around fast changes.

**Whole-take rule:** wrong action, invented props, broken anatomy, missing limbs, camera drift or an actual crop reject the take. Regenerate from the approved pair. Do not paint over frames, mix takes, or select around an anatomical defect. A sound take can later be sampled for timing.

When the same transition fails repeatedly, check the endpoints before retrying. Change the movement concept or give a complicated gesture more source time. For example, keep both hands apart rather than crossing them over the face. As a last resort where the action permits, film the entire opposite movement with the same pair of boards reversed. Inspect every frame in the intended direction and at the intended speed. A skirt that rises before a jump or a boot that slides backwards betrays the trick. Reject an unnatural rewind. Record any approved reversal explicitly; reverse the socket order with the drawings, retime for the destination action, and never mix portions of different takes.

**A victory still looks like a fight.** Cover the upper body in the last drawing. If the legs are still braced for an attack, redesign the pose before filming. Bring the feet under the hips, straighten the knees and let the chest rise. Match the size of the head and costume details, not the height of the silhouette: a standing winner should be taller than a crouching fighter.

Choose the heel that carries the weight. Align that heel on both green boards, allowing its toe to turn. Let the free foot lift and step in. Centring each drawing separately makes both shoes slide. If the moving shoe disappears behind the planted leg, try planting the other heel and stepping back instead. Keep the stage root fixed and let the contact shadow follow the feet. Check both edges of the stage, the clearance above raised hands and the final hold after the result appears.

**A collapse looks like sitting down.** Watch the head relative to the hips. If the knees fold, the torso stays upright, the hands brace on the ground and only then the head leans back, the character is still in control. Speeding that up makes a faster sit. Film the fall directly: the shoulders go past the heels while the feet slip forward; the trunk drops in one accelerating movement, and the loose limbs and clothes finish moving after the back hits. Use the first drawing carrying the body's weight on the floor as the impact marker. Spend fewer ticks on the fastest part of the descent and leave enough time for follow-through into the exact flat pose. Check that an airborne defeat reaches stage level on that same drawing, the impact sound plays once, and the fighter stays down even at the edge of the arena.

If direct filming keeps breaking the silhouette and a new opposite-direction recording is approved, don't ask for a person getting up. A normal rise starts with a sit-up or a planted hand. Instead, start flat and ask for a **slow floating lift pivoting about the heels**. Keep chin up and hips in line with shoulders, arms loose at the sides. Only near the end should the feet separate and hands open into the starting recoil. Inspect the entire take in both directions. In the intended direction the feet should lose traction, not stay planted under a stiff rotating cutout. Reject any remaining float, change in scale, push off the floor or broken hand. Check the retimed sequence in a real loss before accepting it.

#### Two failures that look like bad drawings

**A sleeve or fingertip repeatedly stops at a straight horizontal edge.** First inspect the opaque originals. If each cut falls on the same grid (for example, rows 544, 560 and 576), the motion pass may be losing details at patch boundaries. Move *both complete boards* by half a grid cell, for example eight pixels right and eight up. Keep size and proportions identical. Use the same offset on every pose for this camera. Verify the entire source still fits, that the overlapping image is unchanged, and that sockets, root and guide overlays move together. If it doesn't fit, try the other direction or a roomier shared camera. Record the new camera, get it reviewed, then **generate a new complete take**. Never move an individual hand or repair a generated frame. This is a diagnostic, not a guaranteed fix: one interrupted cast cleared on a shifted pair, while an airborne reaction ultimately needed slower choreography instead.

**A boot appears to float when the other foot lands.** Compare it with the original ready pose. In a slightly angled view the far shoe can be higher on screen even when planted. Record the visible heel and its measured depth relative to the near ground line, then inspect the change during that support interval. Don't force both heels onto the same row or move the whole torso up to hide a single projecting toe. Review the foot at a wall, at a direction change and just before a late airborne cast touches down.

### 6. Remove green from the footage

Do not redraw the character or request a new transparent edit for every frame. That makes the identity fluctuate. Instead, use a repeatable colour key on the original footage:

1. For every frame, estimate the green field **locally**. Sample a narrow strip across the top and bottom; take a robust colour per column. Ignore non-green samples and interpolate gaps from adjacent columns. Blend the top and bottom estimates down each column. The result approximates the background colour behind each pixel. A single sampled green often fails halfway between boards.
2. Turn colour distance from that field into opacity using a smooth ramp, not a hard threshold. Near the field means transparent. Far from it means opaque. Reduce opacity for strongly green-dominant shadows, provided that saturated green is not part of the costume.
3. Restore partial edges. For observed colour C, local background B and opacity a, estimate foreground colour as **(C − (1 − a) × B) / a**. Set nearly transparent pixels clear before dividing and clamp the result. Neutralize remaining green spill on translucent edges. Keep an untouched source alongside the keyed result.
4. Label connected visible regions. A detached edge scrap or tiny floating speck may be cleared deterministically, but do not erase the primary body. Preserve and document close fragments less than three pixels from it, such as a fingertip. A cropped main silhouette requires a new take.
5. Inspect on light, dark and checkered mattes, including at actual game size. Report mean and worst-frame fringe over each take. Count visible pixels whose green exceeds **both** red and blue by more than 25 on an 8-bit scale. Use a consistent visibility threshold, such as alpha ≥ 8, and divide by visible pixels, not canvas area. Aim below 0.5% on average with no frame above roughly 2%. Require zero detached edge contacts and no unexplained floating pieces of eight pixels or larger.

| Symptom | First thing to check |
| --- | --- |
| Faint rectangular veil | Local field not following a colour change |
| Green fringe around hair | Edge unmixing and spill removal |
| Green puddle under a boot | Dark green contact shading |
| Bright seam at an anchor | Pose registration or colour mismatch |
| Good numbers but a hand vanishes | Compare the native frame. Missing there: reject the take. Present there: inspect opacity and cleanup. |

**Example from the first cast test:** all 22 keyed frames reported 0% measured green fringe and no edge failures. In frames 3–5 a forearm nevertheless disappeared. The reviewer rejected the entire take. A clean matte proves nothing about anatomy.

### 7. Pack, time and verify

Pack the original approved transparent anchors as the first and last drawings, with selected keyed in-betweens between them. Apply the **same uniform scale, offset and padding** used for each green board to its matching transparent join and socket coordinates. If a pose is used on two canvas shapes, keep both placement records. Then use a common transform per board geometry. No shear, body warps, individual driver offsets or manual repainting. Keep the first pack as an immutable snapshot. Apply each finishing pass to that snapshot, not to its previous result.

- **Registration:** measure the relative size of matching details at both joins and interpolate the uniform scale correction for interiors. Ground standing drawings on the ready line. Do not ground airborne drawings. Move the palm sockets with the same transforms. Log changes. Flag weak matches for visual review.
- **Timing:** use gameplay release times, not source duration. Avoid showing the closing drawing twice on loops. Zero-time endpoints that the adjacent state already holds on short impacts and recoveries. Ensure the actual release drawing is visible when the projectile appears.
- **Walking:** track a planted shoe's travel through every drawing. Use total planted travel as stride, expose frames in proportion to that travel, and drive cycle phase by distance travelled divided by stride. At constant speed, cycle duration is stride divided by speed. Check that planted feet move opposite the world travel in character space. Reverse a backwards cycle only when the endpoints truly match.
- **Publication:** repeat fringe, detached-piece and crop checks on the packed cells. Repack from corrected source if needed. Verify joins, roles and coverage. Give every page a content revision so cached images cannot mask a fix.
- **Runtime:** use one motion player, with roles and release events supplied as data. Route hit reactions directly from the current state. Reach terminal poses before showing results. Preview every transition at game speed and half speed. A stationary preview cannot prove foot travel.
- **Final gate:** play a fresh first fight and every move through public controls, both facings, at desktop and narrow sizes. Record video or captures, timing and skipped drawings. Check air casts, cancels, damage during a cast, repeated guard hits, KO and victory. Re-run gameplay, tutorial, gallery and offline checks. A missing route stays marked unfinished.

**Example of a passing loop:** a 22-frame green-screen breath supplied 14 interior poses. The packed sequence displayed the approved ready drawing and those 14 poses for 80 ms each. The matching ready drawing at the end occupied zero additional time, so the loop lasted exactly 1.2 seconds. The check at 60 display updates per second reached every intended pose. Both the keyed source and the finished cells were inspected; a passing idle loop did not automatically approve the other actions.

Keep one review record per fighter: approved inputs and hashes, prompts, settings and seeds where available, full raw takes, rejected attempts with reasons, pose and socket coordinates, route coverage, matte and atlas reports, timing choices, reviewer verdicts and actual game captures. Only promote a complete set after the reviewer has seen it in motion.
