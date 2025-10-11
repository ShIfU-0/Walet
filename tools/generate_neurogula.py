#!/usr/bin/env python3
from PIL import Image, ImageDraw
import json
from pathlib import Path

# Output directories
ROOT = Path(__file__).resolve().parents[1]
ASSETS_DIR = ROOT / "assets" / "neurogula"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)

SPRITE_SIZE = (64, 64)  # width, height per frame
FRAMES = ["idle", "acid", "burrow", "pulse"]

PALETTE = {
    "skin_light": (240, 190, 200),
    "skin": (210, 140, 160),
    "skin_dark": (150, 80, 100),
    "blood": (170, 30, 60),
    "vein": (110, 40, 90),
    "brain": (255, 100, 150),
    "acid": (140, 230, 120),
    "shadow": (40, 20, 30),
    "outline": (0, 0, 0)
}


def draw_neurogula_base(draw: ImageDraw.ImageDraw, offset_x: int, pose: str):
    ox, oy = offset_x, 0
    # Outline body
    draw.ellipse((ox+20, 20, ox+46, 50), fill=PALETTE["skin"], outline=PALETTE["outline"])  # head mass
    draw.ellipse((ox+10, 30, ox+54, 62), fill=PALETTE["skin_dark"], outline=PALETTE["outline"])  # body
    # Exposed brain
    draw.ellipse((ox+26, 18, ox+40, 30), fill=PALETTE["brain"], outline=PALETTE["outline"]) 
    # Mouth center / void
    draw.ellipse((ox+30, 40, ox+34, 44), fill=PALETTE["shadow"]) 
    # Veins / ridges
    draw.line((ox+18, 36, ox+22, 50), fill=PALETTE["vein"], width=2)
    draw.line((ox+46, 36, ox+42, 52), fill=PALETTE["vein"], width=2)

    # Pose details
    if pose == "acid":
        draw.rectangle((ox+48, 44, ox+60, 46), fill=PALETTE["acid"])  # spit beam
    elif pose == "burrow":
        draw.rectangle((ox+8, 54, ox+56, 62), fill=PALETTE["shadow"])  # soil shadow
    elif pose == "pulse":
        draw.ellipse((ox+16, 16, ox+50, 54), outline=PALETTE["brain"], width=2)


def generate_spritesheet():
    width = SPRITE_SIZE[0] * len(FRAMES)
    height = SPRITE_SIZE[1]
    sheet = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(sheet)

    for i, pose in enumerate(FRAMES):
        # Frame background transparent; draw creature with slight x offset per frame
        frame_offset_x = i * SPRITE_SIZE[0]
        draw_neurogula_base(draw, frame_offset_x, pose)

    out_path = ASSETS_DIR / "neurogula_spritesheet.png"
    sheet.save(out_path)
    return str(out_path)


def write_metadata(sheet_path: str):
    meta = {
        "name": "Neurogula",
        "description": "Criatura mutante con cerebro expuesto y cuerpo gusano. Estilo pixel/pastel-horror.",
        "sprite": {
            "file": Path(sheet_path).name,
            "frameSize": {"w": SPRITE_SIZE[0], "h": SPRITE_SIZE[1]},
            "frames": FRAMES,
            "animations": {
                "idle": {"frames": [0], "fps": 2, "loop": True},
                "acid": {"frames": [1], "fps": 4, "loop": False},
                "burrow": {"frames": [2], "fps": 4, "loop": False},
                "pulse": {"frames": [3], "fps": 6, "loop": True}
            }
        },
        "palette": PALETTE,
        "abilities": [
            "Neuroexplosion (pulso psíquico)",
            "Regeneración de carne",
            "Emboscada subterránea",
            "Vómito ácido",
            "Invocación de parásitos"
        ]
    }
    (ASSETS_DIR / "neurogula.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    sheet_path = generate_spritesheet()
    write_metadata(sheet_path)
    print(sheet_path)
    print((ASSETS_DIR / "neurogula.json").as_posix())
