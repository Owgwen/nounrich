#!/usr/bin/env python3
"""Capture NOUNRICH screenshots using Playwright (Python)."""
import asyncio
from playwright.async_api import async_playwright
import os

URL = "http://localhost:3000"
DIR = "/home/ubuntu/nounrich-v2/public"

async def capture():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)

        # Desktop (1440x900, 2x)
        ctx = await browser.new_context(device_scale_factor=2)
        page = await ctx.new_page()
        await page.set_viewport_size({"width": 1440, "height": 900})
        await page.goto(URL, wait_until="networkidle")
        await page.wait_for_timeout(2500)

        await page.screenshot(path=os.path.join(DIR, "desktop-hero.png"), full_page=False)
        print(f"✓ desktop-hero.png ({os.path.getsize(os.path.join(DIR, 'desktop-hero.png'))/1024:.0f} KB)")

        await page.screenshot(path=os.path.join(DIR, "desktop-full.png"), full_page=True)
        print(f"✓ desktop-full.png")
        await ctx.close()

        # Mobile (390x844, 3x)
        ctx2 = await browser.new_context(device_scale_factor=3)
        page2 = await ctx2.new_page()
        await page2.set_viewport_size({"width": 390, "height": 844})
        await page2.goto(URL, wait_until="networkidle")
        await page2.wait_for_timeout(2500)

        await page2.screenshot(path=os.path.join(DIR, "mobile-hero.png"), full_page=False)
        print(f"✓ mobile-hero.png")

        await page2.screenshot(path=os.path.join(DIR, "mobile-full.png"), full_page=True)
        print(f"✓ mobile-full.png")
        await ctx2.close()

        await browser.close()

    # Compose preview grid
    from PIL import Image, ImageDraw, ImageFont

    paths = [
        os.path.join(DIR, "desktop-hero.png"),
        os.path.join(DIR, "desktop-full.png"),
        os.path.join(DIR, "mobile-hero.png"),
        os.path.join(DIR, "mobile-full.png"),
    ]

    imgs = [Image.open(p) for p in paths]

    # Scale mobile images to 60%
    s = 0.55
    for i in [2, 3]:
        w, h = imgs[i].size
        imgs[i] = imgs[i].resize((int(w * s), int(h * s)), Image.LANCZOS)

    gap = 14
    top_h = max(imgs[0].height, imgs[1].height)
    bot_h = max(imgs[2].height, imgs[3].height)
    left_w = max(imgs[0].width, imgs[2].width)
    right_w = max(imgs[1].width, imgs[3].width)

    grid_w = left_w + right_w + gap * 3
    grid_h = top_h + bot_h + gap * 3

    canvas = Image.new("RGB", (grid_w, grid_h), (20, 20, 20))
    draw = ImageDraw.Draw(canvas)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
        font_sm = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11)
    except:
        font = ImageFont.load_default()
        font_sm = font

    labels = ["DESKTOP HERO", "DESKTOP FULL", "MOBILE HERO", "MOBILE FULL"]
    positions = [
        (gap, gap),
        (left_w + gap * 2, gap),
        (gap, top_h + gap * 2),
        (left_w + gap * 2, top_h + gap * 2),
    ]

    for (x, y), img, lbl in zip(positions, imgs, labels):
        canvas.paste(img, (x, y))
        # Label background
        bbox = draw.textbbox((0, 0), lbl, font=font_sm)
        lw = bbox[2] - bbox[0] + 16
        lh = bbox[3] - bbox[1] + 8
        draw.rectangle([x, y - lh - 4, x + lw, y - 4], fill=(10, 10, 10))
        draw.text((x + 8, y - lh), lbl, font=font_sm, fill=(255, 255, 255))

    out = os.path.join(DIR, "preview.png")
    canvas.save(out)
    print(f"\n✅ preview.png — {canvas.width}×{canvas.height} px ({os.path.getsize(out)/1024:.0f} KB)")

asyncio.run(capture())
