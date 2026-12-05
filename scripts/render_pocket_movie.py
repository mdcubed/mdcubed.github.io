"""Render the home-page binding-pocket movie from the original PyMOL session.

The session keeps its own view, representations, element colours (O red, N blue,
polar H white) and interaction dashes. Only the carbons, the ribbon and the
background change, to match the site's light and dark themes.

Run with the Python that ships with PyMOL (it has numpy and Pillow):

    PYMOL=/Applications/PyMOL.app/Contents/MacOS/PyMOL
    $PYMOL -cq scripts/render_pocket_movie.py -- render light 0 102 <work>
    $PYMOL -cq scripts/render_pocket_movie.py -- render light 102 204 <work>   # in parallel
    $PYMOL -cq scripts/render_pocket_movie.py -- render dark 0 102 <work>
    $PYMOL -cq scripts/render_pocket_movie.py -- render dark 102 204 <work>
    $PYMOL -cq scripts/render_pocket_movie.py -- data <work>
    /Applications/PyMOL.app/Contents/bin/python scripts/render_pocket_movie.py compose <work>

`compose` writes assets/pocket/pocket-light.{mp4,webm,webp},
pocket-dark.{mov,webm,webp} (transparent) and
assets/pocket/pocket.json (simulation time, Asp162 salt-bridge distance and the
pocket residues in contact with the ligand, one entry per video frame).
"""
import json
import math
import os
import subprocess
import sys
from pathlib import Path

SESSION = Path("/Users/xfk930/01_research/00_projects/5ht7r/ILF001_5ht7_pellotine_analogues/"
               "movies/5htr_anhalidine_ns_1600_2000ns.pse")
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "pocket"

FRAMES = 192          # frames in the loop
OVERLAP = 12          # extra frames rendered past the end and cross-faded into the start
FPS = 15
ROCK = 8.0            # camera rocks ±ROCK degrees about the vertical axis, once per loop
FIRST_STATE, LAST_STATE = 2, 402
T0_NS, T1_NS = 1600, 2000
WIDTH, HEIGHT = 1000, 750

PALETTES = {
    # background, ribbon, protein carbons, ligand carbons, outlines.
    # Light is rendered on white and multiplied into the page. Dark is rendered
    # on a transparent background (a blend would wash out the atom colours), and
    # encoded with an alpha channel: VP9 WebM, plus HEVC for Safari.
    "light": ("white", "0xC9D4E5", "0x6C81A0", "0xD4AF5A", "black"),
    "dark": (None, "0xD9D2BE", "0x9FB4DC", "0xD4AF5A", "black"),
}
CONTACT_CUTOFF = 4.0  # Å, closest heavy atoms


def state_of(i):
    """Rendered frame i (0 .. FRAMES + OVERLAP - 1) -> trajectory state."""
    return FIRST_STATE + round(i * (LAST_STATE - FIRST_STATE) / (FRAMES + OVERLAP - 1))


def angle_of(i):
    # Period FRAMES, so frame FRAMES + k has the same camera as frame k.
    return ROCK * math.sin(2 * math.pi * i / FRAMES)


def load_session():
    from pymol import cmd
    cmd.load(str(SESSION))
    return cmd


def render(theme, start, stop, work):
    cmd = load_session()
    bg, ribbon, protein_c, ligand_c, outline = PALETTES[theme]
    if bg:
        cmd.bg_color(bg)
    cmd.set("ray_opaque_background", 1 if bg else 0)
    cmd.set("ray_trace_color", outline)
    cmd.set("cartoon_color", ribbon)
    cmd.color(protein_c, "polymer and elem C")
    cmd.color(ligand_c, "ligand and elem C")
    base = cmd.get_view()
    folder = Path(work) / theme
    folder.mkdir(parents=True, exist_ok=True)
    for i in range(start, min(stop, FRAMES + OVERLAP)):
        target = folder / f"{i:04d}.png"
        if target.exists():
            continue
        cmd.set_view(base)
        cmd.turn("y", angle_of(i))
        cmd.frame(state_of(i))
        cmd.png(str(target), width=WIDTH, height=HEIGHT, ray=1)
        print(theme, i, flush=True)


