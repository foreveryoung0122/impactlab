type AttachedTalisman={local:Vec2;remaining:number;fade:number;event:ImpactEvent;values:ImpactParameters};
let attachedTalismans:AttachedTalisman[]=[];
let blastRings:{x:number;y:number;life:number;sparks:number}[]=[];
function copyTalismans(items:AttachedTalisman[]){return items.map(item=>({...item,local:{...item.local},event:{...item.event,hitPosition:{...item.event.hitPosition},direction:{...item.event.direction}},values:{...item.values}}));}
function talismanPosition(item:AttachedTalisman){const p=deform(item.local),c=Math.cos(body.angle),s=Math.sin(body.angle);return{x:body.x+p.x*c-p.y*s,y:body.y+p.x*s+p.y*c};}
function attachTalisman(event:ImpactEvent){
  const active=attachedTalismans.filter(item=>item.fade<0);
  if(active.length>=5){active[0].fade=.3;active[0].remaining=-1;}
  const dx=event.hitPosition.x-body.x,dy=event.hitPosition.y-body.y,c=Math.cos(body.angle),s=Math.sin(body.angle);
  attachedTalismans.push({local:{x:(dx*c+dy*s)*.7,y:(-dx*s+dy*c)*.7},remaining:1,fade:-1,event:{...event},values:{...parameters}});
  cooldown=.08;
}
function updateTalismans(dt:number){
  if(showBounds)return;
  for(const item of [...attachedTalismans]){
    if(item.fade>=0){item.fade-=dt;if(item.fade<=0)attachedTalismans=attachedTalismans.filter(p=>p!==item);continue;}
    item.remaining-=dt;if(item.remaining>0)continue;
    const position=talismanPosition(item),previousWeapon=selected,previousValues={...parameters};
    selected=weapons.find(weapon=>weapon.id==='orb')!;Object.assign(parameters,item.values);
    resolveImpact({...item.event,hitPosition:position});
    selected=previousWeapon;Object.assign(parameters,previousValues);
    blastRings.push({...position,life:.85,sparks:Math.round(item.values.particles*.65)});attachedTalismans=attachedTalismans.filter(p=>p!==item);
  }
  for(const ring of blastRings)ring.life-=dt;blastRings=blastRings.filter(r=>r.life>0);
}
function drawTalismans(){
  const img=normalizedWeapons.get('orb')||weaponImages.get('orb')!;
  for(const item of attachedTalismans){const p=talismanPosition(item);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(body.angle);ctx.globalAlpha=item.fade>=0?item.fade/.3:1;ctx.shadowColor='#ffbc58';ctx.shadowBlur=8+Math.sin(item.remaining*30)*5;ctx.drawImage(img,-12,-25,24,50);ctx.shadowBlur=0;ctx.fillStyle='#fff0ba';ctx.font='11px monospace';ctx.textAlign='center';if(item.fade<0)ctx.fillText(item.remaining.toFixed(1),0,-30);ctx.restore();}
  for(const ring of blastRings){
    const age=.85-ring.life,fade=ring.life/.85,radius=18+160*(1-Math.exp(-age*5));
    ctx.save();ctx.translate(ring.x,ring.y);ctx.globalCompositeOperation='lighter';
    // A hot core gives way to an expanding orange halo.
    const glow=ctx.createRadialGradient(0,0,0,0,0,radius);
    glow.addColorStop(0,`rgba(255,245,190,${Math.max(0,1-age*7)})`);
    glow.addColorStop(.25,`rgba(255,173,38,${fade*.42})`);
    glow.addColorStop(.65,`rgba(255,65,12,${fade*.2})`);glow.addColorStop(1,'rgba(255,40,0,0)');
    ctx.fillStyle=glow;ctx.fillRect(-radius,-radius,radius*2,radius*2);
    for(let layer=0;layer<2;layer++){
      ctx.globalAlpha=fade*fade*(layer?.45:.9);ctx.strokeStyle=layer?'#ff6a22':'#ffe4a0';ctx.lineWidth=(layer?7:3)*fade;
      ctx.beginPath();ctx.arc(0,0,radius*(layer?.8:1),0,Math.PI*2);ctx.stroke();
    }
    // Stable per-index trajectories keep A/B replay visuals comparable.
    ctx.lineCap='round';ctx.shadowColor='#ff8d23';ctx.shadowBlur=7;
    for(let i=0;i<ring.sparks;i++){
      const angle=i*2.399963,speed=130+(i*73%290),time=age,travel=speed*(1-Math.exp(-time*2.2))/2.2;
      const x=Math.cos(angle)*travel,y=Math.sin(angle)*travel+90*time*time;
      const tail=10+22*fade,dx=Math.cos(angle)*tail,dy=Math.sin(angle)*tail;
      ctx.globalAlpha=fade*Math.min(1,ring.life*4);ctx.strokeStyle=i%3===0?'#fff7c6':i%3===1?'#ffb536':'#ff6030';ctx.lineWidth=i%4===0?3:1.6;
      ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle='#fff8dc';ctx.fillRect(x-1.3,y-1.3,2.6,2.6);
    }
    if(age<.13){ctx.globalAlpha=(1-age/.13)*.9;ctx.fillStyle='#fff2b5';ctx.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?9:45+age*180;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();}
    ctx.restore();
  }
}
