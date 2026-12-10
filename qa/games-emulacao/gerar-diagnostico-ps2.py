"""Original PS2 boot fixture, with generated ISO9660 and MIPS code. No imported assets."""
import struct as s
import sys
from pathlib import Path

def pack(fmt,*args): return s.pack("<"+fmt,*args)
def both16(n): return s.pack("<H",n)+s.pack(">H",n)
def both32(n): return s.pack("<I",n)+s.pack(">I",n)
def imm(op,rt,rs,value): return op<<26 | rs<<21 | rt<<16 | (value&0xffff)
def reg(op, rs, rt, rd, sh, fn): return op<<26 | rs<<21 | rt<<16 | rd<<11 | sh<<6 | fn
def lui(rt,v): return imm(15,rt,0,v)
def ori(rt,rs,v): return imm(13,rt,rs,v)
def addiu(rt,rs,v): return imm(9,rt,rs,v)
def sd(rt,rs,v): return imm(63,rt,rs,v)

# EE bare program. SetGsCrt(interlace=1, NTSC=2, frame=1), then set
# GS background color and enable display with the GS background blend input.
words=[lui(8,0x0010),lui(9,0x72ab),ori(9,9,0x192b),imm(43,9,8,0x0180),
       lui(9,0xf627),ori(9,9,0x61b2),imm(43,9,8,0x0184),
       lui(9,0x12a1),ori(9,9,0x773a),imm(43,9,8,0x0188),
       addiu(4,0,1),addiu(5,0,2),addiu(6,0,1),addiu(3,0,2),0x0c]
def sw(rt,rs,v): return imm(43,rt,rs,v)
def li(rt,w): return [lui(rt,w>>16),ori(rt,rt,w)]
def gs(off,value):
    return [*li(9,value&0xffffffff),sw(9,8,off),*li(9,value>>32),sw(9,8,off+4)]
words += [lui(8,0x1200)]
words += gs(0x00,0xff01) + gs(0x20,3) + gs(0x70,10<<9)
words += gs(0x80,632|(50<<12)|(3<<23)|(2559<<32)|(447<<44))
regs=[(0x1a,1),(0x4c,10<<16),(0x4e,1<<32),(0x40,(639<<16)|(447<<48)),(0x18,0),
      (0x47,0),(0x00,6),(0x01,0x00e09020),(0x05,0),(0x05,(640*16)|((448*16)<<16))]
gif=pack("QQ",len(regs)|(1<<15)|(1<<60),0xe)+b"".join(pack("QQ",v,k) for k,v in regs)
words += [*li(8,0x1000a000),*li(9,0x00100400),sw(9,8,0x10),addiu(9,0,len(regs)+1),sw(9,8,0x20),
          addiu(9,0,0x101),sw(9,8,0),imm(4,0,0,-1),0]
if "--estado" in sys.argv:
    # Incrementa um contador em RAM uma vez por VBlank; ler o mesmo contador
    # nos ZIPs antes/depois de carregar prova retrocesso real do emulador.
    words=words[:-2]+[lui(8,0x1200),lui(10,0x0010),addiu(11,0,0),
        imm(35,9,8,0x1000),imm(12,9,9,8),imm(4,0,9,-3),0,
        addiu(9,0,8),sw(9,8,0x1000),addiu(11,11,1),sw(11,10,0x250),imm(4,0,0,-9),0]
code=pack("I"*len(words),*words).ljust(0x400,b"\0")+gif
vaddr=0x00100000
eh=b"\x7fELF\x01\x01\x01"+bytes(9)+pack("HHIIII I HHHHHH",2,8,1,vaddr,52,0,0x20920001,52,32,1,40,0,0)
ph=pack("IIIIIIII",1,0x1000,vaddr,vaddr,len(code),len(code),5,0x1000)
elf=(eh+ph).ljust(0x1000,b"\x00")+code
cnf=b"BOOT2 = cdrom0:\\NORD_000.01;1\r\nVER = 1.00\r\nVMODE = NTSC\r\n"
sector_size=2048
count=32
iso=bytearray(sector_size*count)
def sector(n,data):
    assert len(data)<=sector_size
    iso[n*sector_size:n*sector_size+len(data)]=data
def record(name,lba,size,is_dir=False):
    length=33+len(name)+(len(name)%2==0)
    return (bytes([length,0])+both32(lba)+both32(size)+bytes([126,12,6,0,0,0,0,2 if is_dir else 0,0,0])
            +both16(1)+bytes([len(name)])+name+bytes(len(name)%2==0))
pvd=bytearray(sector_size)
pvd[:7]=b"\x01CD001\x01"
pvd[8:40]=b"NORDTOOL".ljust(32)
pvd[40:72]=b"NORDTOOL_BOOT_DIAGNOSTIC".ljust(32)
pvd[80:88]=both32(count)
pvd[120:124]=both16(1)
pvd[124:128]=both16(1)
pvd[128:132]=both16(sector_size)
pvd[132:140]=both32(10)
pvd[140:144]=pack("I",18)
pvd[148:152]=s.pack(">I",19)
pvd[156:190]=record(b"\0",20,sector_size,True)
for start,end in [(190,318),(318,446),(446,574),(574,702),(702,739),(739,776),(776,813)]:
    pvd[start:end]=b" "*(end-start)
for off in (813,830,847,864):
    pvd[off:off+17]=b"2026120600000000\x00"
pvd[881]=1
sector(16,pvd)
sector(17,b"\xffCD001\x01")
sector(18,pack("BBIHBB",1,0,20,1,0,0))
sector(19,s.pack(">BBIHBB",1,0,20,1,0,0))
sector(20,record(b"\0",20,sector_size,True)+record(b"\1",20,sector_size,True)+record(b"NORD_000.01;1",22,len(elf))+record(b"SYSTEM.CNF;1",21,len(cnf)))
sector(21,cnf)
iso[22*sector_size:22*sector_size+len(elf)]=elf
Path("nordtool-state-diagnostic.iso" if "--estado" in sys.argv else "nordtool-color-diagnostic.iso").write_bytes(iso)