def data(work):
    import numpy as np
    cmd = load_session()
    residues = []
    cmd.iterate("key and name CA", "residues.append((resn.title(), int(resi)))", space={"residues": residues})
    rows = []
    for i in range(FRAMES + OVERLAP):
        state = state_of(i)
        lig = cmd.get_coords("ligand and not elem H", state=state)
        n1 = cmd.get_coords("ligand and name N1", state=state)
        asp = cmd.get_coords("key and resi 162 and name OD1+OD2", state=state)
        salt = float(np.min(np.linalg.norm(asp[:, None] - n1[None], axis=-1)))
        contacts = []
        for _, resi in residues:
            xyz = cmd.get_coords(f"key and resi {resi} and not elem H", state=state)
            d = np.min(np.linalg.norm(xyz[:, None] - lig[None], axis=-1))
            contacts.append(int(d < CONTACT_CUTOFF))
        t = T0_NS + (state - FIRST_STATE) * (T1_NS - T0_NS) / (LAST_STATE - FIRST_STATE)
        rows.append({"t": round(t), "salt": round(salt, 2), "contacts": contacts})
    (Path(work) / "data.json").write_text(json.dumps({"residues": residues, "rows": rows}))
    print("wrote", Path(work) / "data.json")


def loop_frames():
    """Output frame j -> [(rendered frame, weight), ...] for a seamless loop.

    The loop starts at rendered frame OVERLAP; its last OVERLAP frames fade from
    rendered frames FRAMES.. into rendered frames 0.. (same camera angle), so the
    jump from the last frame back to the first is a cross-fade, not a cut.
    """
    plan = []
    for j in range(FRAMES):
        i = j + OVERLAP
        if j < FRAMES - OVERLAP:
            plan.append([(i, 1.0)])
        else:
            w = (j - (FRAMES - OVERLAP) + 1) / (OVERLAP + 1)
            plan.append([(i, 1 - w), (i - FRAMES, w)])
    return plan


def compose(work):
    from PIL import Image
    work = Path(work)
    OUT.mkdir(parents=True, exist_ok=True)
    plan = loop_frames()
    src = json.loads((work / "data.json").read_text())
    rows = []
    for parts in plan:
        main = max(parts, key=lambda p: p[1])[0]
        rows.append(src["rows"][main])
    (OUT / "pocket.json").write_text(json.dumps(
        {"fps": FPS, "residues": [f"{resn}{resi}" for resn, resi in src["residues"]],
         "t": [r["t"] for r in rows], "salt": [r["salt"] for r in rows],
         "contacts": ["".join(map(str, r["contacts"])) for r in rows]},
        separators=(",", ":")))

    for theme in PALETTES:
        frames = work / f"{theme}-loop"
        frames.mkdir(exist_ok=True)
        mode = "RGB" if PALETTES[theme][0] else "RGBA"
        for j, parts in enumerate(plan):
            images = [(Image.open(work / theme / f"{i:04d}.png").convert(mode), w) for i, w in parts]
            image = images[0][0] if len(images) == 1 else Image.blend(images[0][0], images[1][0], images[1][1])
            image.save(frames / f"{j:04d}.png")
        pattern = str(frames / "%04d.png")
        common = ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", pattern]
        if mode == "RGB":
            subprocess.run(common + ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-preset", "slow",
                                     "-movflags", "+faststart", "-an", str(OUT / f"pocket-{theme}.mp4")], check=True)
            subprocess.run(common + ["-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p", "-crf", "36", "-b:v", "0",
                                     "-row-mt", "1", "-an", str(OUT / f"pocket-{theme}.webm")], check=True)
        else:
            # The alpha channel roughly doubles the size, so the transparent movie
            # is scaled to 800 × 600 (still sharp at the size it is shown).
            common += ["-vf", "scale=800:600:flags=lanczos"]
            # HEVC with alpha for Safari and iOS; needs macOS for the VideoToolbox encoder.
            subprocess.run(common + ["-c:v", "hevc_videotoolbox", "-allow_sw", "1", "-q:v", "45",
                                     "-alpha_quality", "0.5", "-pix_fmt", "bgra", "-tag:v", "hvc1",
                                     "-movflags", "+faststart", "-an", str(OUT / f"pocket-{theme}.mov")], check=True)
            # VP9 with alpha for Chrome, Edge and Firefox.
            subprocess.run(common + ["-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-crf", "40", "-b:v", "0",
                                     "-row-mt", "1", "-auto-alt-ref", "0", "-an",
                                     str(OUT / f"pocket-{theme}.webm")], check=True)
        Image.open(frames / "0000.png").save(OUT / f"pocket-{theme}.webp", quality=82)
        print("encoded", theme)


if __name__ in ("__main__", "pymol"):
    args = sys.argv[1:]
    if args and args[0] == "--":
        args = args[1:]
    mode = args[0]
    if mode == "render":
        render(args[1], int(args[2]), int(args[3]), args[4])
    elif mode == "data":
        data(args[1])
    elif mode == "compose":
        compose(args[1])
