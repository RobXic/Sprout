# Builds dist/about.html: the marketing page, with every button opening the app on the same site
# (relative links, so it works at the root or inside a folder) and a QR code for that site's address.
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
M = ROOT / 'marketing'
A = json.loads((M / 'assets.json').read_text()); A['app'] = './'
body = re.sub(r'\{\{([\w-]+)\}\}', lambda m: A[m.group(1)], (M / 'about.src.html').read_text())
body = body.replace(' target="_blank" rel="noopener"', '')
body = body.replace('<div class="try__qr"><img ', '<div class="try__qr"><img id="site-qr" ')
qr = f'''
<script>{(M / 'qrcode.js').read_text()}</script>
<script>
  // The QR code always points at this website's own address.
  try {{ var q = qrcode(0, 'M'); q.addData(new URL('./', location.href).href); q.make(); document.getElementById('site-qr').src = q.createDataURL(8, 2); }} catch (e) {{}}
</script>'''
page = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="Sprout: draw a card and find a fun way to spend time offline.">
<link rel="icon" href="favicon.svg"><link rel="apple-touch-icon" href="apple-touch-icon.png">
<style>:root{{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}}</style>
</head><body>{body}{qr}</body></html>'''
(ROOT / 'dist' / 'about.html').write_text(page)
print('about.html', len(page) // 1024, 'KB')
