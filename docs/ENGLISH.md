# Mare Nostrum Atlas

**[Open the online atlas](https://nastenzin.github.io/mare-nostrum-atlas/?lang=en)** · [Start at Hastings](https://nastenzin.github.io/mare-nostrum-atlas/?lang=en&series=1066&event=hastings) · [Download the local edition](https://github.com/nastenzin/mare-nostrum-atlas/releases/latest) · [中文首页](../README.md)

**If you could draw just one map of 1066, which day would you choose?**

You might want to see England under Harold, or the two shores of the Channel after William’s victory. Look across the water at Rouen and there’s another puzzle. Why does the county change colour even though the count stays in office?

Mare Nostrum Atlas lets you explore Europe, North Africa and western Asia in English and Chinese. The **online historical map** shows approximate territories year by year from 3000 BCE to 1913 CE. The **local CK3 view** uses the historical records in your copy of the strategy game *Crusader Kings III* (CK3). Pick a day between 867 and 1178 to see who held a county and whom they served.

## Why use Crusader Kings III?

Imagine reading about Normandy in 945 and wondering who held Rouen. The 867 start in CK3 is almost eighty years too early. The 1066 start is over a century too late. Playing forward to 945 tells you what happened in your campaign.

What did the game’s authors actually record for that date? CK3 stores dated changes of title holders and lieges alongside births, deaths and family relationships. The atlas brings those records together so you can start with a county and follow its chain of allegiance as far as the evidence allows.

### Why Rouen changes colour

Here’s what the **Realms** view shows on either side of the Battle of Hastings, using records from CK3 version 1.21.2.

| Looking at Rouen | 13 October 1066 | 14 October 1066 |
|---|---|---|
| Count of Rouen | Richard | Richard |
| Duke of Normandy | William | William |
| King of England | Harold | **William** |
| Realm reached through the lieges | 🟦 France | 🟥 **England** |
| De jure kingdom | France | France |

The game records William taking the English crown on 14 October. Normandy’s recorded allegiance changes with him, so Rouen changes colour. Switch to **De jure kingdoms** and the county still appears in France. The two layers show the difference between a ruler’s allegiance and the game’s legal geography. A change of colour alone cannot establish a military occupation. The online chronicle records [William’s coronation](https://nastenzin.github.io/mare-nostrum-atlas/?lang=en&series=1066&event=coronation) more than two months later, on 25 December.

### What the stripes mean in 945

In Rouen, the previous recorded holder has died and the next documented term begins in 989. The chain through Normandy still points to West Francia. The atlas uses the kingdom’s colour with pale stripes and leaves the county holder unknown.

At Aytos, a family connection gives us a lead. The records show Petar succeeding his father Simeon as king of Bulgaria on the day Simeon died. Did Petar also inherit the county of Aytos? The royal succession alone cannot answer that question, so the atlas lists him as an unconfirmed candidate.

In **Realms**, solid colours show traced paths, pale stripes mark a possible kingdom or empire, red crosshatching flags conflicting clues and beige marks unresolved counties. Turn off **Show inferred realms** in the layers menu to see the original paths alone.

[Local examples and links](EXAMPLES.md#鲁昂的三张地图) · [How family evidence is weighed](CK3.md#证据分级与归属推算) · [Coverage checks](CK3.md#本机核查结果) (in Chinese)

## Explore without the game

The public site includes the annual atlas, events, place histories and the Wikipedia index. Try the [division of the Frankish realm](https://nastenzin.github.io/mare-nostrum-atlas/?lang=en&series=867), [the English succession](https://nastenzin.github.io/mare-nostrum-atlas/?lang=en&series=1066) or [the emperor and the Italian cities](https://nastenzin.github.io/mare-nostrum-atlas/?lang=en&series=1178).

![The English atlas in 1913 with the Treaty of London, a shaded relief map and the list of polities](images/atlas-1913.png)

## Run locally

Extract the complete archive or clone the repository. In the project folder, run the following command with Python 3.12 and open a recent version of Chrome or Edge.

```sh
python serve.py
```

Visit [the English atlas on your computer](http://127.0.0.1:8080/?y=395&lang=en). If your system uses `python3`, use that command instead. For an available port, run `python serve.py --port 0 --open` and choose **EN**. Windows users can also double-click [启动地图.cmd](../启动地图.cmd). Stop the server with `Ctrl+C`.

To enable the CK3 view, follow the [local build instructions](CK3.md#本机构建与复核) using your own game installation. Restart the local atlas and switch between the two views at the top right. The CK3 button on the public website links to the setup guide.

The historical map and its search index work offline with Python's standard library. External sources and Wikipedia articles require internet access. No game installation is needed for the historical layers.

## Finding your way around

- Press `/` and type **Constantinople** or **Lutetia**. Choose a result with the arrow keys and press Enter. Open **Place history** to compare the modern site and the dated outlines that cover it.
- Open **Events** to browse the timeline or compare dates around a battle. Try [Hastings on the default local server](http://127.0.0.1:8080/?series=1066&event=hastings&lang=en).
- Use the year field or timeline to change the date. Press `F` to hide or restore both panels. On a phone, use the double chevron to expand a story and return to the map.
- Select **Wiki index** for people, places, events and polities. Direct links and search suggestions are labelled separately.

## Scope and evidence

The annual map includes 7,685 historical outlines, 302 relation records and 72 modern reference points. The guide contains 182 dated entries. Each entry links to its sources. The colours depict approximate extents. Gaps can reflect incomplete evidence. A modern reference point may be some distance from a historical site. The timeline stops at 1913, the last full year before the First World War.

The local CK3 view reads dated records. It does not simulate a campaign or load a save. Bookmark scripts, DLC and mods can change what you see in the game. This independent project distributes no game assets, saves or derived game cache.

## Development

Python 3.12, Node 24 or 26, npm and Chrome are used for testing. Run `python -m pip install -r requirements.txt`, `npm ci` and `npm test`. Run `npm run release` to build a ZIP and its SHA-256 file. Run `npm run verify:release` to install and test the archive in a temporary directory without the game cache.

With the local server running, use `npm run smoke:render` to check year changes and missing-cache links, or `npm run benchmark` to measure load time, year changes, zoom and filtering. See [performance and coverage notes](PERFORMANCE.md) in Chinese.

The application is licensed under [GPL-3.0-only](../LICENSE). Cliopatria historical data is credited under CC BY 4.0. Natural Earth supplies the physical map. See [credits for all sources and modifications](../ATTRIBUTION.md). Please include the date, location and supporting source when [reporting a correction](../CONTRIBUTING.md).
