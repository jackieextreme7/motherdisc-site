"""Copies and resizes approved art and real captures from the game folders
(read-only) into public/assets. Re-run after a game team supplies new art.
Usage: python tools/build_assets.py"""
import os
from PIL import Image

DOCS = os.path.expanduser(r"~\Documents")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "assets")
CAL = os.path.join(DOCS, "CALAMAMBA")
MW = os.path.join(DOCS, "MASTERWORKS-src")
MWA = os.path.join(DOCS, "MASTERWORKS-archive-2026-11")
C93 = os.path.join(DOCS, "C93-Roblox-Source", "production", "QA", "captures")

def save(im, rel, width=None, q=84):
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if rel.endswith(".jpg"):
        im.convert("RGB").save(path, quality=q, optimize=True, progressive=True)
    elif rel.endswith(".webp"):
        im.save(path, quality=q, method=6)
    else:
        im.save(path, optimize=True)
    print(rel, im.size, os.path.getsize(path) // 1024, "KB")

def conv(src, rel, width=None, q=84):
    save(Image.open(src), rel, width, q)

# CALAMAMBA: accepted publish illustrations + real development captures.
F = os.path.join(CAL, "PUBLISH_ASSETS", "final")
R = os.path.join(CAL, "PUBLISH_ASSETS", "raw")
conv(os.path.join(R, "hero.png"), "calamamba/hero.jpg", 1920, 82)
conv(os.path.join(F, "thumb2_crew.png"), "calamamba/crew.jpg", 1600)
conv(os.path.join(R, "versus.png"), "calamamba/versus.jpg", 1600)
conv(os.path.join(R, "park.png"), "calamamba/park.jpg", 1600)
conv(os.path.join(R, "capsule.png"), "calamamba/capsule.jpg", 1600)
conv(os.path.join(F, "calamamba_logo_transparent.png"), "calamamba/logo.webp", 1101, 90)
conv(os.path.join(F, "icon_512.png"), "calamamba/icon.jpg", 512)
conv(os.path.join(CAL, "PUBLISH_ASSETS", "badges", "_sheet.jpg"), "calamamba/badges.jpg")
B = os.path.join(CAL, "BRAIN", "captures")
conv(os.path.join(B, "pl9", "d1920_title.jpg"), "calamamba/cap-title.jpg", q=90)
conv(os.path.join(B, "pl7", "kitchen_74cm_hud.jpg"), "calamamba/cap-kitchen.jpg", q=90)

# MASTERWORKS: logos and pack art (the four in-game captures are already in assets).
conv(os.path.join(MWA, "assets", "ui", "logo_masterworks.png"), "masterworks/logo.webp", q=90)
conv(os.path.join(MWA, "assets", "ui", "logo_mw.png"), "masterworks/monogram.webp", 256, 90)

# CITY 93: real in-game captures from QA runs.
P4 = os.path.join(C93, "OFR-051", "play_pass4")
for src, name in [
    (os.path.join(P4, "01_title_play.jpg"), "title"),
    (os.path.join(P4, "02_bus_stop_get_on_the_bus.jpg"), "bus"),
    (os.path.join(P4, "10_information_dialogue_line1.jpg"), "information"),
    (os.path.join(C93, "OFR-051", "play_pass3", "01_plaza_centre_still5s.jpg"), "plaza"),
    (os.path.join(P4, "05_arrival_terminal_hud_driver_line.jpg"), "arrival"),
    (os.path.join(P4, "26_gt_hatching_subtitle.jpg"), "hatching"),
    (os.path.join(C93, "ARR-01", "arr01k_edit", "arr01k_station_plaza.jpg"), "terminal"),
    (os.path.join(C93, "FTP4", "l03_bus_front34_west.jpg"), "bus-wide"),
]:
    conv(src, f"city93/{name}.jpg", q=90)

# The Information capture ends mid-sentence in its dialogue box, so the box is cropped off.
im = Image.open(os.path.join(OUT, "city93", "information.jpg"))
im.crop((0, 0, 1112, 505)).save(os.path.join(OUT, "city93", "information.jpg"), quality=90)
