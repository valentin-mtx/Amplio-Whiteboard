import {InferenceEngine, preprocessStrokes, decodeToTokenArray, repairLatex,isCompleteExpression} from './core.js'
const file=name=>new URL(name,import.meta.url).href
// ink-on keeps the model files it loaded in IndexedDB (math-handwrite-models, store onnx-models, key = URL of the file).
// Amplio's « Importer le modèle » (math.js, modelImport) writes there too, for a build shipped without the model.
const stored=url=>new Promise(done=>{
 const r=indexedDB.open('math-handwrite-models',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('onnx-models')
 r.onerror=()=>done(null)
 r.onsuccess=()=>{try{const q=r.result.transaction('onnx-models').objectStore('onnx-models').get(url);q.onsuccess=()=>done(q.result??null);q.onerror=()=>done(null)}catch{done(null)}}
})
async function vocabulary(){
 const url=file('vocab.json'),res=await fetch(url).catch(()=>null)
 if(res?.ok)return res.json()
 const kept=await stored(url)
 if(!kept)throw Error('model-missing')
 return JSON.parse(new TextDecoder().decode(kept))
}
let vocab,engine
self.onmessage=async({data:{strokes,context}})=>{
 try{
 if(!engine){
 vocab=await vocabulary()
 engine=new InferenceEngine({encoderUrl:file('encoder_int8.onnx'),decoderUrl:file('decoder_int8.onnx'),beamWidth:4,maxDecodeSteps:72})
 const beam=engine.beamDecode.bind(engine)
 engine.beamDecode=async(...args)=>{
 const list=await beam(...args)
 engine.choices=list.map(({ids,logProb})=>{
 const t=repairLatex(decodeToTokenArray(ids,vocab))
 return {tex:t.join(' '),score:logProb/Math.max(1,ids.length),complete:isCompleteExpression(t),letters:[...new Set(t.filter(s=>/^[a-zA-Z]$/.test(s)))]}
 })
 return list
 }
 }
 let result=await engine.recognize(preprocessStrokes(strokes),vocab)
 const choices=engine.choices||[]
 for(const item of choices){
 item.score+=Math.min(.04,.02*item.letters.filter(c=>context.includes(c)).length)
 if(!item.complete)item.score-=.15
 }
 choices.sort((a,b)=>b.score-a.score)
 self.postMessage({options:[...new Set([...choices.map(c=>c.tex),result.latex].filter(Boolean))]})
 }catch(e){self.postMessage({error:String(e.message||e)})}
}
