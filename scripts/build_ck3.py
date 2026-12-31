"""Build a private, reproducible sidecar from the user's CK3 installation."""
from pathlib import Path
import argparse
import csv
import gzip
import json
import re
import subprocess

from inputs import ROOT
from ck3_data import (files, landed, histories, people, families, translations, date_number, records, fields)
from ck3_boundaries import boundaries
from ck3_history import spatial_index

LOCAL = ROOT / '.local-ck3'
STARTS = [8670101, 10660915, 11781001]


def trim(rows):
    current, changes = {}, []
    for r in rows:
        if r[0] <= STARTS[0]:
            current[r[1]] = r
        else:
            changes.append(r)
    return sorted(current.values(), key=lambda r: r[0]) + changes


def provinces(game, bars, counties):
    # The first barony in a county is the default seat. Only use its explicit
    # dated culture and rite/faith data, never the holder's personal attributes.
    seats = {}
    for pid, county in bars.values():
        if county in counties:
            seats.setdefault(county, str(pid))
    lookup = {pid: county for county, pid in seats.items()}
    events = {k: [] for k in counties}
    for pid, obj, src in records(game, 'history/provinces'):
        if pid not in lookup:
            continue
        for key, value in obj:
            at = date_number(key)
            if at and at > 11781231:
                continue
            for f, v in (value if at and isinstance(value, list) else [(key, value)]):
                if f in ('culture','rite','faith') and isinstance(v, str):
                    events[lookup[pid]].append([at or 0, f, v, src])
    return events


def roster(game):
    cast = []
    for book, obj, _ in records(game, 'common/bookmarks/bookmarks'):
        when = date_number(fields(obj)['start_date'])
        for label, entry in obj:
            if label != 'character' or not isinstance(entry, list):
                continue
            v = fields(entry)
            if v.get('display') == 'no':
                continue
            cast.append(dict(date=when, group=book, title=v.get('title'), id=v.get('history_id')))
    return cast


def build(game,compare=False):
    settings = game.parent / 'launcher/launcher-settings.json'
    version = json.loads(settings.read_text(encoding='utf-8-sig'))['rawVersion']
    starts = sorted({date_number(s) for file in files(game, 'common/bookmarks')
                     for s in re.findall(r'^\s*start_date\s*=\s*(\d+\.\d+\.\d+)',
                                         file.read_text(encoding='utf-8-sig'), re.M)})
    if starts != STARTS:
        raise ValueError(f'Unknown bookmarks: {starts}')
    parents, bars = landed(game)
    features, geo = boundaries(game, bars, compare)
    context = spatial_index(features)
    counties = {f['id'] for f in features}
    log = histories(game)
    human = people(game)
    meta = dict(version=version, starts=starts, geo=geo, characters=len(human),
                titleFiles=len(files(game, 'history/titles')),
                characterFiles=len(files(game, 'history/characters')),
                landedCounties=len({c for _, c in bars.values()}))
    print(meta, flush=True)
    geo['missingTitleFiles'] = len(counties - set(log))
    rows = {k: trim(v) for k, v in log.items()}

    def holders(keys):
        return {v for k in keys for _, f, v, _ in rows.get(k, []) if f == 'holder' and v != '0'}

    keep = set(counties)
    direct = holders(keep)
    # Include titular realms held by local rulers, not honorary family counties.
    keep.update(k for k in rows if k.startswith(('e_', 'h_', 'k_', 'd_')) and not k.startswith('d_laamp_')
                and any(f == 'holder' and val in direct for _, f, val, _ in rows[k]))
    pending = list(keep)
    while pending:
        k = pending.pop()
        refs = [parents.get(k)] + [v for _, f, v, _ in rows.get(k, [])
                                   if f in ('liege', 'de_jure_liege')]
        for ref in refs:
            if ref and ref != '0' and ref not in keep:
                pending.append(ref)
                keep.add(ref)
    name = translations(game)
    dynasties = families(game)
    names, titles = {}, {}
    provincial = provinces(game, bars, counties)
    for k in sorted(keep):
        changes = sorted(rows.get(k, []) + trim(provincial.get(k, [])), key=lambda r:r[0])
        titles[k] = dict(parent=parents.get(k, ''), events=changes)
        names[k] = name(k)
        for _, field, value, _ in changes:
            if field in ('name', 'culture', 'faith', 'rite'):
                names[value] = name(value)
    rulers = holders(keep)
    relevant = set(rulers)
    for key in rulers:
        p = human.get(key, {})
        relevant.update([p.get('father'), p.get('mother'), *p.get('children', [])])
        relevant.update(m[1] for m in p.get('marriages', []))
    persons = {}
    for key in sorted(relevant.intersection(human)):
        p = human[key]
        house = p.get('dynasty_house') or p.get('dynasty')
        label, dynasty = dynasties.get(house, ('', house))
        obj = {k: p[k] for k in ('birth', 'death', 'source') if k in p}
        if key in rulers:
            obj.update({k: p[k] for k in ('father','mother','children','marriages') if k in p})
        if house:
            obj['house'] = house
            obj['dynasty'] = dynasty
            names[house] = name(label or house)
            names[dynasty] = name(dynasties.get(dynasty, (label or dynasty,))[0])
        obj['label'] = name(p.get('name', key))
        persons[key] = obj
    return dict(schema=2, meta=meta, features=features, names=names, titles=titles, people=persons,
                roster=roster(game), context=context)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('game', type=Path, help='Crusader Kings III/game')
    cli.add_argument('--compare-legacy',action='store_true',help='Measure previous cell approximation on the same points')
    args = cli.parse_args()
    result = build(args.game.resolve(),args.compare_legacy)
    LOCAL.mkdir(exist_ok=True)
    tmp = LOCAL / 'atlas.tmp'
    raw = json.dumps(result, ensure_ascii=False, separators=(',', ':')).encode()
    tmp.write_bytes(gzip.compress(raw, compresslevel=6, mtime=0))
    subprocess.run(['node', str(ROOT / 'scripts/audit_ck3.mjs'), str(tmp)], check=True, cwd=ROOT)
    with (LOCAL / 'reports/coverage.csv').open(encoding='utf-8-sig', newline='') as f:
        result['annual'] = [[int(row[k]) for k in ('alive','resolved','B','C','historical')]
                            for row in csv.DictReader(f) if row['annual'] == '1']
    assert len(result['annual']) == 312
    raw = json.dumps(result, ensure_ascii=False, separators=(',', ':')).encode()
    tmp.write_bytes(gzip.compress(raw, compresslevel=6, mtime=0))
    tmp.replace(LOCAL / 'atlas.json.gz')
    print('Local atlas ready:', LOCAL)


if __name__ == '__main__':
    main()
