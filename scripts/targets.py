from pathlib import Path
from PIL import Image
import re

root = Path(__file__).resolve().parents[1]
out = root / 'assets'
out.mkdir(exist_ok=True)
for key, name in [('gut','肠-行走加攻击'),('lung','肺-攻击'),('brain','脑-受击'),('heart','心-受击'),('liver','肝-受击')]:
    path = Path('E:/unity/五脏庙/Assets/Resources/怪') / (name+'.png')
    im = Image.open(path).convert('RGBA')
    meta = path.with_suffix('.png.meta').read_text(encoding='utf-8')
    rect = re.search(r'rect:\s+serializedVersion: \d+\s+x: (\d+)\s+y: (\d+)\s+width: (\d+)\s+height: (\d+)',meta)
    x,y,w,h = map(int,rect.groups()) if rect else (0,0,640 if key in ('gut','lung') else 1280,640)
    frame = im.crop((x, im.height-y-h, x+w, im.height-y))
    bounds = frame.getbbox()
    frame = frame.crop(bounds)
    frame.save(out / (key+'.png'))
    print(key, (x,y,w,h), frame.size)
