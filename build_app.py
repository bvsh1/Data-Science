"""Script de construcción y sincronización para la aplicación web NIDS / SOC Dashboard.

Funcionalidades:
1. Sincroniza app/notebooks_data.json hacia app/js/data.js.
2. Si se pasa el argumento --bundle, compila un archivo único autocontenido
   (app/app_bundle.html) inyectando los CSS y JS dentro del HTML para distribución en un solo archivo.
"""

import argparse
import json
from pathlib import Path

def actualizar_data_js():
    ruta_json = Path("app/notebooks_data.json")
    ruta_js = Path("app/js/data.js")

    if not ruta_json.exists():
        raise FileNotFoundError(f"No se encontró {ruta_json}")

    with open(ruta_json, "r", encoding="utf-8") as f:
        datos = json.load(f)

    json_str = json.dumps(datos, ensure_ascii=False)
    contenido = (
        "// Datos recolectados de los notebooks (CSV convertidos a JSON)\n"
        f"const NOTEBOOK_DATA = {json_str};\n"
    )
    ruta_js.write_text(contenido, encoding="utf-8")
    print(f"[OK] Sincronizado {ruta_js} ({ruta_js.stat().st_size:,} bytes).")

def empaquetar_bundle():
    app_dir = Path("app")
    html_path = app_dir / "app.html"
    css_path = app_dir / "css" / "styles.css"
    out_path = app_dir / "app_bundle.html"

    if not html_path.exists():
        raise FileNotFoundError(f"No se encontró {html_path}")

    html = html_path.read_text(encoding="utf-8")

    # Inyectar CSS
    if css_path.exists():
        css_content = f"<style>\n{css_path.read_text(encoding='utf-8')}\n</style>"
        html = html.replace('<link rel="stylesheet" href="css/styles.css">', css_content)

    # Inyectar JS en orden
    js_files = [
        "data.js",
        "sound.js",
        "simulador.js",
        "benchmarks.js",
        "generalizacion.js",
        "explicabilidad.js",
        "gallery.js",
        "app.js"
    ]

    for js_name in js_files:
        js_file = app_dir / "js" / js_name
        tag = f'<script src="js/{js_name}"></script>'
        if js_file.exists():
            js_inline = f"<script>\n{js_file.read_text(encoding='utf-8')}\n</script>"
            html = html.replace(tag, js_inline)

    out_path.write_text(html, encoding="utf-8")
    print(f"[OK] Bundle autocontenido generado en {out_path} ({len(html):,} bytes).")

def main():
    parser = argparse.ArgumentParser(description="Construcción y empaquetado del Dashboard NIDS")
    parser.add_argument("--bundle", action="store_true", help="Genera un único archivo HTML autocontenido (app/app_bundle.html)")
    args = parser.parse_args()

    actualizar_data_js()
    if args.bundle:
        empaquetar_bundle()

if __name__ == "__main__":
    main()
