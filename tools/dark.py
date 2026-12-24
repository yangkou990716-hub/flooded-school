# python3 tools/dark.py folder [suffix] : how dark are the pictures? The middle pixel, how much is below 8 and below 14 of 255, and whether the dark has any shape: in how many of 16 x 9 fields the lightness differs by more than 5 levels
import sys,os
from PIL import Image
import numpy as np
a=sys.argv[1]; s=sys.argv[2] if len(sys.argv)>2 else '-night.png'
for f in sorted(os.listdir(a)):
    if not f.endswith(s): continue
    p=np.asarray(Image.open(a+'/'+f).convert('RGB')).astype(float)@[.2126,.7152,.0722]; h,w=p.shape; b=p[:h//9*9,:w//16*16].reshape(9,h//9,16,w//16).transpose(0,2,1,3).reshape(144,-1); d=np.percentile(b,97,1)-np.percentile(b,3,1)
    print(f'{f[:-len(s)]:16s} middle {np.median(p):5.1f}  below 8: {(p<8).mean()*100:4.0f} %  below 14: {(p<14).mean()*100:4.0f} %  fields with shape {(d>5).sum():3d} of 144, empty {(d<2.5).sum():3d}')
