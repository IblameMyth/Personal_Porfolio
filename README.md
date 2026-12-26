# Vinylogue

Visitors search and play songs from YouTube. No login.

## Get an API key
1. console.cloud.google.com > new project > enable "YouTube Data API v3".
2. Credentials > Create credentials > API key.
3. Restrict it: Application restrictions = Websites (your address), API restrictions = YouTube Data API v3.
4. Paste it into config.js.

## Publish
Upload all files to GitHub Pages or Vercel.

## Local testing
python3 -m http.server 8000, then open http://127.0.0.1:8000/
(add that address to the key's allowed websites)
