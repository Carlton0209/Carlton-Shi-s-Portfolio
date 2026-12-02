"""Build the downloadable still-image editions from the artwork published on the site."""

import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "public/images/ai-visual-design"
DOWNLOADS = ROOT / "public/downloads/ai-visual-design"


def build_kit(exhibition):
    slug = exhibition["slug"]
    directory = ART / slug
    destination = DOWNLOADS / f"{slug}-exhibition-kit.zip"
    temporary = destination.with_suffix(".zip.tmp")
    with ZipFile(temporary, "w", compression=ZIP_DEFLATED, compresslevel=2) as kit:
        kit.write(ART / f"{slug}.webp", "01-poster-system/key-visual.webp")
        for i, (name, _, _) in enumerate(exhibition["units"], start=1):
            kit.write(directory / f"poster-{i}.webp", f"01-poster-system/{i:02}-{name.lower()}.webp")
            kit.write(directory / f"art-{i}.webp", f"05-process/source-images/{name.lower()}.webp")

        groups = {
            "02-image-studies": ["interior.webp", "detail.webp", "publication.webp"],
            "03-social": [
                *(f"feed-{i}.jpg" for i in range(1, 6)),
                *(f"story-{i}.jpg" for i in range(1, 4)),
                "spotlight.jpg", "campaign-copy.txt",
            ],
            "04-environment": ["entrance.webp", "display.jpg", "ticket.jpg", "guide.pdf"],
            "05-process": ["source-plate.webp", "production-notes.txt"],
        }
        for group, names in groups.items():
            for name in names:
                kit.write(directory / name, f"{group}/{name}")
        kit.writestr("05-process/exhibition-design.json", json.dumps(exhibition, ensure_ascii=False, indent=2))
    temporary.replace(destination)


if __name__ == "__main__":
    DOWNLOADS.mkdir(parents=True, exist_ok=True)
    for exhibition in json.loads((ROOT / "src/data/visualExhibitions.json").read_text(encoding="utf-8")):
        build_kit(exhibition)
