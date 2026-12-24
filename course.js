'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const n=+document.body.dataset.page, pad=k=>String(k).padStart(2,'0');
const key='gut-read-v1', params=new URLSearchParams(location.search);
let marks=Number(params.get('read'))&8191;
// File URLs can have independent storage. Carry a snapshot through the course links.
try {if(!params.has('read'))marks=Number(localStorage.getItem(key))&8191} catch{}
function progress(){
  try {localStorage.setItem(key,marks)} catch{}
  const count=(marks&4095).toString(2).split('1').length-1;
  $('#count').textContent=count+' / 12';
  $('.counter i').style.setProperty('--p',count/12*100+'%');
  if(n){
    const done=!!(marks & 1<<(n-1));
    $('#read').textContent=done?'✓ Read · Undo':'Mark as read';
    $('#read').setAttribute('aria-pressed',done);
  }else{
    let next=1;
    all('[data-row]').forEach(a=>{
      const k=+a.dataset.row, done=!!(marks&1<<(k-1));
      a.classList.toggle('done',done);
      a.querySelector('i').textContent=done?'✓':'→';
      if(done && k===next)next++;
    });
    $('#start').href=next>13?'#map':next===13?'final-task.html':'lesson-'+pad(next)+'.html';
    $('#start').innerHTML=(next>13?'Review lessons':next===13?'Final challenge':(marks?'Continue to ':'Start lesson ')+pad(next))+' <span>→</span>';
  }
  for(const a of all('a[href*=".html"]')){
    const [name,hash]=a.getAttribute('href').split('#');
    a.setAttribute('href',name.split('?')[0]+'?read='+marks+(hash?'#'+hash:''));
  }
}
progress();
$('#read')?.addEventListener('click',()=>{marks^=1<<(n-1);progress()});
all('.option').forEach(button=>button.onclick=()=>{
  for(const b of all('.option'))b.setAttribute('aria-pressed',b===button);
  $('.feedback').textContent=(button.dataset.key==='true'?'Correct. ':'Try again. ')+button.dataset.why;
});
if(n===13)challenge();
if(n>0 && n<13)illustration();

function challenge(){
  const order=['Mouth','Oesophagus','Stomach','Small intestine','Colon','Rectum','Anus'];
  const steps=[];
  for(const item of ['Colon','Mouth','Pancreas','Stomach','Anus','Small intestine','Rectum','Oesophagus']){
    const b=document.createElement('button');
    b.textContent=item;b.onclick=()=>{steps.push(item);draw()};
    $('#route').append(b);
  }
  const map=document.createElement('figure');
  map.className='route-map';
  $('#route').before(map);
  function draw(){
    const positions=[[73,32],[220,32],[220,95],[87,95],[87,164],[220,164],[220,225]];
    const line=positions.map(p=>p.join(',')).join(' ');
    map.innerHTML='<svg viewBox="0 0 322 253" aria-hidden="true"><polyline stroke="#bacac1" stroke-width="5" fill="none" points="'+line+'"/>'+
      '<polyline stroke="#319b86" stroke-width="5" fill="none" points="'+line.split(' ').slice(0,steps.length).join(' ')+'"/>'+
      positions.map(([x,y],i)=>'<rect x="'+(x-59)+'" y="'+(y-18)+'" width="118" height="36" rx="16" stroke="#173835" fill="'+(steps[i]?'#ffcf7c':'#fffaf0')+'"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle">'+(steps[i]||i+1)+'</text>').join('')+'</svg>';
    all('#route button').forEach(b=>b.disabled=steps.length===7||steps.includes(b.textContent));
    $('#routeText').textContent=steps.join(' → ')||'Your route will appear here.';
    $('#undo').disabled=$('#clear').disabled=!steps.length;
    $('#rresult').textContent='';
  }
  draw();
  $('#undo').onclick=()=>{steps.pop();draw()};
  $('#clear').onclick=()=>{steps.length=0;draw()};
  $('#glucose').onchange=$('#fibre').onchange=()=>$('#rresult').textContent='';
  $('#verify').onclick=()=>{
    const bad=steps.findIndex((v,i)=>v!==order[i]);
    $('#rresult').textContent=bad>=0?steps[bad]==='Pancreas'?'The pancreas supplies enzymes through a duct. Undo back to that stop and follow the food instead.':'Revisit stop '+(bad+1)+'. '+(bad?'What comes directly after the '+order[bad-1].toLowerCase()+'?':'Start where you chew.'):
      steps.length<7?'Keep going until the route reaches the exit.':
      $('#glucose').selectedIndex!==2?'The route works. For glucose, look for the villi that contain tiny blood vessels.':
      $('#fibre').selectedIndex!==1?'Glucose crosses at the right place. Where are the densest communities of microbes?':
      'Route complete. The paths split at the small intestine. Glucose enters blood while some fibre continues to the colon.';
  };
  $('#verdict').onchange=e=>$('#vresult').textContent=['','Check what people actually took and whether they rated their feelings.','Yes. The observation concerns a hormone, and the tested product was a capsule.','An untested effect is still an open question.'][e.target.selectedIndex];
  for(const c of all('.review input'))c.onchange=()=>$('#score').textContent=all('.review input:checked').length+' of 3 criteria checked';
  $('#save').onclick=()=>{
    const data=['Gut · Final challenge',$('#routeText').textContent,...all('select,textarea').map(el=>el.parentNode.firstChild.textContent+'\n'+(el.value||'—')),...all('.review input').map(el=>(el.checked?'✓ ':'○ ')+el.parentNode.textContent)];
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([data.join('\n\n')],{type:'text/plain;charset=utf-8'}));
    a.download='my-gut-challenge.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
}

