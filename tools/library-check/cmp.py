# fourteen views of the library. cmp.py shoot <tag> <port>: takes them. cmp.py diff <tag> <tag>: how many points differ (books that drift always do)
import json,os,sys,urllib.request
O=os.environ.get('OUT','/tmp/library-check'); os.makedirs(O,exist_ok=True)
SP={"aisle": [11.5, -0.42, 17.2, 0.02, 0.03], "desk": [12.1, 0.24, 2.5, 1.02, -0.1], "nave": [5.2, -0.42, 12.7, -0.3, 0.08], "lamp": [4.6, -3.6, 14.3, 2.84, -0.12], "deep": [6.6, -3.6, 11.4, 0.35, 0.02], "stairs": [4.6, 2.88, 20.7, -0.02, -0.08], "gallery": [6.4, 2.88, 24.3, 0, -0.04], "last": [5.6, -0.42, 22.9, 2.72, -0.04], "west": [1.25, -0.42, 17.5, -0.03, -0.05], "down": [4.0, -0.42, 13.0, 2.95, -0.55], "bridge": [5.2, -0.42, 12.4, 3.14, 0.05], "float": [4.0, -1.75, 9.0, 0.4, 0.25], "up": [9.1, -3.2, 16.5, 0, 0.2], "top": [9.6, 2.88, 19.4, 0.3, -0.55]}
if sys.argv[1]=='shoot':
    j={"reload":1,"w":640,"h":480,"shots":[{"out":f"{O}/{sys.argv[2]}_{n}.png","p":[v[0],v[1]+1.56,v[2]],"yaw":v[3],"pitch":v[4],"exp":2.2} for n,v in SP.items()]}
    r=urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{sys.argv[3]}/',data=json.dumps(j).encode()),timeout=1200).read().decode(); print('\n'.join(l.split('/')[-1] for l in r.strip().split('\n')))
else:
    from PIL import Image; import numpy as np
    for n in SP:
        a,b=[np.asarray(Image.open(f'{O}/{t}_{n}.png').convert('RGB'),np.int16) for t in sys.argv[2:4]]; d=np.abs(a-b).max(2); print(f'{n:8s} mean {d.mean():.3f}  over 8: {(d>8).mean()*100:.2f}%  over 40: {(d>40).mean()*100:.3f}%')
