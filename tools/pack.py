"""Rebuild the animation bundles after editing the 181 WebP frames."""
from pathlib import Path
import struct

folder = Path(__file__).resolve().parents[1] / "dist" / "film"
for group, start in enumerate(range(0, 181, 12)):
    bundle = bytearray()
    for frame in range(start, min(start + 12, 181)):
        data = (folder / f"{frame}.webp").read_bytes()
        bundle.extend(struct.pack("<I", len(data)))
        bundle.extend(data)
    (folder / f"group{group}.bin").write_bytes(bundle)
