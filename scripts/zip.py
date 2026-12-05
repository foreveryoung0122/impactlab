from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
root = Path(__file__).resolve().parents[1]
folder = root / 'release' / 'ImpactLab'
with ZipFile(root / 'release' / 'ImpactLab.zip', 'w', ZIP_DEFLATED) as archive:
    for file in folder.rglob('*'):
        if not file.is_file():
            continue
        info = ZipInfo(file.relative_to(folder.parent).as_posix())
        info.create_system = 3
        info.external_attr = (0o100755 if file.suffix == '.command' else 0o100644) << 16
        info.compress_type = ZIP_DEFLATED
        archive.writestr(info, file.read_bytes())
print('Portable ZIP created with macOS executable permissions.')
