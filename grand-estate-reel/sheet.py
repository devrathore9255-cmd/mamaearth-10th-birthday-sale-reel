import glob,sys;from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*.jpg'));c=int(sys.argv[3]) if len(sys.argv)>3 else 6;w=2000//c;h=w*16//9;o=Image.new('RGB',(c*w,-(-len(f)//c)*h))
for i,p in enumerate(f):o.paste(Image.open(p).resize((w,h)),(i%c*w,i//c*h))
o.save(sys.argv[2])
