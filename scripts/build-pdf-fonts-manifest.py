import json,os
from fontTools.ttLib import TTFont
D='web/assets/fonts/noto'
F={'latin':('NotoSans',['normal','bold','italic','bolditalic'],False),
   'arabic':('NotoSansArabic',['normal','bold'],True),
   'hebrew':('NotoSansHebrew',['normal','bold'],True),
   'sc':('NotoSansSC',['normal'],False),'jp':('NotoSansJP',['normal'],False),'kr':('NotoSansKR',['normal'],False)}
SUF={'normal':'Regular','bold':'Bold','italic':'Italic','bolditalic':'BoldItalic'}
out={'license':'OFL-1.1 (OFL.txt)','fonts':{}}
for k,(base,styles,rtl) in F.items():
    cps=sorted(TTFont(f'{D}/{base}-Regular.ttf').getBestCmap())
    r=[];s=p=None
    for c in cps:
        if s is None: s=p=c
        elif c==p+1: p=c
        else: r.append([s,p]); s=p=c
    r.append([s,p])
    out['fonts'][k]={'files':{st:f'{base}-{SUF[st]}.ttf' for st in styles},'rtl':rtl,'ranges':r}
json.dump(out,open(f'{D}/manifest.json','w'),separators=(',',':'))
print({k:len(v['ranges']) for k,v in out['fonts'].items()}, os.path.getsize(f'{D}/manifest.json'))
