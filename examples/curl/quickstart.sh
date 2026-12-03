#!/usr/bin/env bash
# Quickstart cURL commands for Parse Everything API
# https://parse-everything.com

API_KEY="pe_live_YOUR_API_KEY"
API_URL="https://parse-everything.com/api/v1/extract"

echo "=== 1. Simple GET Extraction ==="
curl -s "${API_URL}?target_url=https://example.com" \
     -H "Authorization: Bearer ${API_KEY}"

echo -e "\n\n=== 2. POST Extraction with Cloudflare Bypass & CSS Selectors ==="
curl -s -X POST "${API_URL}" \
     -H "Authorization: Bearer ${API_KEY}" \
     -H "Content-Type: application/json" \
     -d '{
       "target_url": "https://nopecha.com/demo/cloudflare",
       "country_code": "US",
       "render_js": true,
       "selectors": {
         "heading": "h1"
       }
     }'

echo -e "\n\n=== 3. Clean Text Extraction for LLM / RAG ==="
curl -s -X POST "${API_URL}" \
     -H "Authorization: Bearer ${API_KEY}" \
     -H "Content-Type: application/json" \
     -d '{
       "target_url": "https://example.com",
       "extract_text": true
     }'

echo -e "\n\n=== 4. Web Screenshot API (Binary WebP) ==="
curl -s -X POST "https://parse-everything.com/api/v1/screenshot" \
     -H "Authorization: Bearer ${API_KEY}" \
     -H "Content-Type: application/json" \
     -d '{
       "target_url": "https://example.com",
       "format": "webp",
       "full_page": true,
       "dark_mode": true,
       "block_ads": true,
       "response_type": "binary"
     }' --output screenshot.webp

echo -e "\n\nDone!"
