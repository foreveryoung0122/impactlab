// Each side runs the same simulation with independent state and its own parameters.
function captureSimulation(){return {talismans:copyTalismans(attachedTalismans),rings:blastRings.map(r=>({...r})),body:{...body},weaponPosition:{...weaponPosition},weaponAngle,particles:particles.map(p=>({...p})),pierces:pierces.map(p=>({...p})),trail:trail.map(p=>({...p})),impactDirection:{...impactDirection},impactLocal:{...impactLocal},lastImpact,cooldown,hitStop,shakeTime,shakeStrength,hitBadgeTime,displaySpeed,hitCount,lastForce};}
type Simulation=ReturnType<typeof captureSimulation>;
function restoreSimulation(s:Simulation){attachedTalismans=copyTalismans(s.talismans);blastRings=s.rings.map(r=>({...r}));Object.assign(body,s.body);Object.assign(weaponPosition,s.weaponPosition);weaponAngle=s.weaponAngle;particles=s.particles.map(p=>({...p}));pierces=s.pierces.map(p=>({...p}));trail=s.trail.map(p=>({...p}));impactDirection={...s.impactDirection};impactLocal={...s.impactLocal};lastImpact=s.lastImpact;cooldown=s.cooldown;hitStop=s.hitStop;shakeTime=s.shakeTime;shakeStrength=s.shakeStrength;hitBadgeTime=s.hitBadgeTime;displaySpeed=s.displaySpeed;hitCount=s.hitCount;lastForce=s.lastForce;}
type ComparisonScene={state:Simulation;elapsed:number;running:boolean;hit:boolean};
let comparisonScenes:Record<'A'|'B',ComparisonScene>|null=null;
function comparisonBusy(){return !!comparisonScenes&&(comparisonScenes.A.running||comparisonScenes.B.running);}
function comparisonDiagnostics(){return comparisonScenes?Object.fromEntries((['A','B'] as const).map(side=>[side,{running:comparisonScenes![side].running,hit:comparisonScenes![side].hit,elapsed:comparisonScenes![side].elapsed,weaponPosition:comparisonScenes![side].state.weaponPosition,lastImpact:comparisonScenes![side].state.lastImpact}])):null;}
function resetComparison(){
  const live=captureSimulation();$('recenter').click();const fresh=()=>({state:captureSimulation(),elapsed:0,running:false,hit:false});comparisonScenes={A:fresh(),B:fresh()};restoreSimulation(live);
}
function startComparisonTrial(side:'A'|'B'){
  if(!comparisonScenes||!abPair)return;
  const live=captureSimulation();$('recenter').click();comparisonScenes[side]={state:captureSimulation(),elapsed:0,running:true,hit:false};restoreSimulation(live);
  trialSeen.delete(side);abSide=side;applyValues(abPair[side]);refreshLabUI();
}
function drawComparison(dt:number,now:number){
  if(!comparisonScenes||!abPair)return;
  const live=captureSimulation(),liveParams={...parameters},originalViewport={...viewport};
  const dpr=Math.min(devicePixelRatio||1,2),half=originalViewport.width/2;
  for(const [index,side] of (['A','B'] as const).entries()){
    const scene=comparisonScenes[side];restoreSimulation(scene.state);Object.assign(parameters,abPair[side]);
    if(scene.running){
      scene.elapsed+=dt;
      const endX=home.x+Math.min(...contour.map(p=>p.x))-selected.radius;
      const travel=clamp((scene.elapsed-.18)/.42,0,1);
      if(!scene.hit){weaponPosition.x=260+(endX-260)*travel;weaponPosition.y=home.y-55*Math.sin(travel*Math.PI);weaponAngle=-.9+travel*1.25;}
      if(scene.elapsed>=.6&&!scene.hit){
        scene.hit=true;weaponPosition.x=endX;weaponPosition.y=home.y;
        emitImpact({hitPosition:{x:endX+selected.radius,y:home.y},direction:{x:1,y:0},speed:1800,force:Math.min(16000,1800*selected.mass*selected.impactMultiplier*.32),weaponId:selected.id,mass:selected.mass,contactArea:selected.contactArea,sharpness:selected.sharpness});
      }
      if(scene.hit){const retreat=clamp((scene.elapsed-.7)/.35,0,1);weaponPosition.x=endX-(endX-260)*retreat;weaponAngle=.35-retreat*.57;}
      if(scene.elapsed>=(selected.id==='orb'?2.6:2)){scene.running=false;trialSeen.add(side);$('ab-status').textContent=bilingual(`已测试 ${[...trialSeen].join('、')} · 选择更喜欢的一组`,`Tested ${[...trialSeen].join(', ')} · Choose your favorite`);refreshLabUI();}
    }
    update(dt,now);scene.state=captureSimulation();
    viewport={width:originalViewport.width,height:originalViewport.height,scale:Math.min(half/950,originalViewport.height/580),left:0,top:0};viewport.left=index*half+half/2-450*viewport.scale;viewport.top=(originalViewport.height-580*viewport.scale)/2;
    ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.beginPath();ctx.rect(index*half,0,half,originalViewport.height);ctx.clip();draw(now);ctx.restore();
  }
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.strokeStyle='#60756b';ctx.beginPath();ctx.moveTo(half,0);ctx.lineTo(half,originalViewport.height);ctx.stroke();ctx.font='bold 18px sans-serif';ctx.fillStyle='#e9c29a';ctx.textAlign='center';ctx.fillText('A',half/2,30);ctx.fillText('B',half*1.5,30);ctx.restore();
  viewport=originalViewport;restoreSimulation(live);Object.assign(parameters,liveParams);
}
for(const id of ['previous-weapons','next-weapons'])$(id).onclick=()=>{weaponPage=1-weaponPage;updateWeaponUI();};

// Normalize transparent margins and authored orientation at render time. Source PNGs stay intact.
const normalizedWeapons=new Map<string,HTMLCanvasElement>();
for(const weapon of weapons){
  const source=weaponImages.get(weapon.id)!;
  void readyImage(source).then(()=>{
    const scratch=document.createElement('canvas');scratch.width=scratch.height=Math.ceil(Math.hypot(source.width,source.height));const c=scratch.getContext('2d')!;
    c.translate(scratch.width/2,scratch.height/2);c.rotate(weapon.id==='hammer'?-Math.PI/4:weapon.id==='sword'?Math.PI:0);c.drawImage(source,-source.width/2,-source.height/2);
    const pixels=c.getImageData(0,0,scratch.width,scratch.height).data;let x0=scratch.width,y0=scratch.height,x1=0,y1=0;
    for(let y=0;y<scratch.height;y++)for(let x=0;x<scratch.width;x++)if(pixels[(y*scratch.width+x)*4+3]>10){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
    if(x1<x0)return;const result=document.createElement('canvas');result.width=x1-x0+1;result.height=y1-y0+1;result.getContext('2d')!.drawImage(scratch,x0,y0,result.width,result.height,0,0,result.width,result.height);normalizedWeapons.set(weapon.id,result);
    const icon=$('weapon-'+weapon.id).querySelector('img')!;icon.src=result.toDataURL();
  }).catch(()=>{});
}
