#!/bin/bash
# PettingHand (рука при нажатии колёсика по аватару в звонке) — установщик на другой ПК
# Использование: скопировать ПАПКУ ~/vencord-petting-hand целиком на другой ПК,
# затем запустить:  bash vencord-petting-hand/install.sh
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
INJECT="$SCRIPT_DIR/petting-hand-inject.js"
PLUGIN_SRC="$SCRIPT_DIR/PettingHand.js"

echo "[1/4] Ищем bundle_renderer Vencord/Vesktop на этом ПК..."
TARGET=""
for c in "$HOME/.config/Vencord/dist/renderer.js" "$HOME/.config/vesktop/dist/renderer.js" "$HOME/.var/app/com.discordapp.Discord/config/Vencord/dist/renderer.js"; do
    if [ -f "$c" ]; then TARGET="$c"; break; fi
done
if [ -z "$TARGET" ]; then
    TARGET="$(find "$HOME/.config" -maxdepth 6 -type f -path "*Vencord*" -name "renderer.js" 2>/dev/null | head -1)"
    [ -z "$TARGET" ] && TARGET="$(find "$HOME/.config" -maxdepth 6 -type f -name "renderer.js" 2>/dev/null | head -1)"
fi
[ -z "$TARGET" ] && { echo "!! renderer.js не найден. Положите папку рядом с dist/ или укажите путь вручную."; exit 1; }
echo "    target: $TARGET"

echo "[2/4] Копируем плагин в папку plugins (если она есть)..."
PLUGINS_DIR="$(dirname "$(dirname "$TARGET")")/plugins"
if [ -d "$PLUGINS_DIR" ] && [ -f "$PLUGIN_SRC" ]; then
    cp -f "$PLUGIN_SRC" "$PLUGINS_DIR/PettingHand.js" 2>/dev/null || true
    echo "    -> $PLUGINS_DIR/PettingHand.js (необязательно, эффект работает и без этого)"
fi

echo "[3/4] Вшиваем эффект в renderer.js (идемпотентно — один раз)..."
cp "$TARGET" "$TARGET.bak-petting"
python3 - "$TARGET" "$INJECT" <<'PY'
import sys
path, inject = sys.argv[1], sys.argv[2]
marker = b"// PETTING-HAND-INJECT-END"
data = open(path, "rb").read()
inject_data = open(inject, "rb").read()
if marker in data:
    print("    уже вшито, пропускаю")
else:
    data = data + b"\n" + inject_data
    open(path, "wb").write(data)
    print("    вшито (+%d байт)" % len(inject_data))
PY

echo "[4/4] Проверка:"
if grep -q "PETTING-HAND-INJECT-END" "$TARGET"; then echo "    OK: маркер найден в $TARGET"; else echo "    ОШИБКА: маркер не найден"; exit 1; fi

echo
echo "Готово. Теперь перезапустите Discord полностью:"
echo "    pkill -f 'app-.*/Discord'; nohup <путь к Discord> &"
echo "После запуска в логе появится строка (необязательно смотреть):"
echo "    [PettingHand] injected v3: middle-click petting active"
echo
echo "После каждого ОБНОВЛЕНИЯ Vencord нужно повторить шаг [3] (обновление перезаписывает renderer.js):"
echo "    bash $(basename "$SCRIPT_DIR")/install.sh"
