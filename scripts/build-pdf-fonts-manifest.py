import json,os
from fontTools.ttLib import TTFont
D='web/assets/fonts/noto'
F={'latin':('NotoSans',['normal','bold','italic','bolditalic'],False),
   'arabic':('NotoSansArabic',['normal','bold'],True),
   'hebrew':('NotoSansHebrew',['normal','bold'],True),
   'devanagari':('NotoSansDevanagari',['normal','bold'],False),
   # Sous-ensemble de Noto Sans Thai (U+0E00–0E7F) : thaï, mis en forme par HarfBuzz.
   'thai':('NotoSansThai',['normal','bold'],False),
   'sc':('NotoSansSC',['normal'],False),
   # Sous-ensemble de Noto Sans Symbols 2 : ❤ (U+2764) du pied de page.
   'symbols':('NotoSansSymbols2',['normal'],False),'jp':('NotoSansJP',['normal'],False),'kr':('NotoSansKR',['normal'],False)}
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
    # Écriture à mise en forme complexe : glyphes calculés par HarfBuzz (assets/vendor/harfbuzzjs).
    if k in ('devanagari','thai'): out['fonts'][k]['shaper']='harfbuzz'
json.dump(out,open(f'{D}/manifest.json','w'),separators=(',',':'))
print({k:len(v['ranges']) for k,v in out['fonts'].items()}, os.path.getsize(f'{D}/manifest.json'))
