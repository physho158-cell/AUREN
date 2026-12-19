---
name: burmese-blocky-3d-youtube
description: Turn a Burmese voice-over MP3 into a 16:9 YouTube blocky 3D story video (Three.js + Remotion) with pause tightening, SFX mix, exact-hex character sheet, cast.json, story.json, synced Burmese captions, and a free 6-chunk GitHub Actions render workflow. Use when the user uploads a Burmese voice-over MP3 and wants a YouTube 16:9 blocky 3D story video, character sheet, or free chunked GitHub Actions render package.
---

# Burmese Blocky 3D YouTube

End-to-end production pipeline that starts from a single Burmese voice-over file (`.mp3` or `.wav`) and builds a complete 16:9 YouTube blocky 3D story video project using procedural Three.js + Remotion, plus a free GitHub Actions 6-chunk parallel render workflow.

## Core Rules

1. **Voice-over first:** Accept a Burmese voice-over (`.mp3` or `.wav`) as the primary input. Do not require a pre-written script.
2. **16:9 YouTube target:** Default composition resolution is `1920x1080` at `30 fps`. Offer `--scale=0.6667` (`1280x720`) as a faster free-tier option when render time matters.
3. **Free-only, phone-friendly workflow:** Assume the user may be on a phone with no PC and only free tools. Never require paid GPU credits.
4. **Real 3D engine honesty:** All 3D sets, avatars, lighting looks, and VFX are procedural TypeScript/Three.js code (no `.glb`/`.obj` files required). Never pass off a 2D Pillow/AI drawing as the final 3D render. If the local environment cannot run `npm install` for `three`/`remotion`, prepare all project assets locally and package them for GitHub Actions rendering.
5. **Burmese font safety:** Always render Burmese text with `NotoSansMyanmar-Bold.ttf` (or `NotoSansMyanmar-Regular.ttf`). Never mix raw ASCII strings directly inside a Myanmar-only font draw call in Pillow previews, as that produces tofu boxes (`□`). Split ASCII and Myanmar segments and render each with its matching font.
6. **Language:** Communicate with the user in clear, beginner-friendly Burmese (`my-MM`). Keep steps short and concrete.

## Pipeline Stages

### Stage 1: Inspect & Tighten Burmese Voice-Over

1. Inspect input audio metadata (duration, sample rate, channels, mean/peak dB, silences >= `0.20 s`).
2. Tighten long pauses using `scripts/tighten_pauses.py` (target median pause ~`0.32 s`, max pause ~`0.35 s`).
3. Normalize peak level to `-1.5 dBFS` and export both:
   - `audio/narration.wav` (for pipeline mixing and Remotion)
   - `<project>_tightened.mp3` (for quick user listening check)
4. Report original duration, tightened duration, and total seconds saved before proceeding.

### Stage 2: Transcribe, Time Tokens & Draft Beats

1. Build `words.json` aligned to the tightened narration (space-split Burmese phrase/token timings anchored to `speech_end`).
2. Break the story into visual shots (typically `3.5 s` to `5.5 s` per shot) covering the full narration duration.
3. Choose matching procedural sets (`tabletPlaza`, `fireStreet`, `waterStreet`, `kitchen`, `nightField`, `aerialKingdoms`, `fireCourtyard`, `waterCourtyard`, `volcano`) and lighting looks (`DAY_COOL`, `DAY_SUN`, `DUSK_MAGENTA`, `NIGHT_EMBER`, `RAIN_OVERCAST`, `FIRE_WARM`, `PEACH_HIGHKEY`, `INTERIOR_NEUTRAL`). See `references/catalogue.md`.

### Stage 3: Cast Design & Exact-Hex Character Sheet

1. Define every speaking/featured character in `cast.json` with exact `#hex` colors for skin, hair, outfit, accents, and props.
2. Generate a clean `character_sheet.png` showing:
   - Every character swatch using the exact `#hex` values from `cast.json`
   - Day vs. Night lighting comparisons
   - Selected look palettes for the story
3. Check the rendered image visually to confirm there are zero `□` font boxes and zero clipped labels.
4. Get user confirmation on the cast before locking `story.json`.

### Stage 4: Build `story.json` & Synced Burmese Captions

1. Populate `projects/<project>/story.json` following `references/story-format.md`:
   - `aspectRatio: "16:9"`, `width: 1920`, `height: 1080`, `fps: 30`
   - Shot camera recipes, character actions, VFX triggers, and look overrides
   - Synced Burmese captions timed strictly against `words.json`
2. Run `scripts/validate.ts` and `scripts/build-video.ts` (when Node/Remotion dependencies are available) to verify total shot count, caption count, SFX cues, and frame count.

### Stage 5: Audio Mix & 404 Prevention

1. Place SFX cues (from `sfx/` and optional CC0 extra sounds) plus a subtle ambient bed (~`7.0 dB` under the voice).
2. Run `scripts/mix_audio.py` to generate `public/audio/<project>.wav` and export `<project>_audio_mix.mp3` for quick listening.
3. **Critical 404 fix:** `mix_audio.py` writes `public/audio/<project>.wav`, while `story.json` often references `audio/narration.wav`. Always copy `public/audio/<project>.wav` to `public/audio/narration.wav` before rendering in Remotion (handled automatically in `scripts/render.sh`).

### Stage 6: Free GitHub Actions 6-Chunk Render

Use `workflows/render-chunks.yml` to render the full 16:9 video for free across 6 parallel GitHub Actions CPU runners:

1. Compute 6 contiguous, non-overlapping frame ranges covering `0` through `TOTAL_FRAMES - 1` (e.g., for `4035` frames: `0-672`, `673-1345`, `1346-2018`, `2019-2691`, `2692-3364`, `3365-4034`).
2. Pass each range via `RENDER_FRAMES` into `scripts/render.sh`.
3. In the `assemble` job:
   - Download all 6 chunk MP4 artifacts
   - Concatenate using `ffmpeg -f concat -safe 0 -i list.txt -c copy final_youtube_16x9.mp4`
   - Run `scripts/verify_chunks.py` to confirm every chunk matches its expected duration and that the final MP4 matches the narration duration within `+/- 2.0 s`
4. Upload the verified final MP4 as a downloadable GitHub Actions artifact so the user can grab it straight from their phone.

## Known Pitfalls & Fixes

- **Google Colab free T4:** `--gl=egl` and `--gl=vulkan` fail with WebGL context errors; `--gl=angle-egl` silently falls back to software CPU rendering. Prefer GitHub Actions 6-chunk parallel rendering instead.
- **GitHub Codespaces:** Free 2-core Codespaces hit ~`9 s/frame` on `--gl=swangle` and time out for long stories.
- **Chunk duration mismatch:** If `RENDER_FRAMES` fails to propagate, every chunk renders the full video and `assemble` produces a 6x-length file. `scripts/verify_chunks.py` catches this immediately before delivery.
- **Remotion audio 404:** Always copy `public/audio/<project>.wav` to `public/audio/narration.wav` inside `scripts/render.sh`.

## Default MC Preset

Reuse the locked channel Main Character defined in `presets/cast.json` (visual reference: `assets/mc_reference.jpg`):
- Young Burmese village hunter/storyteller wearing a wide-brimmed woven hat with chin cord, off-white sleeveless singlet (`swut-kyel`), indigo-and-crimson checkered `paso` tied `kha-taung-kyaik` style, and brown flip-flops (`hnyat-phanat`).
- Preserve exact `#hex` colors from `presets/cast.json` across every story unless the user requests an alternate outfit.
