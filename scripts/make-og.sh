#!/usr/bin/env bash
# Generates 1200x630 Open Graph preview cards (photo + name + page subtitle) into public/og/.
# Messengers (Telegram/WhatsApp/VK) show these when a page link is shared.
# Usage: scripts/make-og.sh   (needs ImageMagick 7 + uv; fetches brand fonts into $FONT_DIR once)
set -euo pipefail
cd "$(dirname "$0")/.."

FONT_DIR=${FONT_DIR:-/tmp/ogfonts}
mkdir -p "$FONT_DIR" public/og
[[ -f $FONT_DIR/Piazzolla.ttf ]] || curl -sSL -o "$FONT_DIR/Piazzolla.ttf" \
  'https://github.com/google/fonts/raw/main/ofl/piazzolla/Piazzolla%5Bopsz,wght%5D.ttf'
[[ -f $FONT_DIR/Golos.ttf ]] || curl -sSL -o "$FONT_DIR/Golos.ttf" \
  'https://github.com/google/fonts/raw/main/ofl/golostext/GolosText%5Bwght%5D.ttf'
# ImageMagick renders variable fonts at their default (thinnest) instance, so pin static weights
[[ -f $FONT_DIR/Piazzolla-500.ttf ]] || uvx --from fonttools fonttools varLib.instancer \
  "$FONT_DIR/Piazzolla.ttf" wght=500 opsz=30 -o "$FONT_DIR/Piazzolla-500.ttf" -q
[[ -f $FONT_DIR/Golos-500.ttf ]] || uvx --from fonttools fonttools varLib.instancer \
  "$FONT_DIR/Golos.ttf" wght=500 -o "$FONT_DIR/Golos-500.ttf" -q
SERIF=$FONT_DIR/Piazzolla-500.ttf
SANS=$FONT_DIR/Golos-500.ttf

# Palette mirrors :root in public/styles.css
BG='#FAF8F5'; INK='#22302B'; PINE_DEEP='#223B32'; APRICOT='#D9A375'; MUTED='#64716A'

# slug|subtitle — slug "home" is the root page
PAGES=(
  'home|Вернуть себе опору, ясность и право на свои чувства'
  'obo-mne|Образование, подход и документы'
  'ceny|Форматы работы и стоимость. Знакомство 20 минут — бесплатно'
  'voprosy|Ответы на частые вопросы о терапии'
  'geshtalt-terapevt-voronezh|Гештальт-терапия в Воронеже: очно и онлайн'
  'pishchevoe-povedenie|Психология пищевого поведения'
)

for entry in "${PAGES[@]}"; do
  slug=${entry%%|*}; subtitle=${entry#*|}
  magick -size 1200x630 "xc:$BG" \
    \( public/src/main.jpeg -resize 420x630^ -gravity center -extent 420x630 \) \
    -gravity northwest -geometry +0+0 -composite \
    -fill "$APRICOT" -draw 'rectangle 488,150 528,153' \
    -font "$SANS" -pointsize 22 -fill "$PINE_DEEP" -kerning 2 \
    -annotate +544+138 'ПСИХОЛОГ · ГЕШТАЛЬТ-ТЕРАПЕВТ' \
    -kerning 0 -font "$SERIF" -pointsize 62 -fill "$INK" \
    -annotate +486+190 'Анастасия' -annotate +486+262 'Мацульская' \
    \( -size 640x170 -background none -font "$SERIF" -pointsize 34 -fill "$PINE_DEEP" \
       -interline-spacing 4 "caption:$subtitle" \) \
    -gravity northwest -geometry +488+372 -composite \
    -font "$SANS" -pointsize 22 -fill "$MUTED" \
    -annotate +488+560 'matsulskaya.ru  ·  онлайн по всему миру и очно в Воронеже' \
    -quality 85 -strip "public/og/$slug.jpg"
  echo "public/og/$slug.jpg"
done
