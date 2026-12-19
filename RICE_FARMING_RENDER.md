# Rice farming render

The supplied outline is now translated into `projects/rice_farming/final.json`,
a 1920×1080, 30 fps Remotion composition with nine scenes totalling 5451 frames.
The procedural `riceField` set and the two blocky cast members are an initial
interpretation of the reference material, not exact reproductions. Scene times
follow the outline; camera movement and actions are simplified. No transcript
or speaker timestamps were supplied, so the alternating talking animation is
approximate, not lip-synced; there are no captions. The background reference
images are design references, not used directly as scenery.

Each of six jobs converts the supplied MP3 to narration.wav, passes an inclusive
range to Remotion, and uploads a chunk. The assembly job checks all six chunks
and the final MP4 against the target length. For 5451 frames the ranges are
0–907, 908–1816, 1817–2724, 2725–3633, 3634–4541 and 4542–5450. Dispatch with
project `rice_farming`, total_frames `5451`, and scale `0.6667` for the fast
720p render. The 3D canvas also uses reduced internal resolution for speed.
