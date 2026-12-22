import sys,time,subprocess,os
import numpy as np, soundfile as sf
which=sys.argv[1];os.makedirs('out',exist_ok=True)
T=["Look up at the top corner of this building, the fourth floor. That's one of the most important rooms in American crime fiction. In the late 1920s, a man named Dashiell Hammett lived in it. He was thin, and handsome, and he had tuberculosis, and he drank too much.",
"He'd been a real private detective, for the Pinkertons, which was the biggest agency in the country. He'd followed people, and guarded people, and sat outside in the rain. Then he got too ill to do it, and he had a wife and two little girls to feed. So he started writing it down.",
"And in this apartment, in 1928 or so, at a desk by the window, he wrote a novel called The Maltese Falcon."]
STYLE="A warm, wry storyteller walking beside a friend. Relaxed and conversational, unhurried, with natural pauses, a little amusement, and real feeling. Not an announcer."
DESIGN="A warm, slightly husky American man in his late forties, low and relaxed, a natural storyteller with a dry sense of humor, talking to a friend as they walk. Intimate, unhurried, expressive, never like an announcer or an advert."
def save(name,parts,sr,t0):
    x=np.concatenate([np.concatenate([np.asarray(p,dtype=np.float32).squeeze(),np.zeros(int(.35*sr),np.float32)]) for p in parts]);sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','t.wav','-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','24000','-b:a','96k',f'out/{name}.mp3'],check=True)
    print('RESULT',name,'audio %.1fs'%(len(x)/sr),'took %.0fs'%(time.time()-t0),'ratio %.1f'%((time.time()-t0)/(len(x)/sr)),flush=True)
import torch;torch.manual_seed(7);torch.set_num_threads(4)
if which.startswith('qwen'):
    from qwen_tts import Qwen3TTSModel
    kind='VoiceDesign' if which=='qwen-design' else 'CustomVoice'
    m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-'+kind,device_map='cpu',dtype=torch.float32)
    t=time.time()
    if kind=='VoiceDesign':w,sr=zip(*[m.generate_voice_design(text=' '.join(T),language='English',instruct=DESIGN)])
    else:w,sr=zip(*[m.generate_custom_voice(text=x,language='English',speaker=which.split('-')[1].capitalize(),instruct=STYLE) for x in T])
    save(which,[a[0] for a in w],sr[0],t)
else:
    from chatterbox.tts import ChatterboxTTS
    m=ChatterboxTTS.from_pretrained(device='cpu');t=time.time();save('chatterbox',[m.generate(x,exaggeration=.6,cfg_weight=.4).cpu().numpy() for x in T],m.sr,t)
