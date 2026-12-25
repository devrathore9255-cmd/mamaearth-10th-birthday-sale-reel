import numpy as np, soundfile as sf, sherpa_onnx, glob
from kokoro_onnx import Kokoro
k=Kokoro("dl/kokoro-v1.0.onnx","dl/voices-v1.0.bin")
print([v for v in k.get_voices() if v[0]=='h'])
V=k.voices; a,b=V['hf_alpha'],V['hf_beta']
L={'s1':"हेयर फॉल हो या डल स्किन… ब्यूटी केयर का सॉल्यूशन, अब होगा और भी ईज़ी!",
's2a':"हे! मैं हूँ मामाअर्थ रोज़मेरी एंटी हेयर फॉल शैम्पू।",'s2b':"आपके हेयर केयर रूटीन का, परफेक्ट पार्टनर!",
's3a':"और मैं हूँ, राइस ड्यूई ब्राइट फेस वॉश!",'s3b':"चलो, स्किनकेयर रूटीन को बनाएँ, फ्रेश और फैब्युलस!",
's4a':"और सुनो! मामाअर्थ की टेंथ बर्थडे सेल में, मिल रहा है, बाय वन गेट वन फ्री!",'s4b':"बस यूज़ करो, कूपन कोड, ओ एम जी!",
's5a':"ऑफर सिर्फ, लास्ट ट्वेंटी फोर आवर्स के लिए! तो देर किस बात की?",'s5b':"अभी शॉप करो मामाअर्थ पर… और ब्यूटी केयर का डबल धमाका पाओ!"}
import sys
voices={'alpha':a,'beta':b}
m=glob.glob('dl/w/*')[0]; g=lambda p:glob.glob(m+'/'+p)[0]
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=g('*encoder.int8.onnx'),decoder=g('*decoder.int8.onnx'),tokens=g('*tokens.txt'),language='hi',task='transcribe',num_threads=4)
from scipy.signal import resample_poly
import scipy.fft
for vn,v in voices.items():
  for n,t in L.items():
    x,sr=k.create(t,voice=v,speed=1.0,lang='hi'); sf.write(f'work/{vn}_{n}.wav',x,sr)
    s=r.create_stream(); y=resample_poly(x,2,3); s.accept_waveform(16000,np.pad(y,8000)); r.decode_stream(s)
    f=[]
    for i in range(0,len(x)-1024,512):
        w=x[i:i+1024]
        if np.sqrt((w**2).mean())<.03: continue
        c=scipy.fft.irfft(np.abs(scipy.fft.rfft(w*np.hanning(1024),4096))**2)[:400]; j=50+np.argmax(c[50:400]); f.append(sr/j)
    print(vn,n,round(len(x)/sr,2),'f0 %.0f sd %.0f'%(np.median(f),np.std(f)),s.result.text)
