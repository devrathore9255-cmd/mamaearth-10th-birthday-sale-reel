import glob,numpy as np,soundfile as sf,sherpa_onnx,json
from scipy.signal import resample_poly
m=glob.glob('dl/w/*')[0]; g=lambda p:glob.glob(m+'/'+p)[0]
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=g('*encoder.int8.onnx'),decoder=g('*decoder.int8.onnx'),tokens=g('*tokens.txt'),language='hi',task='transcribe',num_threads=1)
x,sr=sf.read('work/mix_raw.wav'); x=x.mean(1); y=resample_poly(x,1,3).astype('float32')
for a,b in [(27.8,30),(30.5,33.5),(9.5,11.7),(18,20.1),(37.6,39.8),(41.8,44.5),(21.5,23.9)]:
    s=r.create_stream(); s.set_option('max_tokens_per_second','25'); s.accept_waveform(16000,np.pad(y[int(a*16000):int(b*16000)],4000)); r.decode_stream(s); print(a,b,s.result.text)
# word onset hints for offer sync
v,_=sf.read('work/vo_only.wav'); w=480; e=np.sqrt((v[:len(v)//w*w].reshape(-1,w)**2).mean(1))
gaps=[];on=False
for i,q in enumerate(e):
    t=i*.01
    if 27<t<34:
        if q>.03 and not on: gaps.append(round(t,2)); on=True
        if q<.015: on=False
print('onsets',gaps)
