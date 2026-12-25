"""Download the open-licensed Google Fonts used in the video into web/fonts and prepare them for 3D text."""
import os, urllib.request
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.ttLib.removeOverlaps import removeOverlaps
BASE='https://raw.githubusercontent.com/google/fonts/main/ofl/'
F={'Fredoka':'fredoka/Fredoka%5Bwdth,wght%5D.ttf','JosefinSans':'josefinsans/JosefinSans%5Bwght%5D.ttf','Lora-Italic':'lora/Lora-Italic%5Bwght%5D.ttf',
 'Raleway':'raleway/Raleway%5Bwght%5D.ttf','Raleway-Italic':'raleway/Raleway-Italic%5Bwght%5D.ttf','Caprasimo-Regular':'caprasimo/Caprasimo-Regular.ttf',
 'Chango-Regular':'chango/Chango-Regular.ttf','BowlbyOneSC-Regular':'bowlbyonesc/BowlbyOneSC-Regular.ttf','Baloo2':'baloo2/Baloo2%5Bwght%5D.ttf',
 'Dosis':'dosis/Dosis%5Bwght%5D.ttf','Nunito':'nunito/Nunito%5Bwght%5D.ttf','Gorditas-Bold':'gorditas/Gorditas-Bold.ttf'}
D='web/fonts'; os.makedirs(D,exist_ok=True)
for n,u in F.items(): urllib.request.urlretrieve(BASE+u,f'{D}/{n}.ttf')
# fixed weights for the 3D text
for n,w in (('Ral900',900),('Ral800',800)):
    f=instancer.instantiateVariableFont(TTFont(f'{D}/Raleway.ttf'),{'wght':w}); removeOverlaps(f); f.save(f'{D}/{n}.ttf')
# Raleway defaults to old-style digits: point 0-9 at the lining digits
for n in ('Ral900','Ral800','Raleway'):
    f=TTFont(f'{D}/{n}.ttf'); m={}; g=f['GSUB'].table
    for fr in g.FeatureList.FeatureRecord:
        if fr.FeatureTag=='lnum':
            for li in fr.Feature.LookupListIndex:
                for st in g.LookupList.Lookup[li].SubTable:
                    st=getattr(st,'ExtSubTable',st)
                    if hasattr(st,'mapping'): m.update(st.mapping)
    for t in f['cmap'].tables:
        for d in range(48,58):
            if t.cmap.get(d) in m: t.cmap[d]=m[t.cmap[d]]
    f.save(f'{D}/{n}.ttf')
print('fonts ready')
