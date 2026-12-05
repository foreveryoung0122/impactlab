from pathlib import Path
root=Path(__file__).resolve().parents[1]
p=root/'src/app.ts'
s=p.read_text(encoding='utf-8')
s=s.replace("nameZh:'重型战锤', nameEn:'War Hammer', imageSrc:'锤.png'", "nameZh:'痒痒挠', nameEn:'Back Scratcher', imageSrc:'assets/scratcher.svg'")
s=s.replace('mass:8.5, impactMultiplier:1.45, contactArea:72, sharpness:5, knockbackMultiplier:1.25', 'mass:1.1, impactMultiplier:.8, contactArea:48, sharpness:5, knockbackMultiplier:.5')
s=s.replace("nameZh:'骑士长剑', nameEn:'Longsword', imageSrc:'剑.png'", "nameZh:'桃木剑', nameEn:'Peachwood Sword', imageSrc:'assets/sword.svg'")
s=s.replace("nameZh:'荆棘钉棒', nameEn:'Spiked Club', imageSrc:'棒.png'", "nameZh:'三角尺', nameEn:'Set Square', imageSrc:'assets/ruler.svg'")
s=s.replace("nameZh:'实心铁球', nameEn:'Iron Orb', imageSrc:'铁球.png'", "nameZh:'爆破符', nameEn:'Blast Talisman', imageSrc:'assets/talisman.svg'")
s=s.replace("typeZh:'重型', typeEn:'HEAVY'", "typeZh:'扫击', typeEn:'SWEEP'",1)
s=s.replace("typeZh:'重型', typeEn:'HEAVY'", "typeZh:'爆破', typeEn:'BLAST'")
s=s.replace("typeZh:'钝器', typeEn:'BLUNT'", "typeZh:'敲击', typeEn:'TAP'")
s=s.replace("const monster=new Image();monster.src='怪物.png';", "let monster=new Image();monster.src='assets/gut.png';")
s=s.replace('const width=382,height=width*monster.naturalHeight/monster.naturalWidth;', 'const height=245,width=height*monster.naturalWidth/monster.naturalHeight;')
s=s.replace("Object.assign(parameters,defaultImpactParameters)","Object.assign(parameters,activeTarget.values)")
s=s.replace('const spring=16+parameters.rebound*.7,damping=5+parameters.rebound*.035;', 'const spring=16+parameters.rebound*.7,damping=5+parameters.rebound*.035+activeTarget.viscosity*9;')
s=s.replace('body.dentV*(5+parameters.rebound*.04)', 'body.dentV*(5+parameters.rebound*.04+activeTarget.viscosity*12)')
s=s.replace("function selectWeapon(weapon:WeaponConfig){", "function selectWeapon(weapon:WeaponConfig){if(labMode==='ab')return;")
s=s.replace("if(!loaded||event.button!==0", "if(labMode==='ab')return;\n  if(!loaded||event.button!==0")
s=s.replace("getState:()=>({weaponId", "getState:()=>({targetId:activeTarget.id,labMode,round:abRound,abSide,abPair,records:labRecords.length,weaponId")
s=s.replace("localStorage.setItem('impact-lab-contour-v1'", "localStorage.setItem('impact-lab-contour-'+activeTarget.id")
s=s.replace("  updateWeaponUI();try", "  updateWeaponUI();if(typeof refreshLabUI==='function' && document.getElementById('target-gut'))refreshLabUI();try")
p.write_text(s,encoding='utf-8')
p=root/'index.html';s=p.read_text(encoding='utf-8')
start=s.index('        <div class="telemetry">');end=s.index('\n',start)
tele=s[start:end];s=s[:start]+s[end:];s=s.replace('        <div class="arena"',tele+'\n        <div class="arena"')
insert='''        <section class="target-library">
          <div class="weapon-heading"><span class="eyebrow">01 / TARGET LIBRARY · 五脏庙</span><small>Tiny Trouble Temple</small></div>
          <div id="targets" class="target-grid"></div>
          <div class="target-details"><p id="material-note"></p><div><button id="save-target">保存预设</button><button id="default-target">恢复默认</button></div></div>
        </section>
        <section class="experiments">
          <div class="mode-tabs"><button id="free-mode" aria-pressed="true">自由调试</button><button id="ab-mode" aria-pressed="false">随机 A/B 对照</button><button id="library-mode" aria-pressed="false">方案数据库</button></div>
          <div id="ab-panel" hidden><p id="ab-description"></p><div class="ab-controls"><button id="test-a">▶ 试打 A</button><button id="test-b">▶ 试打 B</button><button id="choose-a">选择 A 胜出</button><button id="choose-b">选择 B 胜出</button><button id="save-winner">保存胜出方案</button></div><p id="ab-status" role="status"></p></div>
          <div id="database-panel" hidden><div class="ab-controls"><button id="export-records">导出 JSON</button><button id="import-records">导入 JSON</button><input id="records-file" type="file" accept=".json" hidden></div><div id="records"></div></div>
          <p id="lab-status" role="status"></p>
        </section>
'''
s=s.replace('        <div class="weapon-heading">',insert+'        <div class="weapon-heading">',1)
s=s.replace('<b>ARACHNID — 01</b>','<b id="target-name">大肠杆菌 · 肠</b>')
p.write_text(s,encoding='utf-8')
p=root/'scripts/portable.cjs';s=p.read_text(encoding='utf-8').replace("'index.html','style.css'","'index.html','assets','style.css'");p.write_text(s,encoding='utf-8')
svgs={
'scratcher':'<path d="M47 55V185H57V55" fill="#b98b54"/><path d="M32 58V18H39V38H44V12H51V38H56V10H63V38H68V17H75V55L65 70H42Z" fill="#e3bf82" stroke="#76573d" stroke-width="3"/>',
'sword':'<path d="M50 5L64 29L59 137H41L36 29Z" fill="#ca9060" stroke="#73462e" stroke-width="3"/><path d="M50 22V131" stroke="#f4c58d" stroke-width="3"/><path d="M23 137H77V147H56V185H44V147H23Z" fill="#865333" stroke="#d4a471" stroke-width="3"/>',
'ruler':'<path d="M18 15L85 178H18Z M33  eighty" fill="none"/><path d="M18 15L85 178H18Z M32  eighty" fill="#b9d8c0" fill-opacity=".8" stroke="#e2f1cf" stroke-width="4"/><path d="M32 87L63 162H32Z" fill="#263b38"/><path d="M18 60H27M18 80H27M18 100H27M18 120H27M18 140H27M18 160H27" stroke="#34594b" stroke-width="3"/>',
'talisman':'<path d="M16 12H84V188L69 178L52 190L35 178L16 187Z" fill="#eed083" stroke="#bc853e" stroke-width="3"/><path d="M30 33H70M50 24V57M32 67L67 85L35 107L69 128M50 63V163M28 143H72M35 163L50 176L66 157" fill="none" stroke="#b74535" stroke-width="6"/>'}
for name,body in svgs.items():
    body=body.replace(' M32  eighty','').replace('<path d="M18 15L85 178H18Z M33  eighty" fill="none"/>','')
    (root/'assets'/f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="200" viewBox="0 0 100 200">{body}</svg>',encoding='utf-8')
