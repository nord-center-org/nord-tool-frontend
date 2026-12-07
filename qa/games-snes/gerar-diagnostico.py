"""Cartucho de diagnóstico original; somente dados e código 65C816 próprios."""
from pathlib import Path
import struct

def montador(hi=False, sram=False):
    rom = bytearray([0xff]) * (65536 if hi else 32768)
    base = 0x8000 if hi else 0
    header = 0xffc0 if hi else 0x7fc0
    def lda(v): return bytes([0xa9,v])
    def sta(a): return bytes([0x8d,a&255,a>>8])
    def cor(lo,hi):
        return lda(0)+sta(0x2121)+lda(lo)+sta(0x2122)+lda(hi)+sta(0x2122)
    inicializar = bytes([0x78,0x18,0xfb,0xe2,0x20])+lda(0x80)+sta(0x2100)
    mostrar = lda(0xf)+sta(0x2100)+bytes([0x80,0xfe])
    prog = inicializar+cor(0,0x7c)+mostrar
    if sram:
        vermelho = lda(0x42)+bytes([0x8f,0,0,0x70])+cor(0x1f,0)+mostrar
        prog = inicializar+bytes([0xaf,0,0,0x70,0xd0,len(vermelho)])+vermelho+cor(0,0x7c)+mostrar
    rom[base:base+len(prog)]=prog
    rom[header:header+21]=b'NORDTOOL DIAGNOSTICO'.ljust(21)
    rom[header+21:header+28]=bytes([0x21 if hi else 0x20,2 if sram else 0,6 if hi else 5,1 if sram else 0,1,0,0])
    rom[header+28:header+32]=bytes(4)
    for off in range(header+32,header+64,2): struct.pack_into('<H',rom,off,0x8000)
    checksum=(sum(rom)+510)&0xffff
    struct.pack_into('<HH',rom,header+28,checksum^0xffff,checksum)
    return bytes(rom)
Path('nordtool-diagnostico.sfc').write_bytes(montador())
Path('nordtool-diagnostico.smc').write_bytes(bytes(512)+montador())
Path('nordtool-sram.sfc').write_bytes(montador(sram=True))
Path('nordtool-hirom.sfc').write_bytes(montador(hi=True))
