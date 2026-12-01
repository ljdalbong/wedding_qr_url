/* P30: 기존 영어/가이드 버튼용 공통 미디어 재생 서비스.
   외부 엔진은 opaque sandbox에서만 import한다. 선택한 안내 원고만 전달한다.
   엔진 GPL 고지 및 대응 소스 경로는 내장 문서에 보존한다. */
(function(){
"use strict";
const engineHTML="<!doctype html><html><head><meta charset=\"utf-8\"><meta name=\"referrer\" content=\"no-referrer\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' https://esm.sh https://cdn.jsdelivr.net; connect-src https://esm.sh https://cdn.jsdelivr.net; base-uri 'none'; form-action 'none'\"></head><body><script>\n/* SPDX-License-Identifier: GPL-3.0-or-later\n   Spellophone 0.2.1 / eSpeak NG: https://spellophone.spellingcreator.org/project/license\n   Source/build: https://spellophone.spellingcreator.org/project/building\n   https://www.npmjs.com/package/@spelling-creator/spellophone/v/0.2.1\n   https://github.com/espeak-ng/espeak-ng ; https://www.gnu.org/licenses/gpl-3.0.html\n   격리 프로그램: WAV만 생성하며 부모 앱의 저장소에 접근하지 않는다. */\n\"use strict\";\nconst base=\"https://cdn.jsdelivr.net/npm/@spelling-creator/spellophone@0.2.1/\";\nlet engine,encode,port,queue=Promise.resolve(),ko=false;\nasync function init(){\n const api=await import(\"https://esm.sh/@spelling-creator/spellophone@0.2.1/browser\");\n engine=await api.createEspeak({dataUrl:base+\"espeak-ng-data/\",wasmUrl:base+\"wasm/espeak-ng.wasm\",languages:[\"en\"]});\n engine.setVoice(\"en-us\");encode=api.encodeWav;\n}\n// 장문은 350자 이하 단위로 분할하고 PCM을 순서대로 합친다.\nfunction chunks(text){let out=[];while(text.length>350){let i=text.lastIndexOf(\" \",350);if(i<150)i=350;if(i>0&&/[\\uD800-\\uDBFF]/.test(text[i-1]))i--;out.push(text.slice(0,i));text=text.slice(i)}if(text.trim())out.push(text);return out}\nasync function synth(m){if(!m||m.type!==\"synth\"||!Number.isSafeInteger(m.id)||![\"en\",\"ko\"].includes(m.lang)||typeof m.text!==\"string\"||!m.text.trim()||m.text.length>4000)return;\n try{if(m.lang===\"ko\"){if(!ko){await engine.loadLanguages([\"ko\"]);ko=true}engine.setVoice(\"ko\")}else engine.setVoice(\"en-us\");\n let parts=[],rate=0,size=0;for(let part of chunks(m.text)){let r=engine.synthesize(part,{rate:150});if(!r.samples?.length||!r.sampleRate||!r.samples.some(v=>v!==0))throw Error(\"PCM\");if(rate&&rate!==r.sampleRate)throw Error(\"sample rate\");rate=r.sampleRate;let samples=new Int16Array(r.samples);size+=samples.length;if(size>8000000)throw Error(\"length\");parts.push(samples)}\n let pcm=new Int16Array(size),offset=0;for(let p of parts){pcm.set(p,offset);offset+=p.length}let bytes=encode(pcm,rate);let wav=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);port.postMessage({type:\"wav\",id:m.id,wav},[wav]);\n }catch{port.postMessage({type:\"error\",id:m.id})}\n}\n// 부모 Window와 운영 출처를 확인하고 MessageChannel을 1회 연결한다.\naddEventListener(\"message\",e=>{if(port||e.source!==parent||e.origin!==\"https://ljdalbong.github.io\"||e.data?.type!==\"hawaii-voice-connect\"||e.ports.length!==1)return;port=e.ports[0];port.onmessage=ev=>{queue=queue.then(()=>synth(ev.data)).catch(()=>{})};init().then(()=>port.postMessage({type:\"ready\"})).catch(()=>port.postMessage({type:\"init-error\"}))});\naddEventListener(\"pagehide\",()=>{try{engine?.dispose()}catch{}});\n</script></body></html>";
let frame=null,port=null,ready=null,initReject=null,initTimer=0,seq=0,epoch=0,active=null,url=null,media=null;
const jobs=new Map(),pending=new Map(),cache=new Map();let bytes=0;
function release(){if(media){media.onplaying=media.onended=media.onerror=null;media.pause();media.loop=false;media.removeAttribute("src");media.load()}if(url){URL.revokeObjectURL(url);url=null}}
function stop(){let prev=active;active=null;release();prev?.status?.("stopped")}
// 오류 시 연결만 초기화하고 현재 재생 요청의 오류 콜백은 보존한다.
function resetEngine(){epoch++;clearTimeout(initTimer);if(initReject)initReject(Error("voice closed"));initReject=null;for(let j of jobs.values()){clearTimeout(j.timer);j.reject(Error("voice closed"))}jobs.clear();pending.clear();cache.clear();bytes=0;port?.close();port=null;frame?.remove();frame=null;ready=null}
function destroy(){stop();resetEngine()}
function prepare(){if(ready)return ready;
 ready=new Promise((resolve,reject)=>{initReject=reject;const ch=new MessageChannel(),f=document.createElement("iframe");port=ch.port1;frame=f;f.hidden=true;f.title="음성 합성";f.setAttribute("aria-hidden","true");f.setAttribute("sandbox","allow-scripts");f.setAttribute("referrerpolicy","no-referrer");f.srcdoc=engineHTML;
 const fail=()=>{if(frame!==f)return;reject(Error("engine initialization"));resetEngine()};
 initTimer=setTimeout(fail,30000);
 port.onmessage=e=>{if(frame!==f)return;const m=e.data;if(m?.type==="ready"){clearTimeout(initTimer);initReject=null;resolve();return}if(m?.type==="init-error"){fail();return}const j=jobs.get(m?.id);if(!j)return;clearTimeout(j.timer);jobs.delete(m.id);if(m.type==="wav"&&m.wav instanceof ArrayBuffer&&m.wav.byteLength>44&&m.wav.byteLength<=16000100)j.resolve(new Blob([m.wav],{type:"audio/wav"}));else j.reject(Error("synthesis"))};
 f.addEventListener("load",()=>{if(frame!==f)return;try{f.contentWindow.postMessage({type:"hawaii-voice-connect"},"*",[ch.port2])}catch{fail()}},{once:true});document.body.append(f)
 });return ready
}
function key(text,lang){return lang+"\n"+text}
function remember(k,blob){if(blob.size>12000000)return;while(cache.size&&(cache.size>=8||bytes+blob.size>12000000)){let old=cache.keys().next().value;bytes-=cache.get(old).size;cache.delete(old)}cache.set(k,blob);bytes+=blob.size}
function generate(text,lang){if(typeof text!=="string"||!text.trim()||text.length>4000||!["en","ko"].includes(lang))return Promise.reject(Error("text"));const k=key(text,lang);if(cache.has(k))return Promise.resolve(cache.get(k));if(pending.has(k))return pending.get(k);
 const generation=epoch;const p=prepare().then(()=>new Promise((resolve,reject)=>{if(generation!==epoch||!port){reject(Error("voice closed"));return}const id=++seq;let timer=setTimeout(()=>{jobs.delete(id);reject(Error("synthesis timeout"));resetEngine()},30000);jobs.set(id,{resolve,reject,timer});try{port.postMessage({type:"synth",id,text,lang})}catch(e){clearTimeout(timer);jobs.delete(id);reject(e)}})).then(blob=>{if(generation!==epoch)throw Error("voice closed");remember(k,blob);return blob});
 pending.set(k,p);p.then(()=>{if(pending.get(k)===p)pending.delete(k)},()=>{if(pending.get(k)===p)pending.delete(k)});return p
}
function warm(text,lang="en"){return generate(text,lang).catch(()=>null)}
function getMedia(){if(!media){media=document.createElement("audio");media.preload="auto";media.setAttribute("playsinline","");media.hidden=true;document.body.append(media)}return media}
// 최초 비동기 합성 중에는 같은 미디어 요소를 클릭 이벤트에서 무음 PCM으로 활성화한다.
// 합성 완료 시 실제 WAV로 교체한다. 진단용 소리, 화면, 저장 파일은 추가하지 않는다.
function silence(){let b=new ArrayBuffer(1644),v=new DataView(b),s=(i,t)=>{for(let n=0;n<t.length;n++)v.setUint8(i+n,t.charCodeAt(n))};s(0,"RIFF");v.setUint32(4,1636,true);s(8,"WAVE");s(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,"data");v.setUint32(40,1600,true);return new Blob([b],{type:"audio/wav"})}
function speak(text,lang="en",status=()=>{}){stop();const task={status};active=task;const k=key(text,lang),a=getMedia();function fail(code){if(active!==task)return;active=null;release();status(code)}
 function play(blob){if(active!==task)return;release();url=URL.createObjectURL(blob);a.src=url;a.onplaying=()=>{if(active===task)status("playing")};a.onended=()=>{if(active===task){active=null;release();status("ended")}};a.onerror=()=>fail("error");try{Promise.resolve(a.play()).catch(()=>fail("retry"))}catch{fail("retry")}}
 if(cache.has(k)){play(cache.get(k));return}
 status("loading");try{url=URL.createObjectURL(silence());a.src=url;a.loop=true;Promise.resolve(a.play()).catch(()=>{})}catch{}
 generate(text,lang).then(play,()=>fail("error"))
}
addEventListener("pagehide",destroy);
window.HawaiiVoice={prepare,warm,speak,stop,dispose:destroy};
})();
