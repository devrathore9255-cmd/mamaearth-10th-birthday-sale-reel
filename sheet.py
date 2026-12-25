import sys,glob; from PIL import Image
o=sys.argv[1]; f=sys.argv[2:]; w=int(405); h=720; c=min(5,len(f)); S=Image.new('RGB',(c*w,-(-len(f)//c)*h))
for i,p in enumerate(f): S.paste(Image.open(p).resize((w,h)),(i%c*w,i//c*h))
S.save(o)
