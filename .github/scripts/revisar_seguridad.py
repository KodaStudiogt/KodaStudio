"""Revisa que no se pierdan las protecciones del sitio estático.

- vercel.json conserva las cabeceras de seguridad y una CSP sin 'unsafe-inline'/'unsafe-eval'.
- Ningún HTML usa <style>, style="", <script> en línea ni manejadores on*= (los bloquearía la CSP).
- .vercelignore sigue excluyendo las carpetas internas.
"""
import json
import pathlib
import re
import sys

raiz = pathlib.Path(__file__).resolve().parents[2]
errores = []

config = json.loads((raiz / "vercel.json").read_text(encoding="utf-8"))
cabeceras = {}
for bloque in config.get("headers", []):
    if bloque.get("source") == "/(.*)":
        cabeceras = {h["key"].lower(): h["value"] for h in bloque["headers"]}

requeridas = [
    "content-security-policy", "strict-transport-security", "x-content-type-options",
    "x-frame-options", "referrer-policy", "permissions-policy", "cross-origin-opener-policy",
    "cross-origin-resource-policy",
]
for nombre in requeridas:
    if nombre not in cabeceras:
        errores.append(f"vercel.json: falta la cabecera {nombre}")

csp = cabeceras.get("content-security-policy", "")
for prohibido in ("'unsafe-inline'", "'unsafe-eval'", "*"):
    if re.search(rf"(^|\s){re.escape(prohibido)}(\s|;|$)", csp):
        errores.append(f"CSP: no se permite {prohibido}")
for directiva in ("default-src", "script-src", "object-src 'none'", "frame-ancestors 'none'", "base-uri"):
    if directiva not in csp:
        errores.append(f"CSP: falta {directiva}")

patrones = {
    "<style>": re.compile(r"<style[\s>]", re.I),
    'style="…"': re.compile(r"\sstyle\s*=", re.I),
    "manejador on*=": re.compile(r"\son[a-z]+\s*=", re.I),
    "<script> en línea": re.compile(r"<script(?![^>]*\ssrc=)[^>]*>", re.I),
    "javascript:": re.compile(r"javascript:", re.I),
}
for html in raiz.rglob("*.html"):
    if any(p in html.parts for p in ("graphify-out", ".claude", "node_modules", "documentacion")):
        continue
    texto = html.read_text(encoding="utf-8")
    for nombre, patron in patrones.items():
        if patron.search(texto):
            errores.append(f"{html.relative_to(raiz)}: contiene {nombre}")

ignorados = (raiz / ".vercelignore").read_text(encoding="utf-8").split()
for carpeta in ("supabase/", ".claude/", ".github/", "graphify-out/"):
    if carpeta not in ignorados:
        errores.append(f".vercelignore: falta {carpeta}")

if errores:
    print("\n".join(errores))
    sys.exit(1)
print("Cabeceras, CSP y HTML en orden.")
