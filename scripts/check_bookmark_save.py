"""Read one local text save. Never promote a later liege to bookmark evidence."""
import argparse
import csv
from collections import Counter
import json
from pathlib import Path
import re
from zipfile import ZipFile, is_zipfile

from ck3_data import date_number, fields, parse

REPORTS = Path('.local-ck3/reports')


def iso(n):
    return f'{n // 10000:04}-{n // 100 % 100:02}-{n % 100:02}'


def metadata(data):
    version = re.search(rb'(?m)^\tversion="([\d.]+)"', data)
    dates = re.search(rb'(?m)^date=([\d.]+)\r?\nbookmark_date=([\d.]+)\r?$', data)
    if not version or not dates:
        raise ValueError('A readable CK3 text save with a bookmark date is required')
    saved, start = (date_number(x.decode()) for x in dates.groups())
    if not start or not saved or saved < start:
        raise ValueError('Invalid bookmark or save date')
    return version[1].decode(), start, saved


def at_start(history, start):
    """Return the last recorded holder, '' for an explicit vacancy, None if unknown."""
    result, day = None, 0
    for key, value in history:
        d = date_number(key)
        if not d or not day <= d <= start:
            continue
        day = d
        if isinstance(value, list):
            event = fields(value)
            value = '' if event.get('type') == 'destroyed' else event.get('holder')
        result = value if value == '' or (value and value.isdecimal()) else None
    return result, day


def first_change(history, start, saved):
    """Separate post-start events from the holder at the bookmark."""
    day, kind = saved + 1, ''
    for key, value in history:
        d = date_number(key)
        if d and start < d < day:
            day = d
            tag = fields(value).get('type') if isinstance(value, list) else None
            kind = tag if tag in ('created', 'destroyed', 'granted', 'inherited') else 'record'
    return (iso(day), kind) if kind else ('', '')


def read_tables(data, start, saved, needed):
    lookup = data.index(b'\ncharacter_lookup={')
    end = data.index(b'\n}', lookup)
    ids = dict(re.findall(r'(?m)^\t([^=\s]+)=(\d+)\r?$', data[lookup:end].decode('utf-8')))
    outer = data.index(b'\nlanded_titles={')
    begin = data.index(b'\n\tlanded_titles={', outer)
    stop = re.compile(rb'(?m)^\}\r?\n\t\}').search(data, begin)
    if not stop:
        raise ValueError('Unsupported landed title table')
    records, history, changes = {}, {}, {}
    blocks = re.compile(rb'(?ms)^(\d+)=\{\r?\n(.*?)^\}\r?$')
    for block in blocks.finditer(data, begin, stop.start()+2):
        body = block[2]
        title = re.search(rb'(?m)^(?:\ttype=\S+)?\tkey=([^\s}]+)', body)
        # Only top-level fields can establish current holder or liege.
        key = title[1].decode('utf-8').strip('"') if title else ''
        owner = re.search(rb'(?m)^\tholder=(\d+)\r?$', body)
        liege = re.search(rb'(?m)^\tde_facto_liege=(\d+)\r?$', body)
        records[block[1]] = (key, owner[1] if owner else None, liege[1] if liege else None)
        if key not in needed:
            continue
        raw = re.search(rb'(?ms)^\thistory=(\{.*?\})(?=\r?\n\t\w+=|\s*\Z)', body)
        if raw:
            obj = parse('history=' + raw[1].decode('utf-8'))
            history[key] = at_start(obj[0][1], start)
            changes[key] = first_change(obj[0][1], start, saved)
    by_key = {v[0]: i for i, v in records.items() if v[0]}
    if not ids or not (needed & by_key.keys()):
        raise ValueError('No matching character or title table')
    return ids, records, by_key, history, changes


def current_path(key, records, by_key):
    num = by_key.get(key)
    seen, path = set(), []
    while num is not None:
        if num in seen or num not in records:
            return []
        seen.add(num)
        title, holder, num = records[num]
        if not title or not holder:
            return []
        path.append(title)
    return path


def compare(row, ids, records, by_key, history, changes):
    def check(key, holder):
        value, _ = history.get(key, (None, 0))
        if value is None or holder not in ids:
            return 'unknown'
        return 'match' if value == ids[holder] else 'different'

    path = current_path(row['county'], records, by_key)
    expected = row['original'] or row['candidate']
    if not path or not (expected or row['local']):
        relation = 'unknown'
    elif expected:
        relation = 'same_root' if expected == path[-1] else 'different_root'
    else:
        relation = 'on_path' if row['local'] in path else 'off_path'
    gap = ''
    if row['gap']:
        owner, day = history.get(row['gap'], (None, 0))
        if owner is None:
            gap = 'unknown'
        elif owner == '' and iso(day) == row['vacated']:
            gap = 'vacancy_match'
        else:
            gap = 'different'
    changed, event = changes.get(row['gap'], ('', ''))
    return dict(county=row['county'], kind=row['kind'],
                opening_holder=check(row['county'], row['holder']),
                opening_last=check(row['last'], row['last_holder']) if row['last'] else '',
                gap=row['gap'], opening_gap=gap, gap_next_date=changed, gap_next_event=event,
                expected_root=expected, local_title=row['local'],
                save_root=path[-1] if path else '', save_relation=relation)


def audit(data, reports=REPORTS):
    version, start, saved = metadata(data)
    with (reports / 'bookmark-review.csv').open(encoding='utf-8-sig', newline='') as f:
        rows = [r for r in csv.DictReader(f) if r['date'] == iso(start)]
    if not rows or any(r['version'] != version for r in rows):
        raise ValueError('No matching bookmark and version. Rebuild the audit from the matching installation.')
    needed = {r[k] for r in rows for k in ('county', 'last', 'gap') if r[k]}
    tables = read_tables(data, start, saved, needed)
    checks = [dict(bookmark=iso(start), saved=iso(saved), **compare(r, *tables)) for r in rows]
    result = dict(version=version, bookmark=iso(start), saved=iso(saved),
                  lieges='same_day' if start == saved else 'later_only', counties=len(checks))
    for key in ('opening_holder', 'opening_last', 'opening_gap'):
        result[key] = Counter(r[key] for r in checks if r[key])
    result['later_gap_records'] = {r['gap']: [r['gap_next_date'], r['gap_next_event']]
                                   for r in checks if r['gap_next_date']}
    result['candidate_differences'] = [r['county'] for r in checks
                                       if r['kind'] == 'parallel' and r['save_relation'] == 'different_root']
    result['save_relation'] = {k: Counter(r['save_relation'] for r in checks if r['kind'] == k)
                               for k in sorted({r['kind'] for r in checks})}
    target = reports / f'bookmark-save-{iso(start)}-{iso(saved)}'
    with target.with_suffix('.csv').open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=checks[0].keys())
        writer.writeheader()
        writer.writerows(checks)
    target.with_suffix('.json').write_text(json.dumps(result, indent=2)+'\n', encoding='utf-8')
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('save', type=Path)
    args = parser.parse_args()
    try:
        if is_zipfile(args.save):
            with ZipFile(args.save) as archive:
                data = archive.read('gamestate')
        else:
            data = args.save.read_bytes()
        print(json.dumps(audit(data), indent=2))
    except (KeyError, OSError, ValueError) as exc:
        parser.error(str(exc))


if __name__ == '__main__':
    main()
