# Rice farming render status

The supplied archive contains a scene outline and visual references, not the
engine-ready `projects/rice_farming/final.json`. The template exposes a `Final`
composition, not `StoryVideo`. The workflow therefore deliberately stops in
`plan` until a real 16:9 Final props file has been authored from the outline,
cast, sets, action and camera plans. It must contain `shots` (including fps 30,
width 1920, height 1080, and shots totalling 5451 frames), `captions`, and
`audio: "audio/narration.wav"`. See `template/scripts/build-video.ts` and
`template/src/schema/shots.ts` for the engine's data format. The supplied
presets are descriptions, not implementations of the requested rice-field sets
or characters. Do not replace the missing props with the example project.

The workflow generates narration.wav from the provided MP3 in each render job,
passes an inclusive frame range to Remotion, and verifies all six chunk durations
and the assembled MP4. With 5451 frames the ranges are 0–907, 908–1816,
1817–2724, 2725–3633, 3634–4541 and 4542–5450. Dispatch with project
`rice_farming`, total_frames `5451` and scale `0.6667` after the render input and
visual implementation are ready. GitHub must also recognize the workflow on
the default branch before a workflow_dispatch can be started on this branch.
