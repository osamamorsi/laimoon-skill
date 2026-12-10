"""Create the AI Video Editor workspace: the 5 folders + the Remotion project (studio/).

usage: python setup_project.py "<workspace folder>" [--force]
"""
import argparse
import shutil
import sys
from pathlib import Path

FOLDERS = ["Raw Footage", "References", "Effects", "SoundFX", "Exports"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("workspace")
    ap.add_argument("--force", action="store_true", help="replace studio/src template files (keeps public/ and node_modules)")
    a = ap.parse_args()

    ws = Path(a.workspace).expanduser().resolve()
    ws.mkdir(parents=True, exist_ok=True)
    for f in FOLDERS:
        (ws / f).mkdir(exist_ok=True)

    tpl = Path(__file__).resolve().parent.parent / "assets" / "template"
    studio = ws / "studio"
    if studio.exists() and not a.force:
        print(f"studio/ already exists — kept as is (use --force to refresh the template code)")
    else:
        if studio.exists():
            shutil.rmtree(studio / "src", ignore_errors=True)
        shutil.copytree(tpl, studio, dirs_exist_ok=True, ignore=shutil.ignore_patterns("node_modules", "out", ".cache"))
    for d in ["public/media", "public/media/fx", "public/sfx", "public/fonts", "out"]:
        (studio / d).mkdir(parents=True, exist_ok=True)

    print(f"workspace: {ws}")
    for f in FOLDERS:
        n = sum(1 for p in (ws / f).iterdir() if p.is_file())
        print(f"  {f + '/':<14} {n} file(s)")
    print("  studio/        Remotion project")
    print("next: cd studio && npm install")


if __name__ == "__main__":
    sys.exit(main())
