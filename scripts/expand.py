from pathlib import Path
p=Path('src/app.ts');s=p.read_text(encoding='utf-8')
s=s.replace('assets/scratcher.svg','assets/scratcher.png').replace('assets/sword.svg','assets/sword.png').replace('assets/ruler.svg','assets/ruler.png').replace('assets/talisman.svg','assets/talisman.png')
pos=s.index('\n];',s.index('const weapons:'))
s=s[:pos]+''',
  {id:'classic-hammer',nameZh:'重型战锤',nameEn:'War Hammer',imageSrc:'锤.png',mass:8.5,impactMultiplier:1.45,contactArea:72,sharpness:5,knockbackMultiplier:1.25,height:170,head:.16,radius:31,typeZh:'重型',typeEn:'HEAVY'},
  {id:'classic-sword',nameZh:'骑士长剑',nameEn:'Longsword',imageSrc:'剑.png',mass:2.2,impactMultiplier:1.05,contactArea:12,sharpness:92,knockbackMultiplier:.45,height:190,head:0,radius:6,typeZh:'锐器',typeEn:'BLADE'},
  {id:'classic-club',nameZh:'荆棘钉棒',nameEn:'Spiked Club',imageSrc:'棒.png',mass:4.8,impactMultiplier:1.15,contactArea:40,sharpness:36,knockbackMultiplier:.85,height:165,head:.19,radius:23,typeZh:'钝器',typeEn:'BLUNT'},
  {id:'classic-orb',nameZh:'实心铁球',nameEn:'Iron Orb',imageSrc:'铁球.png',mass:11,impactMultiplier:1.25,contactArea:90,sharpness:0,knockbackMultiplier:1.6,height:78,head:.5,radius:37,typeZh:'重型',typeEn:'HEAVY'}'''+s[pos:]
s=s.replace("let selected = weapons[0];","let selected = weapons[0];\nlet weaponPage=0;")
s=s.replace("button.classList.toggle('selected',weapon===selected);", "button.hidden=Math.floor(weapons.indexOf(weapon)/4)!==weaponPage;button.classList.toggle('selected',weapon===selected);")
s=s.replace("  $('current-weapon').textContent", "  $('weapon-page').textContent=(weaponPage+1)+' / 2';\n  $('current-weapon').textContent")
s=s.replace("selectWeapon(weapons[n-1])","selectWeapon(weapons[weaponPage*4+n-1])")
s=s.replace('release();selected=weapon;', 'release();selected=weapon;weaponPage=Math.floor(weapons.indexOf(weapon)/4);')
s=s.replace("selected.id==='sword'", "selected.id.endsWith('sword')").replace("selected.id!=='sword'", "!selected.id.endsWith('sword')")
s=s.replace("monster.src='assets/gut.png'","monster.src='assets/slime.svg'")
s=s.replace('update(dt,now);draw(now);',"if(labMode==='ab'&&abPair){drawComparison(dt,now);}else{update(dt,now);draw(now);}")
s=s.replace('targetId:activeTarget.id,labMode', 'targetId:activeTarget.id,weaponPage,comparison:comparisonDiagnostics(),labMode')
p.write_text(s,encoding='utf-8')
p=Path('src/targets.ts');s=p.read_text(encoding='utf-8');s=s.replace('const targets:TargetPreset[]=[',"const targets:TargetPreset[]=[\n  {id:'slime',zh:'普通史莱姆',en:'Slime',organ:'基础',description:'',english:'',viscosity:.25,values:{deformation:65,knockback:55,rebound:60,hitStop:45,shake:40,particles:55}},")
s=s.replace("'assets/'+target.id+'.png'", "'assets/'+target.id+(target.id==='slime'?'.svg':'.png')")
s=s.replace('assets/${target.id}.png','assets/${target.id}${target.id===\'slime\'?\'.svg\':\'.png\'}')
s=s.replace("'test-a':['▶ 试打 A','▶ Play A'],'test-b':['▶ 试打 B','▶ Play B'],'choose-a':['选择 A 胜出','Prefer A'],'choose-b':['选择 B 胜出','Prefer B']", "'test-a':['▶ 测试','▶ Test'],'test-b':['▶ 测试','▶ Test'],'choose-a':['A','A'],'choose-b':['B','B']")
s=s.replace("  $('ab-panel').hidden", "  $('arena').classList.toggle('comparing',labMode==='ab');$('comparison-controls').hidden=labMode!=='ab';\n  $('ab-panel').hidden")
s=s.replace("$('ab-status').textContent='';refreshLabUI();", "$('ab-status').textContent='';resetComparison();refreshLabUI();")
a=s.index("  $('recenter').click();abSide=side;",s.index('function trial('));b=s.index('\n}',a)
s=s[:a]+"  startComparisonTrial(side);"+s[b:]
s=s.replace("if(!abPair||trialSeen.size<2)return;", "if(!abPair||trialSeen.size<2||comparisonBusy())return;")
s=s.replace("disabled=trialSeen.size<2", "disabled=trialSeen.size<2||comparisonBusy()")
p.write_text(s,encoding='utf-8')
p=Path('index.html');s=p.read_text(encoding='utf-8');s=s.replace('<button id="test-a">▶ 试打 A</button><button id="test-b">▶ 试打 B</button><button id="choose-a">选择 A 胜出</button><button id="choose-b">选择 B 胜出</button>','')
s=s.replace('        <section class="target-library">','''        <div id="comparison-controls" hidden><div><button id="test-a">▶ 测试</button><button id="choose-a" aria-label="选择 A">A</button></div><div><button id="test-b">▶ 测试</button><button id="choose-b" aria-label="选择 B">B</button></div></div>
        <section class="target-library">''')
s=s.replace('<div class="weapon-grid" id="weapons"></div>','<div class="weapon-grid" id="weapons"></div><div class="weapon-pagination"><button id="previous-weapons" aria-label="上一页">←</button><span id="weapon-page">1 / 2</span><button id="next-weapons" aria-label="下一页">→</button></div>')
p.write_text(s,encoding='utf-8')
