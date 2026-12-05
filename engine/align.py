# python engine/align.py <episode_dir>  -> words.json [[word,start,end],...] from pN/vo.wav aligned to pN/script.txt (tags in [] ignored)
import sys,re,json,difflib,numpy as np
from faster_whisper import WhisperModel
ep=sys.argv[1];txt=re.sub(r'\[[^\]]*\]|^[A-Z]+:','',open(f'{ep}/script.txt',encoding='utf8').read(),flags=re.M);W=txt.split()
nz=lambda s:re.sub('[^a-z0-9]','',s.lower())
S,_=WhisperModel('base',device='cpu',compute_type='int8').transcribe(f'{ep}/vo.wav',word_timestamps=True,language='tl',beam_size=5,condition_on_previous_text=False)
H=[(nz(w.word),w.start,w.end,w.word) for s in S for w in s.words];open(f'{ep}/heard.txt','w',encoding='utf8').write(' '.join(f'{h[3].strip()}@{h[1]:.2f}' for h in H))
st=[None]*len(W);en=[None]*len(W);n=0
for a,b,k in difflib.SequenceMatcher(None,[nz(w) for w in W],[h[0] for h in H],autojunk=False).get_matching_blocks():
    for j in range(k): st[a+j]=H[b+j][1];en[a+j]=H[b+j][2];n+=1
kn=[i for i,v in enumerate(st) if v is not None];s=np.interp(range(len(W)),kn,[st[i] for i in kn]);e=np.interp(range(len(W)),kn,[en[i] for i in kn])
for i in range(len(W)):
    if st[i] is None: e[i]=min(e[i],s[i+1] if i+1<len(W) else e[i])
json.dump([[w,round(float(a),3),round(float(max(b,a+.08)),3)] for w,a,b in zip(W,s,e)],open(f'{ep}/words.json','w',encoding='utf8'),ensure_ascii=False)
print(f'{n}/{len(W)} matched; heard {len(H)} words')
