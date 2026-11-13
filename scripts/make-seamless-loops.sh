#!/bin/bash
set -e

SERVICES=(
  "service-haircut"
  "service-creativedirector"
  "service-balayage"
  "service-treatment"
  "service-facial"
  "service-massage"
  "service-pedicure"
  "service-mens"
  "service-detan"
  "service-waxing"
)

mkdir -p /tmp/bhumika_loops
mkdir -p dist/videos

for s in "${SERVICES[@]}"; do
  echo "Processing $s..."
  ffmpeg -y -i "public/videos/${s}.mp4" -filter_complex "[0:v]reverse[r];[0:v][r]concat=n=2:v=1[v]" -map "[v]" -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p "/tmp/bhumika_loops/${s}.mp4"
  mv "/tmp/bhumika_loops/${s}.mp4" "public/videos/${s}.mp4"
  cp "public/videos/${s}.mp4" "dist/videos/${s}.mp4"
done

echo "✅ All 10 seamless video loops created successfully!"
