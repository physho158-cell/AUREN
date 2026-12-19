#!/usr/bin/env python3
"""Verify rendered chunk durations and final assembled MP4 duration."""
import argparse
import glob
import os
import subprocess
import sys


def get_duration(path: str) -> float:
    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        path,
    ]
    out = subprocess.check_output(cmd, text=True).strip()
    return float(out)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--final", required=True, help="Final assembled MP4 path")
    parser.add_argument("--chunks-dir", required=True, help="Directory containing chunk_*.mp4")
    parser.add_argument("--expected-frames", type=int, required=True)
    parser.add_argument("--fps", type=float, default=30.0)
    parser.add_argument("--tolerance", type=float, default=2.5, help="Allowed seconds drift")
    args = parser.parse_args()

    expected_sec = args.expected_frames / args.fps
    chunk_files = sorted(glob.glob(os.path.join(args.chunks_dir, "chunk_*.mp4")))
    expected_names = {f"chunk_{i}.mp4" for i in range(6)}
    if {os.path.basename(f) for f in chunk_files} != expected_names:
        print("ERROR: Expected exactly chunk_0.mp4 through chunk_5.mp4.", file=sys.stderr)
        return 1
    if args.fps <= 0 or args.expected_frames < 6 or args.tolerance < 0:
        print("ERROR: Invalid frame count, fps, or tolerance.", file=sys.stderr)
        return 1

    print(f"Expected total duration: {expected_sec:.2f}s ({args.expected_frames} frames @ {args.fps} fps)")
    chunk_sum = 0.0
    for f in chunk_files:
        dur = get_duration(f)
        chunk_sum += dur
        i = int(os.path.basename(f)[6:-4])
        expected_chunk = ((i + 1) * args.expected_frames // 6 - i * args.expected_frames // 6) / args.fps
        print(f"  {os.path.basename(f)}: {dur:.2f}s (expected {expected_chunk:.2f}s)")
        if abs(dur - expected_chunk) > args.tolerance:
            print(f"ERROR: chunk {i} has an unexpected duration.", file=sys.stderr)
            return 2

    final_dur = get_duration(args.final)
    print(f"Sum of chunks: {chunk_sum:.2f}s")
    print(f"Final MP4:     {final_dur:.2f}s")

    diff = abs(final_dur - expected_sec)
    if diff > args.tolerance:
        print(
            f"ERROR: Final duration {final_dur:.2f}s differs from expected "
            f"{expected_sec:.2f}s by {diff:.2f}s (tolerance {args.tolerance:.2f}s). "
            "Check whether RENDER_FRAMES was applied to every chunk.",
            file=sys.stderr,
        )
        return 2

    print(f"OK: Final duration matches expected within {diff:.2f}s.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
