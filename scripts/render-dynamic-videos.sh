#!/usr/bin/env bash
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

mkdir -p public/videos dist/videos

for S in "${SERVICES[@]}"; do
  echo "🎬 Rendering dynamic motion video: $S..."
  ffmpeg -y -loop 1 -i "public/images/${S}.jpg" \
    -filter_complex "
      [0:v]scale=2560:1440,
      zoompan=z='1.04+0.07*sin(2*3.14159*on/120)':x='(iw-iw/zoom)/2+90*sin(2*3.14159*on/120)':y='(ih-ih/zoom)/2+45*cos(2*3.14159*on/120)':d=120:s=1920x1080:fps=30[bg];
      color=c=0xc6a477@0.28:s=300x1080:d=4[light];
      [light]boxblur=50:50[glow];
      [bg][glow]overlay=x='-300+mod(t*650\,2500)':y=0:shortest=1[v1];
      [v1]noise=alls=6:allf=t+u[out]
    " \
    -map "[out]" -t 4 -c:v libx264 -preset veryfast -pix_fmt yuv420p -movflags +faststart "public/videos/${S}.mp4"
  
  cp "public/videos/${S}.mp4" "dist/videos/${S}.mp4"
  echo "✅ Completed $S"
done

echo "🎉 All 10 dynamic salon motion videos rendered successfully!"
