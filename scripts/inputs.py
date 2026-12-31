"""Pinned data inputs. Run from the repository root with Python 3.11+."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
import json
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / '.audit'
DATA = ROOT / 'data'
RAW = 'https://raw.githubusercontent.com/'
NE = RAW + 'nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_50m_'
CLIO = 'D/cliopatria.geojson.zip'
META = 'B/data/world/meta.json'
FILES = {
    CLIO: (RAW + 'Seshat-Global-History-Databank/cliopatria/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip',
           '20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003'),
    META: (RAW + 'irisfeng/global-timeline-map/eaf58a047c7a38df1f9ca2c8550db778b16c601b/data/world/meta.json',
           '7427928a568a9af4a05e3a2aa5017937103e01744b90e8757739fb4f71ee44c1'),
    'land.json': (NE+'land.geojson', 'e874b27a51d146452be360cafb3cc50c86001074a67d534113e6534682f9826b'),
    'lakes.json': (NE+'lakes.geojson', 'd350b75978b26fe839b797c2c529b2fb8f47fb3983c03f4964e36d5df9378a52'),
    'rivers.json': (NE+'rivers_lake_centerlines.geojson', 'f286e0ce978fde999ca2d7a78c764be08542e19b63cded52b05c12d5173ccc51'),
}
W = RAW + 'AWMC/geodata/7ecf8bccea2efe1e1e9df2daf6001942de73fb87/'
AWMC = [f'Cultural-Data/political_shading/{x}/{x}.geojson'
        for x in ('roman_empire_ce_117_extent', 'roman_empire_ce_200_provinces')]
ONLY_AUDIT = {
    'aligned.zip': ('https://github.com/ucmerced-giscenter/cliopatria/releases/download/v1.2-dev/Aligned_Cliopatria_v1.2_WGS84.zip',
                    '63008ea422cf4daa33be2ffa0339079b0e66ac4dfffcc8ce6f3908df445c8dec'),
    **{'W/'+x: (W+x, None) for x in AWMC},
    'place.json': ('https://pleiades.stoa.org/places/423025/json', None),
    'athens.json': ('https://pleiades.stoa.org/places/579885/json', None),
}


def ensure(files):
    for name, (url, checksum) in files.items():
        path = CACHE / name
        if not path.exists():
            print('Downloading', name, flush=True)
            path.parent.mkdir(exist_ok=True, parents=True)
            with urllib.request.urlopen(url, timeout=180) as response:
                raw = response.read()
            if checksum and sha256(raw).hexdigest() != checksum:
                raise ValueError(f'Changed upstream input: {name}. Re-audit before updating.')
            path.write_bytes(raw)
        if checksum and sha256(path.read_bytes()).hexdigest() != checksum:
            raise ValueError(f'Checksum mismatch: {name}')


def read(path):
    return json.loads(path.read_bytes())


def rows(name):
    # Both pinned archives serialize one complete feature per line.
    count = 0
    with ZipFile(CACHE / name) as archive, archive.open(archive.namelist()[0]) as stream:
        for line in stream:
            if b'"properties"' in line and b'"geometry"' in line:
                count += 1
                yield json.loads(line.rstrip(b',\r\n'))
    if count != (13246 if name == CLIO else 159681):
        raise ValueError(f'Unexpected row count for {name}: {count}')
