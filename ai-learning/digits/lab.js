'use strict';
const $=id=>document.getElementById(id);
const pad=$('pad'),ctx=pad.getContext('2d',{willReadFrequently:true}),pixel=$('pixel').getContext('2d');
let layers, photo=false, generation=0, pointer=null;
function report(message,values){
 const best=values?values.indexOf(Math.max(...values)):-1;
 $('answer').textContent=best<0?'–':best;
 $('status').textContent=message;
 if(!values)pixel.clearRect(0,0,12,12);
 $('scores').innerHTML=Array.from({length:10},(_,i)=>{
  const p=values?100*values[i]:0;
  return '<div class="'+(i===best?'best':'')+'">'+i+'<i><em style="width:'+p+'%"></em></i>'+(values?p.toFixed(1)+'%':'–')+'</div>';
 }).join('');
}
function clearPad(){
 generation++;photo=false;pointer=null;ctx.fillStyle='white';ctx.fillRect(0,0,320,320);
 report(layers?'입력 대기 중':'모델 준비 중');
}
function predict(x){
 for(const [s,w,b] of layers){
  const y=b.slice();
  for(let i=0;i<x.length;i++)for(let j=0;j<y.length;j++)y[j]+=x[i]*s*w[i*y.length+j];
  x=y.length===10?y:y.map(v=>Math.max(0,v));
 }
 const peak=Math.max(...x),exp=x.map(v=>Math.exp(v-peak)),sum=exp.reduce((a,b)=>a+b);
 return exp.map(v=>v/sum);
}
function classify(){
 if(!layers)return;
 const data=ctx.getImageData(0,0,320,320).data;
 const gray=new Float32Array(320*320),edges=[];
 for(let i=0;i<gray.length;i++){
  const j=i*4;
  gray[i]=.299*data[j]+.587*data[j+1]+.114*data[j+2];
  if(i<320||i>=319*320||i%320===0||i%320===319)edges.push(gray[i]);
 }
 const bg=edges.sort((a,b)=>a-b)[edges.length>>1];
 let peak=0;
 for(let i=0;i<gray.length;i++)peak=Math.max(peak,gray[i]=Math.abs(gray[i]-bg));
 let l=320,t=320,r=-1,b=-1,count=0;
 for(let i=0;i<gray.length;i++){
  if(gray[i]<Math.max(22,peak*.27))continue;
  const x=i%320,y=Math.floor(i/320);
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++;
 }
 if(count<50||Math.max(r-l,b-t)<24)return report('숫자를 더 크게 입력하세요');
 const W=r-l+1,H=b-t+1,k=12/Math.max(W,H);
 const w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
 const input=new Array(144).fill(0);
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
  const j=Math.floor((12-h)/2)*12+Math.floor((12-w)/2)+Math.floor((y-t)*h/H)*12+Math.floor((x-l)*w/W);
  input[j]+=Math.max(0,(gray[y*320+x]/peak-.14)/.86)*w*h/(W*H);
 }
 input.forEach((v,i)=>{
  input[i]=Math.min(1,v);
  pixel.fillStyle='rgb('+Array(3).fill(Math.round(255*input[i])).join(',')+')';
  pixel.fillRect(i%12,Math.floor(i/12),1,1);
 });
 const p=predict(input);
 report(Math.max(...p)<.7?'다른 후보도 확인하세요':'가장 높은 점수',p);
}
function show(img){
 clearPad();photo=true;
 const scale=320/Math.max(img.width,img.height),w=img.width*scale,h=img.height*scale;
 // Extend the background into the margins of non-square photos.
 ctx.drawImage(img,0,0,1,1,0,0,320,320);
 ctx.drawImage(img,(320-w)/2,(320-h)/2,w,h);
 classify();
}
$('clear').onclick=clearPad;
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 clearPad();const id=generation;
 if(!['image/jpeg','image/png','image/webp'].includes(f.type))return report('PNG, JPG, WebP를 선택하세요');
 try{
  const img=await createImageBitmap(f);
  if(id===generation)show(img);
  img.close();
 }catch{if(id===generation)report('이미지를 읽을 수 없습니다');}
};
function point(e){
 const rect=pad.getBoundingClientRect();
 return [(e.clientX-rect.left)*320/rect.width,(e.clientY-rect.top)*320/rect.height];
}
pad.onpointerdown=e=>{
 if(pointer!==null||e.button!==0)return;
 if(photo)clearPad();
 generation++;pointer=e.pointerId;pad.setPointerCapture(pointer);
 ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=22;ctx.beginPath();ctx.moveTo(...point(e));
 report('입력 중');
};
pad.onpointermove=e=>{if(pointer===e.pointerId){ctx.lineTo(...point(e));ctx.stroke();}};
pad.onlostpointercapture=e=>{if(pointer===e.pointerId){pointer=null;classify();}};
clearPad();
$('open').disabled=true;
fetch('model.json').then(r=>r.json()).then(model=>{
 layers=model.layers.map(([s,w,b])=>[s,new Int8Array(Uint8Array.from(atob(w),c=>c.charCodeAt(0)).buffer),b]);
 $('open').disabled=false;
 model.samples.forEach((a,i)=>{
  const btn=document.createElement('button');btn.textContent=i;
  btn.onclick=()=>{
   const c=document.createElement('canvas');c.width=c.height=8;
   const g=c.getContext('2d');
   a.forEach((v,j)=>{g.fillStyle='rgb('+Array(3).fill(Math.round(v*255/16)).join(',')+')';g.fillRect(j%8,Math.floor(j/8),1,1);});
   show(c);
  };
  $('examples').append(btn);
 });
 if(generation>1)classify();else report('입력 대기 중');
}).catch(()=>report('모델 로드 실패 · 새로고침하세요'));
