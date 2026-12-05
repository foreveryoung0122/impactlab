let intentBounds:Partial<Record<Parameter,[number,number]>>={};
function constrainIntent(values:ImpactParameters){const result={...values};for(const key of Object.keys(intentBounds) as Parameter[]){const [min,max]=intentBounds[key]!;result[key]=clamp(result[key],min,max);}return result;}
function parseIntent(text:string){
  const bounds:typeof intentBounds={},matches:string[]=[],warnings:string[]=[];
  const set=(key:Parameter,min:number,max:number,label:string)=>{bounds[key]=[min,max];matches.push(label);};
  const input=text.toLowerCase();
  // Material analogies provide a full starting profile; explicit qualities refine it.
  const materials:{pattern:RegExp;name:string;reason:string;values:ImpactParameters}[]=[
    {pattern:/石头|岩石|石块|砖头|rock|stone/,name:'石头',reason:'硬、较重、不易压缩或弹起',values:{deformation:4,knockback:18,rebound:18,hitStop:75,shake:65,particles:30}},
    {pattern:/史莱姆|果冻|布丁|slime|jelly/,name:'史莱姆 / 果冻',reason:'柔软、易压缩，恢复较慢',values:{deformation:75,knockback:35,rebound:32,hitStop:35,shake:15,particles:20}},
    {pattern:/皮球|橡皮球|篮球|弹力球|橡胶|rubber|ball/,name:'皮球 / 橡胶',reason:'可压缩、回弹强，容易被推开',values:{deformation:35,knockback:65,rebound:90,hitStop:22,shake:25,particles:5}},
    {pattern:/海绵|棉花|棉垫|枕头|sponge/,name:'海绵 / 软垫',reason:'易压缩、吸收冲击，震动较弱',values:{deformation:65,knockback:20,rebound:35,hitStop:15,shake:5,particles:3}},
    {pattern:/钢铁|金属|铁块|铁板|metal|steel/,name:'金属',reason:'刚硬、压缩少，冲击反馈清脆',values:{deformation:3,knockback:20,rebound:65,hitStop:65,shake:65,particles:55}},
    {pattern:/水袋|水球|一滩水|液体|水一样|liquid/,name:'液体',reason:'易流动、弱回弹，飞溅明显',values:{deformation:90,knockback:50,rebound:12,hitStop:12,shake:12,particles:85}},
    {pattern:/泥巴|黏土|粘土|面团|泥一样|clay/,name:'黏土 / 面团',reason:'易变形、恢复缓慢，不易弹开',values:{deformation:70,knockback:20,rebound:8,hitStop:45,shake:10,particles:12}},
    {pattern:/玻璃|冰块|glass/,name:'玻璃 / 冰块',reason:'硬脆、形变少，以粒子表现碎屑感',values:{deformation:5,knockback:35,rebound:15,hitStop:65,shake:45,particles:95}}
  ];
  const analogies:string[]=[];
  const clauses=input.split(/[，,。；;！!\n]|但是|不过|但/);
  const positive=clauses.filter(clause=>!/(?:不像|不是|不要像|别像)/.test(clause)).join('，');
  const matched=materials.filter(material=>material.pattern.test(positive));
  if(matched.length){
    for(const key of Object.keys(defaultImpactParameters) as Parameter[]){const mean=matched.reduce((sum,m)=>sum+m.values[key],0)/matched.length;set(key,Math.max(0,Math.round(mean-12)),Math.min(100,Math.round(mean+12)),key);}
    for(const material of matched)analogies.push(material.name+'：'+material.reason);
  }
  const rules:[RegExp,Parameter,number,number,string][]=[
    [/柔软|软糯|软弹|史莱姆|soft/, 'deformation',55,90,'柔软：形变 55–90'],
    [/液体|流动|水感|liquid/, 'deformation',75,100,'流动：形变 75–100'],
    [/液体|流动|水感|liquid/, 'rebound',5,30,'流动：回弹 5–30'],
    [/坚硬|硬实|硬质|hard/, 'deformation',0,18,'坚硬：形变 0–18'],
    [/轻微挤压|轻微形变/, 'deformation',3,15,'轻微挤压：形变 3–15'],
    [/有弹性|高弹|弹跳|弹性强|回弹快|快速回弹|bouncy/, 'rebound',70,100,'弹性：回弹 70–100'],
    [/黏|粘|缓慢恢复|回弹慢|慢回弹/, 'rebound',5,30,'缓慢恢复：回弹 5–30'],
    [/击退明显|强击退|击退强|击飞|推远/, 'knockback',65,100,'明显击退：65–100'],
    [/轻微击退|弱击退|击退小/, 'knockback',5,25,'轻微击退：5–25'],
    [/重击|沉重|厚重|heavy/, 'hitStop',60,95,'沉重：停顿 60–95'],
    [/重击|沉重|厚重|heavy/, 'shake',50,85,'沉重：震动 50–85'],
    [/轻快|利落|迅速/, 'hitStop',0,20,'轻快：停顿 0–20'],
    [/强震动|震动明显|震动强|强震屏/, 'shake',65,100,'强震动：65–100'],
    [/轻微震动|轻震|震动小/, 'shake',5,20,'轻震动：5–20'],
    [/飞溅|粒子多|大量粒子|粒子丰富/, 'particles',70,100,'丰富粒子：70–100'],
    [/少量粒子|粒子少/, 'particles',5,25,'少量粒子：5–25']
  ];
  for(const [pattern,key,min,max,label] of rules)if(pattern.test(positive))set(key,min,max,label);
  if(/很软|软软|软乎|一捏就扁/.test(positive))set('deformation',65,95,'柔软');
  if(/硬邦邦|硬梆梆|不容易变形|不易变形|压不动/.test(input))set('deformation',0,15,'难以压缩');
  if(/弹来弹去|弹起来|弹性十足|弹得高/.test(positive))set('rebound',80,100,'高回弹');
  if(/打不动|推不动|不容易推开/.test(input))set('knockback',0,15,'难以推动');
  if(/一打就飞|打得很远|飞出去|容易推开/.test(positive)&&!/不容易推开/.test(input))set('knockback',75,100,'容易推开');
  if(/不软|不要太软/.test(input))set('deformation',5,25,'较硬');
  if(/不硬|不要太硬/.test(input))set('deformation',45,75,'较软');
  if(/没什么弹性|没有弹性|不太弹|不弹/.test(input))set('rebound',0,20,'低弹性');
  if(/不要太强.*击退|击退不要太强/.test(input))set('knockback',10,35,'适度击退');
  const names:Record<Parameter,string[]>={deformation:['形变'],knockback:['击退'],rebound:['回弹'],hitStop:['停顿','卡帧'],shake:['震动','震屏'],particles:['粒子']};
  // Negation applies to a whole list: “不要震动和粒子”. Explicit numbers take precedence.
  for(const clause of input.split(/[，,。；;！!\n]/)){
    for(const [key,aliases] of Object.entries(names) as [Parameter,string[]][]){
      const negative=clause.match(/(?:不要(?!太)|不需要|关闭|取消|无|没有|零)(.*)/)?.[1]||'';
      if(aliases.some(name=>negative.includes(name)))set(key,0,0,`${aliases[0]}关闭：0`);
    }
  }
  for(const [key,aliases] of Object.entries(names) as [Parameter,string[]][]){
    const pattern=new RegExp(`(?:${aliases.join('|')})\\s*(?:指数|参数|效果)?\\s*(?:设为|改为|为|是|=|:|：)?\\s*(-?\\d+(?:\\.\\d+)?)`,'g');
    for(const match of input.matchAll(pattern)){const value=Number(match[1]);if(value<0||value>100){warnings.push(`${aliases[0]}应在 0–100 之间`);continue;}set(key,Math.round(value),Math.round(value),`${aliases[0]}固定：${Math.round(value)}`);}
  }
  return {bounds,matches,warnings,analogies};
}
$('generate-intent').onclick=()=>{
  if(!loaded)return;
  const description=$<HTMLTextAreaElement>('intent-text').value.trim(),parsed=parseIntent(description);
  if(parsed.warnings.length){$('intent-result').textContent=parsed.warnings.join('；')+'。请修改后再生成。';return;}
  if(!Object.keys(parsed.bounds).length){$('intent-result').textContent='未识别到手感条件。请使用柔软、有弹性、击退明显、轻快、沉重、不要震动等描述，或直接输入形变 20。';return;}
  intentBounds=parsed.bounds;
  if(labMode!=='ab')setMode('ab');else{abRound=1;champion=null;newPair();}
  const labels=(Object.keys(intentBounds) as Parameter[]).map(key=>{const [min,max]=intentBounds[key]!;return t(key)+' '+(min===max?min:`${min}–${max}`);});
  $('intent-result').textContent=(parsed.analogies.length?'推测材质：'+parsed.analogies.join('；')+'。':'')+'推荐范围：'+labels.join(' · ')+'。';
  if(Object.keys(intentBounds).length===6&&Object.values(intentBounds).every(range=>range![0]===range![1]))$('intent-result').textContent+=' 六项均已固定，因此 A/B 相同；放宽至少一项可继续比较。';
  labStatus('已按描述生成新一轮 A/B。','New A/B pair generated from your description.');
};
$('clear-intent').onclick=()=>{intentBounds={};$<HTMLTextAreaElement>('intent-text').value='';$('intent-result').textContent='条件已清除。首轮恢复大差异探索。';if(labMode==='ab'){abRound=1;champion=null;newPair();}};
