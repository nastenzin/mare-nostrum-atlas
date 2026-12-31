# Mare Nostrum Atlas

**[Open the online atlas](https://nastenzin.github.io/mare-nostrum-atlas/?lang=en)** · [Explore 1066](https://nastenzin.github.io/mare-nostrum-atlas/?lang=en&series=1066&event=hastings) · [Download the local edition](https://github.com/nastenzin/mare-nostrum-atlas/releases/latest)

[中文首页](../README.md) · [Sources and credits](../ATTRIBUTION.md) · [Application licence](../LICENSE)

Explore the Mediterranean, Europe, North Africa and western Asia from **3000 BCE to 1913 CE**. Pick a city to follow changes at one location, or open an event to compare the years around it. The map, guide and search interface support English and Chinese.

![The English atlas in 1913 with the Treaty of London, a shaded relief map and the list of polities](images/atlas-1913.png)

## Run locally

Extract the complete archive or clone the repository. In the project folder, run the following command with Python 3.12 and open a recent version of Chrome or Edge.

```sh
python serve.py
```

Visit [the English atlas on your computer](http://127.0.0.1:8080/?y=395&lang=en). If your system uses `python3`, use that command instead. For an available port, run `python serve.py --port 0 --open` and choose **EN**. Windows users can also double-click [启动地图.cmd](../启动地图.cmd). Stop the server with `Ctrl+C`.

The historical map and its search index work offline with Python's standard library. External sources and Wikipedia articles require internet access. No game installation is needed for the historical layers.

## Explore

- Press `/` and type **Constantinople** or **Lutetia**. Choose a result with the arrow keys and press Enter. Open **Place history** to compare the modern site and the dated outlines that cover it.
- Open **Events** and browse the three chronological selections. They cover the division of the Frankish realm in 867, the English succession in 1066 and Italian cities under imperial rule in 1178. [Follow the Battle of Hastings](http://127.0.0.1:8080/?series=1066&event=hastings&lang=en) on the default local server.
- Use the year field or timeline to change the date. Press `F` to hide or restore both panels. On a phone, use the double chevron to expand a story and return to the map.
- Select **Wiki index** for people, places, events and polities. Direct links and search suggestions are labelled separately.

## Scope and evidence

The annual map includes 7,685 historical outlines, 302 relation records and 72 modern reference points. The guide contains 182 dated entries. Each entry links to its sources. The colours depict approximate extents. Gaps can reflect incomplete evidence. A modern reference point may be some distance from a historical site. The timeline stops at 1913, the last full year before the First World War.

The optional **CK3** view uses a separately built local cache for dates from 867 through 1178. It displays title histories, family relationships and possible allegiances. Inferences and disputed assignments have distinct markings. The three starting dates have partial checks against local records. Scripted effects, DLC and mods can change the actual game state. This independent project distributes no game assets, saves or derived game cache. See the [local import instructions](CK3.md#本机构建与复核) and [coverage notes](CK3.md#本机核查结果) in Chinese.

In the Realms view, solid colours show traced paths. Pale stripes show the recorded kingdom or empire when a lower succession or a higher imperial link is unresolved. Red crosshatching marks conflicting evidence. Beige areas remain unassigned. Use **Layers → Show inferred realms** to restore the original view by clearing the checkbox. The [evidence notes](CK3.md#仅上级着色) include examples and sample counts.

## Development

Python 3.12, Node 24 or 26, npm and Chrome are used for testing. Run `python -m pip install -r requirements.txt`, `npm ci` and `npm test`. Run `npm run release` to build a ZIP and its SHA-256 file. Run `npm run verify:release` to install and test the archive in a temporary directory without the game cache.

With the local server running, use `npm run smoke:render` to check year changes and missing-cache links, or `npm run benchmark` to measure load time, year changes, zoom and filtering. See [performance and coverage notes](PERFORMANCE.md) in Chinese.

The application is licensed under GPL-3.0-only. Cliopatria historical data is credited under CC BY 4.0. Natural Earth supplies the physical map. See [credits for all sources and modifications](../ATTRIBUTION.md). Please include the date, location and supporting source when [reporting a correction](../CONTRIBUTING.md).
