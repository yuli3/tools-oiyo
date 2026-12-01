import json, os, subprocess, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
S=os.path.dirname(os.path.abspath(__file__))
W,H=1920,1080
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
f=lambda p,s: ImageFont.truetype(p,s)
NAVY=(13,27,42); ACC=(38,132,255)
def wrap(d,text,font,maxw):
    words=text.split(); lines=[]; cur=''
    for w in words:
        t=(cur+' '+w).strip()
        if d.textlength(t,font=font)<=maxw: cur=t
        else: lines.append(cur); cur=w
    if cur: lines.append(cur)
    return lines
def caption(d,text,y0,y1):
    for size in (40,36,32,28):
        font=f(R,size); lines=wrap(d,text,font,W-200)
        if len(lines)*size*1.35<=y1-y0-20: break
    lh=int(size*1.35); y=y0+(y1-y0-len(lines)*lh)//2
    for l in lines:
        d.text(((W-d.textlength(l,font=font))//2,y),l,font=font,fill=(255,255,255)); y+=lh
def frame(sc,n,total):
    im=Image.new('RGB',(W,H),NAVY); d=ImageDraw.Draw(im)
    if 'shot' in sc:
        sh=Image.open(f'{S}/shots/{sc["shot"]}').convert('RGB')
        hh=round(sh.height*W/sh.width); sh=sh.resize((W,hh),Image.LANCZOS); im.paste(sh,(0,0))
        d.rectangle([0,hh,W,hh+6],fill=ACC)
        caption(d,sc['text'],hh+6,H)
    elif sc['card']=='problem':
        d.text((120,150),'DueDesk',font=f(B,120),fill=(255,255,255))
        d.text((124,300),"Every client's statutory filing deadline, as Jira work",font=f(R,48),fill=(160,200,255))
        rows=[('Japan','2 months after year end'),('United Kingdom','9 months  ·  9 months and 1 day  ·  12 months'),('United States','15th day of the 3rd or 4th month'),('France','6 months to approve, then 1 or 2 months to file'),('South Korea','end of the 3rd month, then the 4th')]
        y=430
        for a,b in rows:
            d.text((124,y),a,font=f(B,38),fill=(255,255,255)); d.text((560,y),b,font=f(R,38),fill=(200,215,235)); y+=68
        d.rectangle([0,830,W,836],fill=ACC); caption(d,sc['text'],836,H)
    else:
        d.text((120,300),'DueDesk',font=f(B,150),fill=(255,255,255))
        d.text((126,490),"Every client's statutory filing deadline, as Jira work",font=f(R,54),fill=(160,200,255))
        d.text((126,640),'Forge  ·  Jira project page  ·  Rovo agent  ·  MCP tools  ·  daily trigger',font=f(R,36),fill=(200,215,235))
        d.text((126,710),'Japan  ·  United Kingdom  ·  United States  ·  France  ·  South Korea',font=f(R,36),fill=(200,215,235))
        d.text((126,880),'Codegeist 2026  ·  built by OIYO',font=f(R,30),fill=(140,160,190))
    p=f'{S}/frames/{sc["id"]}.png'; im.save(p); return p
os.makedirs(f'{S}/frames',exist_ok=True); os.makedirs(f'{S}/parts',exist_ok=True)
scenes=json.load(open(f'{S}/scenes.json')); parts=[]
for i,sc in enumerate(scenes):
    p=frame(sc,i,len(scenes)); a=f'{S}/audio/{sc["id"]}.m4a'; out=f'{S}/parts/{sc["id"]}.mp4'
    if os.path.exists(a):
        dur=float(subprocess.check_output(['ffprobe','-v','0','-show_entries','format=duration','-of','csv=p=0',a]))+0.7
        ain=['-i',a]
    else:
        dur=max(3.5,len(sc['text'].split())/2.4+1.0); ain=['-f','lavfi','-i','anullsrc=r=44100:cl=stereo']
    subprocess.check_call(['ffmpeg','-y','-v','error','-loop','1','-i',p,*ain,'-t',f'{dur:.2f}','-vf',f'fade=t=in:st=0:d=0.3,format=yuv420p','-af','apad','-c:v','libx264','-preset','medium','-crf','20','-r','30','-c:a','aac','-ar','44100','-ac','2','-b:a','160k',out])
    parts.append(out)
open(f'{S}/list.txt','w').write(''.join(f"file '{p}'\n" for p in parts))
subprocess.check_call(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',f'{S}/list.txt','-c','copy','-movflags','+faststart',sys.argv[1]])
print(subprocess.check_output(['ffprobe','-v','0','-show_entries','format=duration,size','-of','csv=p=0',sys.argv[1]]).decode())
