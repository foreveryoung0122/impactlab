from pathlib import Path
root=Path(__file__).resolve().parents[1]
p=root/'index.html';s=p.read_text(encoding='utf-8');a=s.index('        <section class="experiments">');b=s.index('        </section>',a)+len('        </section>');block=s[a:b];s=s[:a]+s[b:];pos=s.index('        <div class="telemetry');s=s[:pos]+block+'\n'+s[pos:];p.write_text(s,encoding='utf-8')
p=root/'src/app.ts';s=p.read_text(encoding='utf-8').replace("recommend:'AI 推荐'","recommend:'武器推荐'").replace("recommend:'AI Recommend'","recommend:'Weapon preset'")
s=s.replace('const theta=Math.atan2(-event.direction.y,-event.direction.x)+(Math.random()-.5)*(selected.sharpness>70?1.5:4.5)','const theta=selected.id===\'orb\'?Math.random()*Math.PI*2:Math.atan2(-event.direction.y,-event.direction.x)+(Math.random()-.5)*(selected.sharpness>70?1.5:4.5)')
p.write_text(s,encoding='utf-8')
