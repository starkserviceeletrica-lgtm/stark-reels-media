#!/usr/bin/env python3
"""Voz em UM pedido só: gera a narração inteira numa chamada do Gemini, acha o início de cada fala com o Whisper
e corta em lines/lNN.wav. Depois rode gen_audio.py normalmente (ele pula as falas que já existem).
uso: python3 gen_audio_unico.py spec.json build/pasta
Motivo: o gen_audio.py gasta 1 pedido por fala (9 por vídeo) e a cota grátis é de poucos pedidos por dia; aqui é 1 por vídeo."""
import json,sys,os,re,base64,subprocess,wave,unicodedata,difflib
import numpy as np,soundfile as sf,librosa
spec=json.load(open(sys.argv[1]));out=sys.argv[2];os.makedirs(out+'/lines',exist_ok=True)
MODEL=spec.get('model','gemini-3.1-flash-tts-preview');VOICE=spec.get('voice','Orus');SR=24000;L=spec['lines']
def norm(w): return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',w.lower()).encode('ascii','ignore').decode())
style=L[0]['style']
texto=' '.join(l.get('spoken',l['text']) for l in L)
raw=out+'/unico.wav'
if not os.path.exists(raw):
    body={"contents":[{"parts":[{"text":f"{style} {texto}"}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":VOICE}}}}}
    open(out+'/req.json','w').write(json.dumps(body))
    r=subprocess.run(['curl','-sS','-m','180','-X','POST',f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent','-H','Content-Type: application/json','-d','@'+out+'/req.json'],capture_output=True,text=True)
    try:
        b=base64.b64decode(json.loads(r.stdout)['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    except Exception:
        raise SystemExit('FALHOU o pedido de voz: '+r.stdout[:400])
    if b[:4]==b'RIFF': open(raw,'wb').write(b)
    else:
        w=wave.open(raw,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(b);w.close()
y,sr=sf.read(raw);y=y.astype(np.float32)
if y.ndim>1:y=y.mean(1)
from faster_whisper import WhisperModel
os.environ['HF_HUB_DISABLE_XET']='1'
wm=WhisperModel('small',device='cpu',compute_type='int8')
y16=librosa.resample(y,orig_sr=sr,target_sr=16000);seg,_=wm.transcribe(y16,language='pt',word_timestamps=True)
DIG={'1':'um','2':'dois','3':'tres','4':'quatro','5':'cinco'}
ws=[(DIG.get(norm(w.word),norm(w.word)),w.start) for s in seg for w in s.words]
starts=[];pos=0
def acha(tgt,pos):
    best=None;bs=0
    for k in range(pos,len(ws)):
        cand='';m=k
        while m<len(ws) and len(cand)<len(tgt): cand+=ws[m][0];m+=1
        sc=difflib.SequenceMatcher(None,cand[:len(tgt)],tgt).ratio()
        if sc>bs: bs=sc;best=k
        if sc>=0.85: best=k;break
    return best,bs
for i,l in enumerate(L):
    pal=l.get('spoken',l['text']).split()
    for n in (3,2):   # com 2 palavras quando a 3a é número (o Whisper escreve "220" em vez de "duzentos e vinte")
        tgt=''.join(norm(x) for x in pal[:n]);best,bs=acha(tgt,pos)
        if best is not None and bs>=0.7: break
    if best is None or bs<0.7: raise SystemExit(f'não achei o começo da fala {i}: {tgt} (melhor {bs:.2f}) palavras: {[w for w,_ in ws[:12]]}')
    starts.append(ws[best][1]);pos=best+1
print('inícios (s):',[round(s,2) for s in starts])
ends=[max(0,s-0.06) for s in starts[1:]]+[len(y)/sr]
begs=[max(0,starts[0]-0.1)]+ends[:-1]
for i,(a,b) in enumerate(zip(begs,ends)):
    sf.write(f'{out}/lines/l{i:02d}.wav',y[int(a*sr):int(b*sr)],sr)
print('falas cortadas:',len(L))
