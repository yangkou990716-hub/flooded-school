# python3 tools/same.py folderA folderB [suffix] : how far two sets of pictures of the same cameras are apart, in levels of 255
import sys,os
from PIL import Image
import numpy as np
a,b=sys.argv[1:3]; s=sys.argv[3] if len(sys.argv)>3 else '-day.png'; bad=0
for f in sorted(os.listdir(a)):
    if not f.endswith(s) or not os.path.exists(b+'/'+f): continue
    d=np.abs(np.asarray(Image.open(a+'/'+f).convert('RGB')).astype(int)-np.asarray(Image.open(b+'/'+f).convert('RGB')).astype(int)); bad+=d.max()>0
    print(f'{f:30s} most {d.max():3d}  mean {d.mean():.4f}  over 2: {(d.max(2)>2).mean()*100:.3f} %')
print('different:',bad)
