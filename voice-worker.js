// Runs the Kokoro speech model on the phone itself. Free, private, no account. Downloads about 90 MB the first time.
let tts;
onmessage=async({data:m})=>{try{
  if(m.load){const{KokoroTTS}=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js');
    tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm',progress_callback:p=>{if(p.status==='progress'&&p.total>5e6)postMessage({pct:p.loaded/p.total})}});postMessage({ready:true})}
  else{const t=performance.now(),a=await tts.generate(m.text,{voice:m.voice}),f=a.audio,r=a.sampling_rate,b=new DataView(new ArrayBuffer(44+f.length*2)),w=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt()));
    w(0,'RIFF');b.setUint32(4,36+f.length*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,r,true);b.setUint32(28,r*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,f.length*2,true);
    for(let i=0;i<f.length;i++)b.setInt16(44+i*2,Math.max(-1,Math.min(1,f[i]))*32767,true);postMessage({id:m.id,wav:b.buffer,secs:f.length/r,took:(performance.now()-t)/1000},[b.buffer])}
}catch(e){postMessage({id:m.id,err:String(e&&e.message||e)})}};
