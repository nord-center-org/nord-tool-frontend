#!/bin/bash
cd /home/user/work/blender
for p in camisaSocial jaqueta moletom polo mangaLonga regata; do blender -b --factory-startup -noaudio -P simular.py -- neutro $p cima sim/$p.obj 50 -0.015 2>&1 | grep -E "VERTS|Error|Traceback" | sed "s/^/$p /"; done
for p in jeans calca bermuda short legging; do blender -b --factory-startup -noaudio -P simular.py -- neutro $p baixo sim/$p.obj 50 -0.01 2>&1 | grep -E "VERTS|Error|Traceback" | sed "s/^/$p /"; done
echo FIM
