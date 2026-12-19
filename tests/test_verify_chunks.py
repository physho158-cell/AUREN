import importlib.util
import sys
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("verify_chunks", Path(__file__).resolve().parents[1] / "scripts/verify_chunks.py")
verify = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verify)


def test_six_chunk_durations_and_final(tmp_path):
    for i in range(6):
        (tmp_path / f"chunk_{i}.mp4").touch()
    final = tmp_path / "final.mp4"
    def duration(path):
        name = Path(path).name
        if name == "final.mp4":
            return 5451 / 30
        i = int(name[6:-4])
        return ((i + 1) * 5451 // 6 - i * 5451 // 6) / 30
    args = ["verify", "--final", str(final), "--chunks-dir", str(tmp_path), "--expected-frames", "5451"]
    with patch.object(sys, "argv", args), patch.object(verify, "get_duration", side_effect=duration):
        assert verify.main() == 0
    with patch.object(sys, "argv", args), patch.object(verify, "get_duration", return_value=5451 / 30):
        assert verify.main() == 2
    (tmp_path / "chunk_5.mp4").unlink()
    with patch.object(sys, "argv", args):
        assert verify.main() == 1
