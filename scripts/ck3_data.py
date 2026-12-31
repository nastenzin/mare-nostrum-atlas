"""Read local CK3 text records. Keep dated fields separate and in file order."""
from collections import defaultdict
from pathlib import Path
import re

TOKEN = re.compile(r'#[^\r\n]*|"(?:[^"\\]|\\.)*"|[{}=]|[^{}#=\s"]+')
DATE = re.compile(r'(\d{1,4})\.(\d{1,2})\.(\d{1,2})$')
TITLE = re.compile(r'[hekdcb]_[\w.-]+$')


def parse(text):
    # Lists of pairs preserve same-date assignments. Ignore comparisons and
    # anonymous list items except as placeholders, never execute effects.
    stream = iter(x for x in TOKEN.findall(text) if not x.startswith('#'))

    def group():
        pairs, key = [], None
        for t in stream:
            if t == '}':
                return pairs
            if t == '=' and key is not None:
                v = next(stream, '')
                pairs.append((key, group() if v == '{' else v.strip('"')))
                key = None
            elif t == '{':
                group()
                key = None
            else:
                key = t.strip('"')
        return pairs
    return group()


def files(game, folder):
    return sorted((game / folder).rglob('*.txt'))


def records(game, folder):
    for file in files(game, folder):
        raw = file.read_bytes()
        try:
            text = raw.decode('utf-8-sig')
        except UnicodeDecodeError:
            text = raw.decode('cp1252')  # legacy title comments
        for key, obj in parse(text):
            if isinstance(obj, list):
                yield key, obj, file.stem


def date_number(key):
    m = DATE.fullmatch(key)
    if not m:
        return None
    y, month, day = map(int, m.groups())
    return y*10000 + month*100 + day


def fields(obj):
    return {k: v for k, v in obj if isinstance(v, str)}


def landed(game):
    hierarchy, bars = {}, {}

    def walk(key, obj, parent):
        if not TITLE.fullmatch(key):
            return
        if key.startswith('b_'):
            province = fields(obj).get('province', '')
            if province.isdigit() and parent.startswith('c_'):
                bars[key] = (int(province), parent)
            return
        hierarchy[key] = parent
        for child, subtree in obj:
            if isinstance(subtree, list):
                walk(child, subtree, key)
    for key, obj, _ in records(game, 'common/landed_titles'):
        walk(key, obj, '')
    return hierarchy, bars


def histories(game):
    events = defaultdict(list)
    for key, obj, src in records(game, 'history/titles'):
        if not TITLE.fullmatch(key) or key.startswith('b_'):
            continue
        for block, value in obj:
            at = date_number(block)
            if at and at > 11781231:
                continue
            if at and not isinstance(value, list):
                continue
            for k, v in (value if at else [(block, value)]):
                if not isinstance(v, str):
                    continue
                if k == 'reset_name' and v == 'yes':
                    k, v = 'name', key
                if k in ('holder', 'liege', 'de_jure_liege', 'name'):
                    events[key].append([at or 0, k, v, src])
    for rows in events.values():
        rows.sort(key=lambda row: row[0])
    return events


def people(game):
    persons = {}
    for key, obj, src in records(game, 'history/characters'):
        p = persons.setdefault(key, {})
        v = fields(obj)
        for k in ('name', 'father', 'mother', 'dynasty', 'dynasty_house'):
            if k in v:
                p[k] = v[k]
        p['source'] = src
        for label, changes in obj:
            at = date_number(label)
            if at and isinstance(changes, list):
                for k, val in changes:
                    if k in ('birth', 'death') and val != 'no':
                        p[k] = at
                    if k in ('add_spouse', 'add_matrilineal_spouse', 'remove_spouse') and isinstance(val, str):
                        p.setdefault('marriages', []).append([at, val, k != 'remove_spouse'])
    for key, p in persons.items():
        for par in ('father', 'mother'):
            if p.get(par) in persons:
                persons[p[par]].setdefault('children', []).append(key)
        for at, mate, start in p.get('marriages', ()):
            if mate in persons:
                persons[mate].setdefault('reverse', []).append([at, key, start])
    for p in persons.values():
        if 'reverse' in p:
            p.setdefault('marriages', []).extend(p.pop('reverse'))
        if 'marriages' in p:
            p['marriages'].sort(key=lambda m: m[0])
    return persons


def families(game):
    result = {}
    for directory in ['dynasties', 'dynasty_houses']:
        for key, obj, _ in records(game, 'common/' + directory):
            v = fields(obj)
            if 'name' in v:
                result[key] = (v['name'], v.get('dynasty', key))
    return result


def translations(game):
    pattern = re.compile(r'^\s*([\w.\'-]+):\d*\s*"([^"]*)"', re.M)
    result = []
    for lang in ('simp_chinese', 'english'):
        root = game / 'localization' / lang
        lookup = {}
        for folder in ('names', 'dynasties', 'culture', 'religion', ''):
            for path in sorted((root / folder).glob('*.yml' if folder else 'titles*.yml')):
                lookup.update(pattern.findall(path.read_text(encoding='utf-8-sig')))
        result.append(lookup)

    def label(key):
        names = []
        for lookup in result:
            name = key.removesuffix('_rite') if key in ('cathar_rite', 'bogomilist_rite') else key
            for _ in range(4):
                name = lookup.get(name, name)
                if not name.startswith('$'):
                    break
                name = name.strip('$')
            if '$' in name:
                name = re.sub(r'\$?([\w.-]+)\$', lambda m: lookup.get(m[1], m[1]), name)
            if name == key and re.match('^(?:dynn|[hekdc])_', key):
                name = key.split('_', 1)[1].replace('_', ' ').title()
            names.append(name)
        return names
    return label
