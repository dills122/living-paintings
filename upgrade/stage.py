"""Rebuild the separate engine trial without modifying the judged scene folders."""
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'upgrade'
STUDIO = ROOT / 'runs/engine-upgrade/studio'
ENGINE = ROOT / 'node_modules/ordinary-hours'
VERSION = json.loads((ROOT / 'package.json').read_text())['dependencies']['ordinary-hours']


def copy(folder, dest):
    shutil.copytree(folder, dest, dirs_exist_ok=True, ignore=shutil.ignore_patterns(
        'node_modules', '.DS_Store', 'evidence'))


def main():
    # The package includes the original scene import paths alongside its new name.
    if not (ENGINE / 'package.json').is_file() or json.loads(
            (ENGINE / 'package.json').read_text())['version'] != VERSION:
        raise SystemExit(f'Run npm ci to install ordinary-hours@{VERSION}')
    STUDIO.mkdir(parents=True, exist_ok=True)
    copy(ENGINE / 'dist', STUDIO / 'engine')
    for name in ('package.json', 'package-lock.json', '.node-version'):
        shutil.copyfile(ROOT / name, STUDIO / name)
    for name in ('jam', 'gallery'):
        copy(ROOT / name, STUDIO / name)
        copy(SOURCE / name, STUDIO / name)
    for name in ('audit.js', 'verify.js', 'observe.cjs'):
        dest = STUDIO / 'director' / name
        dest.parent.mkdir(exist_ok=True)
        shutil.copyfile(ROOT / 'director' / name, dest)

    catalogue = json.loads((ROOT / 'gallery/catalogue.json').read_text())
    for seat in ['starter', *(row['id'] for row in catalogue)]:
        source = ROOT / 'scenes' / seat
        dest = STUDIO / 'scenes' / seat
        copy(source, dest)
        frozen = json.loads((source / 'manifest.json').read_text())
        assert frozen['engine'] == '0.3.0-alpha.1'
        frozen['engine'] = VERSION
        if 'engineRevision' in frozen:
            frozen['engineRevision'] = 'c2b847e5c3dec4cdd84929ee7e0255c05a7dae2d'
        if seat == 'starter':
            (dest / 'manifest.json').write_text(json.dumps(frozen, indent=2) + '\n')
            continue
        proof = SOURCE / 'proofs' / seat
        submitted = json.loads((proof / 'manifest.json').read_text())
        if submitted != frozen:
            raise ValueError(f'{seat} changed more than the engine')
        for file in ('manifest.json', 'upgrade.test.js', 'speed.json'):
            shutil.copyfile(proof / file, dest / file)
        # Keep evidence read-only in practice by giving the trial its own copies.
        for file in ('first.png', 'before.png', 'during.png', 'after.png', 'motion.webm'):
            (dest / 'evidence').mkdir(exist_ok=True)
            src = source / 'evidence' / file
            if file == 'motion.webm' and not src.exists():
                continue  # The source checkout ships recordings separately.
            to = dest / 'evidence' / file
            if not to.exists() or to.stat().st_mtime_ns != src.stat().st_mtime_ns:
                shutil.copy2(src, to)

    print('Ready:', STUDIO)


if __name__ == '__main__':
    main()
