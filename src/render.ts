function texturedTriangle(source:CanvasImageSource,a:Vec2,b:Vec2,c:Vec2,pa:Vec2,pb:Vec2,pc:Vec2){
  const det=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(Math.abs(det)<.001)return;
  const m11=((pb.x-pa.x)*(c.y-a.y)-(pc.x-pa.x)*(b.y-a.y))/det;
  const m12=((pb.y-pa.y)*(c.y-a.y)-(pc.y-pa.y)*(b.y-a.y))/det;
  const m21=((pc.x-pa.x)*(b.x-a.x)-(pb.x-pa.x)*(c.x-a.x))/det;
  const m22=((pc.y-pa.y)*(b.x-a.x)-(pb.y-pa.y)*(c.x-a.x))/det;
  ctx.save();ctx.beginPath();
  // Small clip overlap prevents hairline cracks between adjoining triangles.
  const center={x:(pa.x+pb.x+pc.x)/3,y:(pa.y+pb.y+pc.y)/3};
  for(const [i,p] of [pa,pb,pc].entries()){const dx=p.x-center.x,dy=p.y-center.y,len=Math.hypot(dx,dy)||1;const x=p.x+dx/len*.32,y=p.y+dy/len*.32;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
  ctx.closePath();ctx.clip();ctx.transform(m11,m12,m21,m22,pa.x-m11*a.x-m21*a.y,pa.y-m12*a.x-m22*a.y);ctx.drawImage(source,0,0);ctx.restore();
}
function drawPierces(){
  for(const effect of pierces){const fade=effect.life/.24,length=65+effect.strength*110;
    ctx.save();ctx.translate(effect.position.x,effect.position.y);ctx.rotate(Math.atan2(effect.direction.y,effect.direction.x));ctx.globalAlpha=fade;ctx.shadowColor='#bce8ff';ctx.shadowBlur=14;ctx.fillStyle='#edfaff';
    ctx.beginPath();ctx.moveTo(-length*.35,0);ctx.lineTo(0,-3-effect.strength*2);ctx.lineTo(length,0);ctx.lineTo(0,3+effect.strength*2);ctx.closePath();ctx.fill();
    ctx.lineWidth=1.3;ctx.strokeStyle='#9ad9f2';ctx.beginPath();ctx.moveTo(-12,-23);ctx.lineTo(15,24);ctx.moveTo(-12,23);ctx.lineTo(15,-24);ctx.stroke();
    ctx.shadowBlur=0;ctx.globalAlpha=fade*.65;ctx.strokeStyle='#d1f2ff';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,7+(1-fade)*12,16+(1-fade)*24,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
}