function illustration(){
const ink='#173835',red='#ec755f',dark='#af4036',mint='#b8e4d2',green='#319b86',gold='#ffc455',paper='#fffaf0',pink='#ffc7a4';
const path=(d,f='none',s=ink,w=2.5,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${extra}/>`;
const circle=(x,y,r,f=gold,s=ink,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const box=(x,y,w,h,f,r=12,s=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const txt=(x,y,t,a='middle',cl='')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="${cl}">${t}</text>`;
const group=(x,y,content,rot=0,scale=1)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">${content}</g>`;
const repeat=(k,fn)=>Array.from({length:k},(_,i)=>fn(i)).join('');
const arrow=d=>path(d,'none',ink,2.5,'stroke-dasharray="5 3" marker-end="url(#tip)" class="flow"');
const tube=(d,w,f=red)=>path(d,'none',ink,w+4)+path(d,'none',f,w);
const label=(x,y,t,f=gold,w=100)=>box(x-w/2,y-17,w,28,f,14)+txt(x,y+2,t);
const bug=(x,y,k=0,rot=0,scale=1)=>group(x,y,k===1?
 circle(0,0,11,gold)+circle(-3,-3,2,ink)+circle(4,3,2,ink):
 path('M-14 0Q-22 0-20-8M12-2l6-5m-6 10 6 4')+box(-15,-8,30,16,k===2?red:green,8)+(k===2?path('M-6-6v12M0-7V7M6-6V6'):path('M-7 0l3-2m6 5 5-5')),rot,scale);
const stomach=(x,y,s=1)=>group(x,y,path('M-19-46v18C-19-8 4-10-6 6Q-9 10-20 10Q-39 9-39 32H-25Q-25 20-15 25C24 51 58-8 31-28Q14-39 1-23Q-5-19-5-33V-46Z',red)+path('M15-20Q37-18 20 4T-11 19M14-9Q22 1 6 10','none',dark),0,s);
const brain=(x,y,s=1)=>group(x,y,path('M0-25Q-22-36-26-15Q-46-10-35 9Q-40 25-19 25Q-11 36 0 26Q15 36 23 22Q40 24 36 5Q47-11 24-18Q18-35 0-25Z',pink)+path('M0-24V24M-26-15q1 12 12 10M24-18q0 10-11 13M-19 25q-6-16 6-16M23 22q-13 1-11-11'),0,s);
const cells=y=>repeat(12,i=>box(14+i*31,y,30,44,pink,9)+circle(29+i*31,y+28,6,red,ink,1.5));
const opt=(name,items)=>({name,items:items.split('|')});
const rng=(name,max,init,min=0)=>({name,max,init,min});
const stage=opt('Stage','Start|Middle|Finish');
const config=[
[opt('Digestive tract','Mouth|Food pipe|Stomach|Small intestine|Colon|Exit')],
[opt('Trace a nutrient','Apple glucose|Almond fat'),opt('Magnification','Intestine|Villus|Vessels')],
[rng('Incoming lactose pairs',10,6),rng('Pairs lactase can split',10,4)],
[opt('Movement','Swallow|Reflux|Vomiting'),stage],
[opt('Response','Urge|Wait|Go now'),opt('Earlier colon transit','Faster|Typical|Slower')],
[opt('Morning','Quiet day|Exam day'),opt('Signal','Brain → gut|Gut → brain')],
[opt('Location','Stomach|Colon'),opt('Life stage','Infant|Child|Adult')],
[opt('Material','Oat fibre|Unsplit lactose|Glucose'),opt('Follow the path','Small intestine|Colon|End product')],
[opt('Place the striped microbe','Lumen|Mucus|Tissue')],
[opt('Counter','Before|After cleaning'),opt('Colon','Before|After antibiotic')],
[opt('Inspect a label','Yogurt|Cabbage|Cereal|Cultured milk'),opt('Evidence','Read label|Assess claim')],
[opt('Study','Mice|Lab volunteers|Students|Later trial'),opt('Evidence','Design|Findings')]
][n-1];
const initial=()=>config.map((c,i)=>c.init??(n===5&&i===1?1:0));
let v=initial(),timer,lastStop=-1;
const captions=['Simplified route · The dot follows what remains of the meal.','Magnified schematic · Distances and particles are out of scale.','Invented units per trip · Each joined pair represents lactose.','Side view · Schematic phases, with time compressed.','Illustrative transit times · Droplets indicate relative water content.','Two selected pathways · The arrows show direction, not strength.','Illustrative organisms · Shapes and counts are invented.','Selected pathways · Other products and routes are possible.','Colon wall · Three hypothetical locations, not a normal route.','Illustrative populations · Stripes mark the intended target.','Invented products and evidence for practice.','Study summaries · See the linked research below.'];
$('#lab').innerHTML=`<figure><svg viewBox="0 0 400 310" role="img" aria-label="${$('.lab h2').textContent}" stroke-linecap="round" stroke-linejoin="round"></svg><figcaption>${captions[n-1]}</figcaption></figure><div class="panel">${config.map((c,i)=>c.items?`<div class="group" role="group" aria-label="${c.name}"><b>${c.name}</b><div class="buttons">${c.items.map((it,j)=>`<button data-i="${i}" data-j="${j}">${it}</button>`).join('')}</div></div>`:`<label>${c.name}<output></output><input data-i="${i}" type="range" min="${c.min}" max="${c.max}" step="1"></label>`).join('')}${[1,2,4,8].includes(n)?'<button id="play">▶ Play sequence</button>':''}<div class="result" role="status"></div><button class="reset">↻ Reset</button></div>`;
const play=$('#play');
function stop(){clearInterval(timer);timer=null;if(play)play.textContent='▶ Play sequence'}
all('[data-j]').forEach(btn=>btn.onclick=()=>{
  stop();
  if(n>=11&&btn.dataset.i==='0'&&v[0]!==+btn.dataset.j)v[1]=0;
  v[btn.dataset.i]=+btn.dataset.j;render();
});
all('input[type=range]').forEach(r=>r.oninput=()=>{v[r.dataset.i]=+r.value;render()});
$('.reset').onclick=()=>{stop();v=initial();render()};
if(play)play.onclick=()=>{
  if(timer){stop();return}
  const i=config.length-1,max=config[i].items.length-1;
  if(v[i]===max)v[i]=0;
  render();play.textContent='Ⅱ Pause';
  timer=setInterval(()=>{v[i]++;render();if(v[i]===max)stop()},1850);
};
function render(){
 const [a,b]=v;
 all('[data-j]').forEach(btn=>btn.setAttribute('aria-pressed',v[btn.dataset.i]===+btn.dataset.j));
 all('input[type=range]').forEach((r,i)=>{r.value=v[i];r.previousElementSibling.value=v[i]});
 let pic='',title='',note='';
 if(n===1){
 const stops=[[177,26,94,29,'Mouth'],[194,64,296,48,'Food pipe'],[228,120,310,114,'Stomach'],[203,195,121,180,'Small intestine'],[271,200,304,234,'Colon'],[202,282,138,285,'Exit']];
 const travel=['','M177 26H194V64','M194 64V90Q195 110 228 120','M228 120Q225 141 187 139Q173 139 173 155Q163 168 194 179H237Q255 179 238 195H203','M203 195H178Q155 201 179 213H234Q251 222 231 232H177Q155 230 146 216V174Q145 157 162 164H253Q271 157 271 174V200','M271 200V234Q271 250 252 250H218Q202 250 202 265V282'];
 const animate=lastStop===a-1 && a>0 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
 lastStop=a;
 pic=path('M163 12q-15 21 8 25l19 2v36C115 70 99 117 119 237l20 60h130l16-60q20-149-70-162V14',mint,'none')+
 tube('M177 26H194V100',12,pink)+stomach(216,126,1.1)+path('M125 130Q120 78 191 102Q185 134 125 130Z','#ae563e')+
 path('M151 145Q182 131 219 153L187 160Z',gold)+tube('M173 155Q163 168 194 179H237Q255 179 238 195H178Q155 201 179 213H234Q251 222 231 232H177Q155 230 146 216',12,pink)+
 tube('M145 225V174Q145 157 162 164H253Q271 157 271 174V234Q271 250 252 250H218Q202 250 202 265V282',18)+
 txt(110,109,'Liver','end')+path('M116 106h14')+txt(106,145,'Pancreas','end')+path('M111 140l40 5')+
 (a===3?arrow('M153 122L170 151')+arrow('M199 149L180 154'):'')+
 stops.map(([x,y,tx,ty,t],i)=>`<g data-stop="${i}">${path(`M${x} ${y}L${tx+(x>tx?5:-5)} ${ty-4}`,'none',ink,1.5)+txt(tx,ty,t,x>tx?'end':'start')}</g>`).join('')+
 (animate?'<g><animateMotion begin="indefinite" dur="1.25s" fill="freeze" path="'+travel[a]+'"/>'+circle(0,0,9,gold)+circle(0,0,3,ink)+'</g>':circle(stops[a][0],stops[a][1],9,gold)+circle(stops[a][0],stops[a][1],3,ink));
 title=config[0].items[a];
 note=['Teeth crush. Saliva moistens the bite and begins starch digestion.','Muscles squeeze the mouthful down towards the stomach.','The meal is churned with acid and enzymes, then released in portions.','Bile and pancreatic juice arrive near the entrance. Most nutrient absorption happens along this stretch.','The outer loop takes up water. Microbes use some of the remaining fibre.','Stool collects in the rectum, then leaves through the anus.'][a];
 }
 if(n===2){
 const col=a?green:red;
 if(!b)pic=tube('M52 242H315Q383 242 325 175H85Q35 142 90 109H310Q360 91 315 54H52',42,pink)+circle(210,108,49,mint)+repeat(5,i=>box(179+13*i,81+(i%2)*10,11,48,pink,5))+txt(200,295,'Folds in the small intestine');
 else pic=path('M30 254H117C133 185 105 47 200 47C295 47 266 185 283 254H370V276H30Z',pink)+
 path('M150 268C179 203 135 80 200 80C265 80 219 203 251 268','none',red,13)+
 path('M200 265V119','none',green,21)+txt(200,26,'Food side')+txt(20,195,'Blood','start')+path('M66 191H157')+
 txt(376,210,'Lymph','end')+path('M324 205H201')+
 (b===2?arrow(a?'M200 37V260':'M200 36L160 103V259'):arrow('M200 36V67'))+circle(b===1?200:a?200:160,b===1?47:250,10,col)+txt(200,302,'Body side');
 title=['One folded surface','One finger-like villus',a?'First stop · Lymph':'First stop · Blood'][b];
 note=[a?'After fat digestion, smaller pieces can reach the lining.':'Free glucose is already small enough for transport into a lining cell.',a?'Lining cells rebuild and package long-chain fats into particles.':'Transport proteins help glucose cross a lining cell.',a?'The large particle enters the central lacteal. Lymph will join the bloodstream later.':'Glucose enters the fine blood vessels that carry it towards the liver.'][b];
 }
 if(n===3){
 const cut=Math.min(a,b),left=a-cut;
 const pairs=(k,y,split)=>repeat(k,i=>{let x=51+(i%5)*74,dy=y+Math.floor(i/5)*35;return circle(x-(split?15:9),dy,10,red)+circle(x+(split?15:9),dy,10,gold)});
 pic=txt(200,22,'Small intestine · '+a+' pairs')+pairs(a,46,false)+path('M18 103H382')+
 txt(200,126,'Split for absorption · '+cut+' pairs')+pairs(cut,151,true)+path('M18 207H382')+txt(200,230,'Still joined in the colon · '+left)+pairs(left,254,false);
 title=a+' − '+cut+' = '+left+' left';
 note=!a?'With no incoming lactose, there is nothing to split.':left?'The leftover sugar can retain water and is available to microbes. Try raising capacity or lowering the portion.':'All incoming pairs can be split on this trip. Extra enzyme capacity has nothing left to act on.';
 }
 if(n===4){
 const y=[[60,126,211],[211,151,105],[211,132,22]][a][b],open=a?b>0:b===2;
 pic=stomach(240,215,2.1)+tube('M200 24V165',35,pink)+
 (open?path('M174 157h6m40 0h6','none',dark,10):path('M177 157h46','none',dark,10))+
 txt(164,161,open?'Relaxed':'Closed','end')+txt(246,67,'Food pipe','start')+
 (a===0&&b<2?path('M174 '+(y-24)+'h22m8 0h22','none',dark,10)+txt(154,y-19,'Squeeze','end'):'')+
 (a===2&&b>0?arrow('M85 226H144')+arrow('M378 226H329')+txt(207,296,'Abdominal pressure rises'):'')+
 (a===0?arrow('M222 90V136'):b?arrow('M178 126V63'):'')+circle(y>200?232:200,y,a===1?8:14,gold);
 title=[['The swallow starts','The squeeze travels','The opening relaxes'],['Contents in stomach','A small backflow','Reflux in the food pipe'],['A coordinated response','Muscles add pressure','Contents expelled']][a][b];
 note=[['The mouthful enters the oesophagus.','The section behind the food narrows while the one ahead relaxes.','The lower sphincter lets food through before tightening again.'],['The lower ring usually limits upward movement.','With the barrier relaxed, some contents can move up.','A small amount can irritate the lining without a forceful push.'],['The brainstem coordinates the response.','The outlet above the stomach relaxes as muscles around the abdomen contract.','Pressure pushes material towards the mouth. The airway must also be protected.']][a][b];
 }
 if(n===5){
 const go=a===2;
 pic=txt(108,31,'Earlier in the colon')+box(32,59,152,183,mint,40)+
 repeat([3,5,7][b],i=>circle(80+i%3*29,111+Math.floor(i/3)*33,b===2?12:15,'#b86c42'))+
 repeat([8,5,2][b],i=>group(55+i%4*35,78+Math.floor(i/4)*130,path('M0-9Q-13 8 0 9Q13 8 0-9Z','#74c1dc',ink,1.5)))+
 txt(109,272,['More water','Some water','Less water'][b])+txt(304,31,'Rectum')+
 path('M274 58C220 144 285 146 285 183V234H322V183C322 146 387 144 333 58',pink)+
 circle(303,go?260:115,20,'#aa643c')+
 path(a===1?'M270 182h65':'M270 182h13m40 0h14','none',red,13)+
 path(go?'M270 222h13m40 0h14':'M270 222h65','none',green,14)+
 txt(261,186,'Inner','end')+txt(261,226,'Outer','end')+
 (go?arrow('M303 137V228'):arrow('M329 90Q382 92 369 47'));
 title=['Stretch starts a reflex','The outer ring holds','The outlet relaxes'][a];
 note=['The inner ring briefly relaxes. The outer ring can hold the stool back.','The outer ring stays tight. The inner ring can regain its tone as the rectum adapts.','Relaxing the outer ring and pelvic floor can let a rectal contraction move stool out.'][a]+' '+['Faster earlier transit left less time to reclaim water.','Earlier water uptake is shown at an intermediate level.','Slower earlier transit left more time to reclaim water.'][b];
 }
 if(n===6){
 pic=brain(199,67,1.45)+stomach(202,228,1.35)+
 path('M158 82Q86 142 155 205M250 208Q320 140 242 87','none','#b8c7b6',5)+
 arrow(b?'M251 206Q320 140 244 89':'M158 82Q86 142 155 205')+
 label(77,141,'To gut',b?paper:gold,85)+label(320,141,'To brain',b?gold:paper,91)+
 (a?path('M128 38l-21-11m15 31-26-1m175-12 18-16m-16 36 21-2','none',dark,4):'')+
 txt(201,296,b?'Stretch information':'Nerve signals to gut muscles');
 title=b?'From stomach to brain':'From brain to gut';
 note=[['The sight of breakfast can start digestive responses, including saliva production.','As the stomach fills, stretch sensors send information that can contribute to fullness.'],['Anticipating the exam can alter signals that regulate gut movement. The effect varies.','The same stretch can draw more attention during worry. Sensation alone cannot identify a cause.']][a][b];
 }
 if(n===7){
 pic=circle(200,142,128,mint)+circle(200,142,117,paper)+
 repeat(a?[14,21,30][b]:[3,4,5][b],i=>{
 const rad=Math.sqrt((i+.55)/(a?[14,21,30][b]:[3,4,5][b]))*102;
 return bug(200+rad*Math.cos(i*2.4),142+rad*Math.sin(i*2.4),b===0?(i%5?0:1):b===1?i%2:i%3,i*76,.91)
 })+txt(200,295,(a?'Colon':'Stomach')+' · '+['Infant','Child','Adult'][b]);
 title=a?'A crowded habitat':'An acidic habitat';
 note=(a?'Slow movement and unabsorbed food support many residents. ':'Acid and frequent emptying limit many residents. ')+['Milk provides a distinct food supply.','New foods make other materials available.','Many communities can thrive in adulthood.'][b]+' The pattern is illustrative, not a growth curve.';
 }
 if(n===8){
 const chain=(x,y)=>repeat([6,2,1][a],i=>circle(x+18*i,y+7*Math.sin(i*1.8),10,i%2?gold:red));
 pic=txt(200,24,'Small intestine')+box(25,39,350,62,pink,28)+
 txt(76,165,'Colon')+box(104,125,268,88,mint,27)+bug(134,155,0,22)+bug(338,177,2,-20)+
 cells(244)+txt(200,304,'Colon lining')+
 (a===2&&b?arrow('M103 65H28V201')+circle(28,211,10,red)+txt(30,234,'Blood'):
 b===0?chain(200-[45,9,0][a],67):arrow('M185 82V129')+(b===1?chain(230-[45,9,0][a],162):
 arrow('M215 181V247')+circle(215,265,7,green)+txt(268,233,'Butyrate')+circle(287,150,9,paper)+circle(310,141,6,paper)+txt(290,185,'Gas')));
 title=b===0?['Resistant to our enzymes','Milk sugar escaped splitting','Ready for absorption'][a]:a===2?'Glucose enters blood':b===1?'Microbes get a turn':'Fuel for the lining';
 note=a===2?['This glucose is already a single sugar.','In this example, the glucose crosses the small intestinal lining.','No leftover glucose from this example reaches colon microbes.'][b]:
 [a?'Lactase capacity was too low for this portion.':'This fibre contains bonds our enzymes cannot split.',a?'Microbes can ferment unabsorbed lactose.':'Microbial enzymes can break down this particular fibre.','Microbes can release gases and short-chain fatty acids. A colon cell can take up butyrate.'][b];
 }
 if(n===9){
 pic=box(12,14,376,279,paper,13)+box(13,102,374,64,mint,1,'none')+cells(163)+
 txt(29,45,'Lumen','start')+txt(29,137,'Mucus','start')+txt(28,235,'Tissue','start')+
 bug(136,62,0,32)+bug(335,67,1)+bug(165,84,1)+bug(265,55,0,-24)+bug(212,[51,120,249][a],2,20,1.22)+
 circle(331,250,27,a===2?gold:mint)+circle(332,249,11,green)+txt(331,289,'Immune cell')+
 (a===2?path('M288 243l-20-7m20 18-20 7M300 225l-9-12','none',dark,4):'');
 title=['In the gut cavity','Near the cell layer','Beyond the lining'][a];
 note=['A resident can use food in the lumen while the mucus helps limit direct contact.','The mucus is a buffer. Being here does not automatically mean tissue invasion.','The same organism in deeper tissue may trigger stronger defences. Tissue damage and microbial behaviour also matter.'][a];
 }
 if(n===10){
 pic=txt(100,33,'Kitchen counter')+txt(299,33,'Colon')+
 box(14,56,171,193,'#f2e8d4',12)+box(211,56,173,193,pink,55)+box(227,73,141,158,mint,40)+
 repeat(12,i=>{const x=54+i%3*47,y=94+Math.floor(i/3)*39,k=i===4?2:i%2;
 return ((!a||i===8)?bug(x,y,k,i*37,.85):'')+((!b||[0,5,7,9].includes(i))?bug(x+198,y,k,i*37,.85):'')})+
 txt(100,278,a?'Material removed':'Before cleaning')+txt(299,278,b?'Survivors':'Before antibiotic');
 title=['Two different targets','Fewer gut residents','A cleaner surface','Same count, same meaning?'][2*a+b];
 note=(a?'Cleaning lifts material away, including the striped target. ':'The surface carries a mix of organisms. ')+(b?'Here the drug also affects susceptible neighbours. The bacteria left behind face less competition.':'The gut community occupies space and uses nutrients.');
 if(a&&b)title='Who remains?';
 }
 if(n===11){
 const names=['Plain yogurt','Sour cabbage','Oat cereal','Cultured milk'];
 pic=box(15,225,370,19,'#c68451',4)+repeat(4,i=>{
 let x=59+94*i;
 return (i===a?box(x-43,34,86,190,'#ffedbc',20,'none'):'')+
 [path('M24 124H94L85 224H33Z',paper)+box(21,115,76,13,red,5),box(119,95,68,129,mint,17)+box(120,83,66,19,green,6),box(213,58,68,166,gold,5),path('M323 76H359V109L372 129V223H310V129L323 109Z',paper)+box(320,65,42,17,red,5)][i]+
 circle(x,165,20,i===a?gold:paper)+txt(x,170,['Y','C','O','M'][i]);
 })+txt(200,278,names[a],'middle','big');
 title=b?['Fermented · live','Fermented','Fibre content only','Fermented · probiotic for X'][a]:names[a];
 note=b?['Live cultures alone cannot verify a particular health promise. Look for the dose and outcome.','It was fermented. No live cultures remain, so the probiotic requirement fails.','The amount alone tells us little about selective use or a health benefit.','In this fictional case, the live strain and amount match evidence for outcome X. Another outcome needs its own evidence.'][a]:
 ['Milk thickened by bacterial cultures. Live cultures at sale. No further evidence supplied.','Cabbage fermented in brine. Heated afterwards. No live organisms remain.','Eight grams of fibre per bowl. No data on which microbes use it or how the host benefits.','Fermented with strain Q. The tested live dose remains until expiry. Matched trials show a benefit for outcome X.'][a];
 }
 if(n===12){
 pic=box(63,37,280,250,mint,12)+box(48,23,283,250,paper,12)+box(138,13,104,26,gold,9)+
 txt(190,73,['Mouse behaviour','Cold-water task','Exam period','Exam period'][a],'middle','big')+
 label(190,109,['Mice','22 volunteers','581 students','University students'][a],pink,170)+
 txt(190,153,['Two bacterial strains','B. longum 1714','Three strains vs placebo','B. longum 1714'][a])+
 path('M77 174H302','none',ink,1.5)+txt(190,203,'Measured outcome')+
 txt(190,237,['Behaviour in tests','Stress responses','Self-reported stress','Sleep and stress'][a]);
 title=b?['Effects varied by test','A lab response','A secondary finding','Two different results'][a]:'What could this establish?';
 note=b?['The strains had different effects on specific behaviours. Mice cannot report exam anxiety.','Researchers reported reduced responses to a laboratory stressor. The same people received placebo first, so order could matter.','One strain, B. bifidum R0071, showed a stress difference in a secondary analysis. Sleep was also related to stress. This does not identify a yogurt.','Sleep measures improved. Perceived stress did not differ clearly between conditions. A sleep claim and a calmness claim need different evidence.'][a]:
 ['Mice received different treatments. Can their behaviour tell us how a student feels?','The same adults completed assessments after placebo and after the strain. Does a cold-water test resemble an exam?','Students received one of three preparations or placebo. They recorded stress over six weeks. Would a result for one strain cover the others?','Researchers compared the strain with placebo during exams. If sleep improved, would that settle the question about perceived stress?'][a];
 }
 const svg=$('figure svg');
 svg.innerHTML='<defs><marker id="tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#173835"/></marker></defs><g class="pop">'+pic+'</g>';
 svg.querySelector('animateMotion')?.beginElement();
 svg.setAttribute('aria-label',title+'. '+note);
 all('[data-stop]').forEach(g=>g.onclick=()=>{stop();v[0]=+g.dataset.stop;render()});
 $('.result').innerHTML='<strong>'+title+'</strong>'+note;
}
render();
}
