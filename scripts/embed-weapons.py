from pathlib import Path
import base64,json
paths={'hammer':'assets/scratcher.png','sword':'assets/sword.png','club':'assets/ruler.png','orb':'assets/talisman.png','classic-hammer':'锤.png','classic-sword':'剑.png','classic-club':'棒.png','classic-orb':'铁球.png'}
data={key:'data:image/png;base64,'+base64.b64encode(Path(path).read_bytes()).decode() for key,path in paths.items()}
p=Path('src/app.ts');s=p.read_text(encoding='utf-8');s='const embeddedWeaponImages:Record<string,string>='+json.dumps(data)+';\n'+s
s=s.replace('img.src=weapon.imageSrc;weaponImages.set', 'img.src=embeddedWeaponImages[weapon.id]||weapon.imageSrc;weaponImages.set')
p.write_text(s,encoding='utf-8')
