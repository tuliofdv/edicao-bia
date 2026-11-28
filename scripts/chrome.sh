#!/bin/bash
# acha um Chrome/Chromium já instalado (nuvem do Claude Code tem em /opt/pw-browsers)
for c in /opt/pw-browsers/chromium-*/chrome-linux*/chrome /usr/bin/chromium /usr/bin/chromium-browser /usr/bin/google-chrome; do [ -x "$c" ] && { echo "$c"; exit; }; done
