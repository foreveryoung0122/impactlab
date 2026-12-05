interface TargetPreset {id:string;zh:string;en:string;organ:string;description:string;english:string;viscosity:number;values:ImpactParameters}
const targets:TargetPreset[]=[
  {id:'slime',zh:'普通史莱姆',en:'Slime',organ:'基础',description:'',english:'',viscosity:.25,values:{deformation:65,knockback:55,rebound:60,hitStop:45,shake:40,particles:55}},
  {id:'gut',zh:'大肠杆菌',en:'E. coli',organ:'肠',description:'弹性硅胶固体 · 较坚挺，受压后快速回弹',english:'Elastic silicone · Firm body, quick recovery',viscosity:.12,values:{deformation:8,knockback:55,rebound:82,hitStop:32,shake:70,particles:18}},
  {id:'heart',zh:'血栓',en:'Blood Clot',organ:'心',description:'类液体 · 容易摊开，回弹弱，飞溅较多',english:'Liquid-like · Large deformation, weak rebound, splashes',viscosity:.45,values:{deformation:92,knockback:62,rebound:20,hitStop:18,shake:22,particles:100}},
  {id:'lung',zh:'肺部粘液团',en:'Mucus Slime',organ:'肺',description:'高黏度史莱姆 · 大幅拉伸，缓慢黏滞地恢复',english:'Viscous slime · Stretchy with slow damped recovery',viscosity:1,values:{deformation:36,knockback:26,rebound:10,hitStop:75,shake:8,particles:0}},
  {id:'brain',zh:'病变神经元',en:'Diseased Neuron',organ:'脑',description:'柔软固体 · 比硅胶更软，中等回弹，轻盈晃动',english:'Soft solid · Softer than silicone, moderate rebound',viscosity:.25,values:{deformation:38,knockback:50,rebound:58,hitStop:28,shake:20,particles:24}},
  {id:'liver',zh:'脂肪团',en:'Fat Cluster',organ:'肝',description:'软弹固体 · 饱满压缩，明显弹性余振',english:'Bouncy soft solid · Squashy with elastic wobble',viscosity:.08,values:{deformation:20,knockback:42,rebound:87,hitStop:87,shake:30,particles:16}}
];
let activeTarget=targets[0];
let labMode:'free'|'ab'|'library'='free',abRound=1,abSide:'A'|'B'|null=null;
let abPair:{A:ImpactParameters;B:ImpactParameters}|null=null;
let champion:ImpactParameters|null=null,trialSeen=new Set<string>(),targetLoad=0;
interface LabRecord {id:string;date:string;targetId:string;weaponId:string;round:number;parameters:ImpactParameters}
let labRecords:LabRecord[]=[];
const bilingual=(zh:string,en:string)=>language==='zh'?zh:en;
function validParameters(v:unknown):v is ImpactParameters{return !!v&&typeof v==='object'&&Object.keys(defaultImpactParameters).every(k=>Number.isFinite((v as ImpactParameters)[k as Parameter])&&(v as ImpactParameters)[k as Parameter]>=0&&(v as ImpactParameters)[k as Parameter]<=100);}
function validRecord(v:unknown):v is LabRecord {const r=v as LabRecord;return !!r&&typeof r.id==='string'&&typeof r.date==='string'&&targets.some(t=>t.id===r.targetId)&&weapons.some(w=>w.id===r.weaponId)&&Number.isInteger(r.round)&&r.round>=1&&validParameters(r.parameters);}
try{const saved=JSON.parse(localStorage.getItem('impact-lab-records-v2')||'[]');if(Array.isArray(saved))labRecords=saved.filter(validRecord).slice(-500);}catch{}
function labStatus(zh:string,en:string){$('lab-status').textContent=bilingual(zh,en);}
function applyValues(values:ImpactParameters){recommendationAnimation=null;Object.assign(parameters,values);renderImpactParameters();}
function targetContour(){const ratio=monster.naturalWidth/monster.naturalHeight;return Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return{x:Math.cos(a)*122.5*ratio*.85,y:Math.sin(a)*115};});}
async function chooseTarget(target:TargetPreset){
  if(labMode==='ab')return;
  const ticket=++targetLoad;loaded=false;release();$('loading').classList.remove('hidden');
  const next=new Image();next.src='assets/'+target.id+(target.id==='slime'?'.svg':'.png');
  try{await readyImage(next);if(ticket!==targetLoad)return;activeTarget=target;monster=next;flashCanvas.width=next.naturalWidth;flashCanvas.height=next.naturalHeight;
    let values=target.values;try{const saved=JSON.parse(localStorage.getItem('impact-target-'+target.id)||'null');if(validParameters(saved))values=saved;}catch{}
    applyValues(values);contour=targetContour();try{const saved=JSON.parse(localStorage.getItem('impact-lab-contour-'+target.id)||'null');if(validContour(saved))contour=saved;}catch{}
    $('recenter').click();loaded=true;$('loading').classList.add('hidden');refreshLabUI();
  }catch{labStatus('目标图片加载失败，请检查 assets 文件夹。','Target failed to load. Check the assets folder.');}
}
for(const target of targets){const button=document.createElement('button');button.id='target-'+target.id;button.className='target-card';button.innerHTML=`<img src="assets/${target.id}${target.id==='slime'?'.svg':'.png'}" alt=""><strong></strong><small></small>`;button.onclick=()=>void chooseTarget(target);$('targets').append(button);}
function refreshLabUI(){
  for(const target of targets){const b=$<HTMLButtonElement>('target-'+target.id);b.querySelector('strong')!.textContent=language==='zh'?target.zh:target.en;b.querySelector('small')!.textContent=language==='zh'?target.organ+' · TARGET':target.id.toUpperCase();b.classList.toggle('selected',activeTarget===target);b.setAttribute('aria-pressed',String(activeTarget===target));b.disabled=labMode==='ab';}
  $('target-name').textContent=language==='zh'?activeTarget.zh+' · '+activeTarget.organ:activeTarget.en;
  const labels:Record<string,[string,string]>={'save-target':['保存预设','Save preset'],'default-target':['恢复默认','Restore default'],'free-mode':['自由调试','Free tuning'],'ab-mode':['随机 A/B 对照','Random A/B'],'library-mode':['方案数据库','Saved studies'],'test-a':['▶ 测试','▶ Test'],'test-b':['▶ 测试','▶ Test'],'choose-a':['A','A'],'choose-b':['B','B'],'save-winner':['保存胜出方案','Save winner'],'export-records':['导出 JSON','Export JSON'],'import-records':['导入 JSON','Import JSON']};
  for(const [id,words] of Object.entries(labels))$(id).textContent=bilingual(...words);
  $('ab-description').textContent=bilingual(`第 ${abRound} 轮 · 固定目标与武器，以相同速度 1800 px/s 试打。分别体验 A、B 后选择；每轮保留胜者并缩小随机范围。`,`Round ${abRound} · Same target, weapon and 1800 px/s strike. Try both, then choose. Search narrows each round.`);
  for(const mode of ['free','ab','library']){const id=mode==='library'?'library-mode':mode+'-mode';$(id).setAttribute('aria-pressed',String(labMode===mode));}
  $('arena').classList.toggle('comparing',labMode==='ab');$('comparison-controls').hidden=labMode!=='ab';
  $('ab-panel').hidden=labMode!=='ab';$('database-panel').hidden=labMode!=='library';
  document.querySelectorAll<HTMLInputElement>('#sliders input').forEach(e=>e.disabled=labMode==='ab');
  for(const id of ['recommend','reset','save-target','default-target','bounds'])$<HTMLButtonElement>(id).disabled=labMode==='ab';
  for(const weapon of weapons)$<HTMLButtonElement>('weapon-'+weapon.id).disabled=labMode==='ab';
  for(const side of ['a','b'])$<HTMLButtonElement>('choose-'+side).disabled=trialSeen.size<2||comparisonBusy();
  $<HTMLButtonElement>('save-winner').disabled=!champion;
  renderRecords();
}
$('save-target').onclick=()=>{try{localStorage.setItem('impact-target-'+activeTarget.id,JSON.stringify(parameters));labStatus('该目标的自定义预设已保存到当前浏览器。','Target preset saved in this browser.');}catch{labStatus('浏览器存储不可用。','Browser storage unavailable.');}};
$('default-target').onclick=()=>{applyValues(activeTarget.values);try{localStorage.removeItem('impact-target-'+activeTarget.id);}catch{}labStatus('已恢复该目标的默认参数。','Target defaults restored.');};
$('contour-reset').onclick=()=>{contour=targetContour();saveContour();};
function randomValues(base:ImpactParameters,radius:number){const result={...base};for(const k of Object.keys(result) as Parameter[])result[k]=clamp(Math.round(base[k]+(Math.random()*2-1)*radius),0,100);return result;}
function broadPair():{A:ImpactParameters;B:ImpactParameters}{
  const a={...parameters},b={...parameters};
  // Start at opposite ends of each control, rather than two nearby random draws.
  for(const key of Object.keys(a) as Parameter[]){const [min,max]=intentBounds[key]||[0,100],span=max-min;const low=Math.round(min+Math.random()*span*.25),high=Math.round(max-Math.random()*span*.25);a[key]=low;b[key]=high;}
  return Math.random()<.5?{A:a,B:b}:{A:b,B:a};
}
function newPair(){
  if(!champion){abPair=broadPair();}else{
    const radius=Math.max(5,50/Math.sqrt(abRound));let a={...champion},b=constrainIntent(randomValues(champion,radius));
    if(JSON.stringify(a)===JSON.stringify(b)){const key=(Object.keys(a) as Parameter[]).find(k=>!intentBounds[k]||intentBounds[k]![0]!==intentBounds[k]![1]);if(key){const [min,max]=intentBounds[key]||[0,100];b[key]=a[key]<max?a[key]+1:min;}}
    if(Math.random()<.5)[a,b]=[b,a];abPair={A:a,B:b};
  }
  abSide=null;trialSeen.clear();$('ab-status').textContent='';resetComparison();refreshLabUI();
}
function setMode(mode:typeof labMode){
  if(!loaded)return;
  if(mode===labMode)return;
  if(showBounds)$('contour-done').click();
  labMode=mode;recommendationAnimation=null;$('recenter').click();
  if(mode==='ab'){abRound=1;champion=null;newPair();}else if(champion)applyValues(champion);
  refreshLabUI();
}
$('free-mode').onclick=()=>setMode('free');$('ab-mode').onclick=()=>setMode('ab');$('library-mode').onclick=()=>setMode('library');
function trial(side:'A'|'B'){
  if(!abPair||labMode!=='ab')return;
  startComparisonTrial(side);
}
for(const side of ['A','B'] as const){$('test-'+side.toLowerCase()).onclick=()=>trial(side);$('choose-'+side.toLowerCase()).onclick=()=>{if(!abPair||trialSeen.size<2||comparisonBusy())return;champion={...abPair[side]};applyValues(champion);abRound++;newPair();labStatus(`已保留 ${side} 的参数。可继续比较，或保存胜出方案。`,`${side} retained. Continue comparing or save the winner.`);};}
function persistRecords(next:LabRecord[]){try{localStorage.setItem('impact-lab-records-v2',JSON.stringify(next));labRecords=next;renderRecords();return true;}catch{labStatus('保存失败：浏览器存储不可用或已满，请导出备份。','Save failed: storage unavailable or full. Export a backup.');return false;}}
$('save-winner').onclick=()=>{if(!champion)return;const record:LabRecord={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),date:new Date().toISOString(),targetId:activeTarget.id,weaponId:selected.id,round:abRound-1,parameters:{...champion}};if(persistRecords([...labRecords,record]))labStatus('胜出方案已保存，可在方案数据库中载入。','Winner saved. Load it from Saved studies.');};
function renderRecords(){const container=$('records');container.replaceChildren();if(!labRecords.length){container.textContent=bilingual('还没有保存的方案。完成一轮 A/B 后保存胜者。','No saved studies. Choose and save an A/B winner.');return;}
  for(const record of [...labRecords].reverse()){const row=document.createElement('div');row.className='record';const target=targets.find(t=>t.id===record.targetId)!,weapon=weapons.find(w=>w.id===record.weaponId)!;const text=document.createElement('span');text.textContent=(language==='zh'?target.zh+' / '+weapon.nameZh:target.en+' / '+weapon.nameEn)+' · '+new Date(record.date).toLocaleString()+' · '+Object.entries(record.parameters).map(([k,v])=>t(k as Parameter)+' '+v).join(' / ');const button=document.createElement('button');button.textContent=bilingual('载入','Load');button.onclick=async()=>{setMode('free');await chooseTarget(target);selectWeapon(weapon);applyValues(record.parameters);labStatus('已载入方案，可继续调整。','Study loaded. Continue tuning.');};row.append(text,button);container.append(row);}
}
$('export-records').onclick=()=>{const blob=new Blob([JSON.stringify({version:2,records:labRecords},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='impact-lab-studies.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('import-records').onclick=()=>$<HTMLInputElement>('records-file').click();
$<HTMLInputElement>('records-file').onchange=async event=>{const input=event.target as HTMLInputElement,file=input.files?.[0];if(!file)return;try{if(file.size>2_000_000)throw Error();const data=JSON.parse(await file.text());if(data.version!==2||!Array.isArray(data.records)||data.records.length>500||!data.records.every(validRecord))throw Error();const merged=[...new Map([...labRecords,...data.records].map((r:LabRecord)=>[r.id,r])).values()];if(persistRecords(merged))labStatus('方案已导入。','Studies imported.');}catch{labStatus('文件无效，请选择本工具导出的 JSON。','Invalid file. Choose an exported studies JSON.');}input.value='';};
void chooseTarget(activeTarget);
