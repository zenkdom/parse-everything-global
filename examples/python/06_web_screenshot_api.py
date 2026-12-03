"""Example: Capture Full-Page Dark-Mode Screenshots via Parse Everything Web Screenshot API."""

from parse_everything import ParseEverything

client = ParseEverything("pe_live_YOUR_API_KEY")

# 1. JSON metadata + base64 image (also saves directly to disk via save_to)
shot = client.screenshot(
    target_url="https://example.com",
    format="webp",
    full_page=True,
    dark_mode=True,
    block_ads=True,
    hide_selectors=[".cookie-banner"],
    save_to="page.webp",
)
print(f"Captured {shot['width']}x{shot['height']} ({shot['size_bytes']} bytes)")

# 2. Direct binary PNG bytes via Cloud Browser cluster
png_bytes = client.screenshot_browser(
    url="https://example.com",
    format="png",
    device_scale_factor=2,
    response_type="binary",
)
with open("hero_2x.png", "wb") as out:
    out.write(png_bytes)
