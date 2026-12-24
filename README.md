# Petting Hand (Vencord / Vesktop / патченный Discord)

При нажатии **колёсика мыши** (middle-click) по аватару пользователя в звонке
появляется рука 🤚 и «гладит» аватар (короткая анимация — опускается, ведёт пару раз
вниз-вверх, исчезает).

## Как это устроено

Эффект — не «плагин из настроек» (в этой сборке Vencord список плагинов из папки
`plugins` не подхватывается), а **самодостаточный JS-иньект**, который дописывается
в конец реально загружаемого клиентом файла `renderer.js` (Vencord bundle).
Он не зависит от Vencord API: чистый DOM — слушает `mousedown` (button=1),
находит аватар по цепочке классов/`data-user-id`/img-src, рисует фиксированную руку
поверх окна и анимирует её. Клиент перезапускается — эффект работает.

В `renderer.js` иньект дописывается **ровно один раз** (маркер
`// PETTING-HAND-INJECT-END`, установщик идемпотентный).

## Файлы

| Файл | Зачем |
|---|---|
| `petting-hand-inject.js` | сам эффект (вшивается в `renderer.js`) |
| `PettingHand.js` | «плагин» для папки `plugins` — необязательно, но пусть лежит |
| `install.sh` | установщик на Linux (находит `renderer.js`, делает бэкап, вшивает) |
| `install.ps1` | то же для Windows (PowerShell) |
| `install.bat` | запуск `install.ps1` по двойному клику |

## Установка — Linux

```bash
# 1) перенести папку целиком на другой ПК, например:
scp -r ~/vencord-petting-hand другой-пк:~/vencord-petting-hand

# 2) на том ПК:
bash ~/vencord-petting-hand/install.sh
```

Скрипт сам найдёт `renderer.js` (`~/.config/Vencord/dist`, `~/.config/vesktop/dist`,
flatpak, поиск по `~/.config`), сделает `renderer.js.bak-petting`, скопирует
`PettingHand.js` рядом в `plugins/` (если папка есть) и допишет эффект один раз.

## Установка — Windows

1. Скопируйте папку `vencord-petting-hand` на Windows-ПК (флешка/архив/как угодно).
2. Двойным кликом запустите **`install.bat`** (или в PowerShell:
   `powershell -ExecutionPolicy Bypass -File .\install.ps1`).
3. Скрипт найдёт `renderer.js` в `%APPDATA%\Vencord\dist` (или `vesktop`, или
   поиском по `%APPDATA%`), сделает бэкап и допишет эффект один раз.

## После установки — обязательно

**Полностью перезапустите Discord** (закрыть и запустить заново; «в настройках
плагинов» Petting Hand не появится — это нормально, эффект живёт внутри bundle).

Потом: зайти в звонок → **колёсико по аватару** → рука погладит.

## После обновления Vencord

Обновление перезаписывает `dist/renderer.js` → эффект исчезает. Повторить установку:

- Linux: `bash ~/vencord-petting-hand/install.sh`
- Windows: снова запустить `install.bat`

## Проверка на этой машине (Linux, уже стоит)

В логе запуска Discord (`/tmp/opencode/discord-restart.log`) должно быть:
`[PettingHand] injected v3: middle-click petting active`

## Если не работает

1. Правда ли перезапустили Discord после установки (процесс старый остался)?
2. В `renderer.js` на ПК есть маркер `// PETTING-HAND-INJECT-END`? (установщик скажет)
3. Нажать колёсико **внутри звонка** по самому аватару; если ничего —
   посмотреть `[PettingHand] mid target:` в консоне/логе: покажите строку, подстрою.

## Разработка

Исходник «плагина» как класса Vencord: `PettingHand.plugin.ts` (ссылка, не
используется в текущем способе доставки — рабочий путь — иньект).
