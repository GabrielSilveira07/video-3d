"""Empacota public/models/lucio.glb em viewer/modelo.js (base64) para o visualizador HTML.
Uso: python3 scripts/viewer_modelo.py"""
import base64, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
b = base64.b64encode(open(os.path.join(R, "public/models/lucio.glb"), "rb").read()).decode()
open(os.path.join(R, "viewer/modelo.js"), "w").write(f'window.LUCIO_GLB="{b}";\n')
