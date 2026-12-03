// Example: Capture Full-Page Dark-Mode Screenshots via Parse Everything Web Screenshot API
const fs = require('fs');
const { ParseEverything } = require('parse-everything');

async function main() {
  const client = new ParseEverything('pe_live_YOUR_API_KEY');

  // 1. JSON response with metadata + base64
  const shot = await client.screenshot({
    target_url: 'https://example.com',
    format: 'webp',
    full_page: true,
    dark_mode: true,
    block_ads: true,
  });
  console.log(`Captured ${shot.width}x${shot.height} (${shot.size_bytes} bytes)`);

  // 2. Binary PNG Buffer directly from Cloud Browser
  const pngBuffer = await client.screenshotPage({
    url: 'https://example.com',
    format: 'png',
    device_scale_factor: 2,
    responseType: 'binary',
  });
  fs.writeFileSync('hero_2x.png', pngBuffer);
}

main().catch(console.error);
