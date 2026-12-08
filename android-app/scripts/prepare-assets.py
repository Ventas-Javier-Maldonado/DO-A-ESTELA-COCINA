from pathlib import Path
from PIL import Image

APP_ROOT = Path(__file__).resolve().parents[1]
SOURCE_ICON = APP_ROOT.parent / "assets" / "icon-512.png"
OUTPUT = APP_ROOT / "assets"
BACKGROUND = (35, 63, 50, 255)

if not SOURCE_ICON.exists():
    raise SystemExit(f"No se encontró el icono aprobado: {SOURCE_ICON}")

OUTPUT.mkdir(parents=True, exist_ok=True)

with Image.open(SOURCE_ICON) as source:
    icon = source.convert("RGBA")
    icon = icon.resize((1024, 1024), Image.Resampling.LANCZOS)

# Icono principal y capa frontal: se conserva la identidad visual existente.
icon.save(OUTPUT / "icon-only.png", optimize=True)
icon.save(OUTPUT / "icon-foreground.png", optimize=True)

# Fondo adaptable separado para Android.
background = Image.new("RGBA", (1024, 1024), BACKGROUND)
background.save(OUTPUT / "icon-background.png", optimize=True)

# Pantalla de inicio sobria con el icono oficial centrado.
splash = Image.new("RGBA", (2732, 2732), BACKGROUND)
splash_icon = icon.resize((900, 900), Image.Resampling.LANCZOS)
position = ((2732 - 900) // 2, (2732 - 900) // 2)
splash.alpha_composite(splash_icon, position)
splash.convert("RGB").save(OUTPUT / "splash.png", optimize=True)
splash.convert("RGB").save(OUTPUT / "splash-dark.png", optimize=True)

print("Iconos y pantallas de inicio preparados para Capacitor.")
