-- SQLite 3 with JSON support. Years are inclusive astronomical years.
PRAGMA foreign_keys=ON;
CREATE TABLE source (
  id TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL, url TEXT NOT NULL,
  credit TEXT NOT NULL, license TEXT NOT NULL,
  version TEXT, updated_at TEXT, retrieved_at TEXT
);
CREATE TABLE polity (
  id TEXT PRIMARY KEY NOT NULL, name_en TEXT NOT NULL, name_zh TEXT,
  source_id TEXT NOT NULL REFERENCES source(id)
);
CREATE TABLE place (
  id TEXT PRIMARY KEY NOT NULL, name_en TEXT NOT NULL, name_zh TEXT,
  longitude REAL NOT NULL CHECK(longitude BETWEEN -180 AND 180),
  latitude REAL NOT NULL CHECK(latitude BETWEEN -90 AND 90),
  source_id TEXT NOT NULL REFERENCES source(id)
);
CREATE TABLE territory (
  id TEXT PRIMARY KEY NOT NULL, polity_id TEXT NOT NULL REFERENCES polity(id),
  valid_from INTEGER NOT NULL, valid_to INTEGER NOT NULL,
  geometry TEXT NOT NULL CHECK(json_valid(geometry)
    AND coalesce(json_extract(geometry,'$.type'),'') IN ('Polygon','MultiPolygon')
    AND coalesce(json_array_length(geometry,'$.coordinates'),0)>0),
  source_id TEXT NOT NULL REFERENCES source(id), source_row TEXT NOT NULL,
  control_status TEXT NOT NULL CHECK(control_status IN
    ('actual','nominal','vassal','disputed','uncertain','influence','unknown')),
  boundary_type TEXT NOT NULL CHECK(boundary_type IN
    ('approximate','administrative','claimed','disputed','uncertain','influence','surveyed')),
  confidence TEXT NOT NULL CHECK(confidence IN ('high','medium','low','unassessed')),
  CHECK(valid_from BETWEEN -2999 AND valid_to AND valid_to<=1913),
  UNIQUE(source_id, source_row, polity_id, valid_from, valid_to)
);
CREATE INDEX territory_period ON territory(valid_from,valid_to,polity_id);
CREATE TABLE event (
  id TEXT PRIMARY KEY NOT NULL, title_en TEXT NOT NULL, title_zh TEXT,
  valid_from INTEGER NOT NULL, valid_to INTEGER NOT NULL CHECK(valid_from<=valid_to),
  place_id TEXT REFERENCES place(id), polity_id TEXT REFERENCES polity(id),
  source_id TEXT NOT NULL REFERENCES source(id)
);
CREATE TABLE capital (
  id TEXT PRIMARY KEY NOT NULL, place_id TEXT NOT NULL REFERENCES place(id),
  polity_id TEXT NOT NULL REFERENCES polity(id),
  valid_from INTEGER NOT NULL, valid_to INTEGER NOT NULL CHECK(valid_from<=valid_to),
  source_id TEXT NOT NULL REFERENCES source(id)
);
CREATE TABLE ruler (
  id TEXT PRIMARY KEY NOT NULL, person_key TEXT NOT NULL, name_en TEXT NOT NULL, name_zh TEXT,
  polity_id TEXT NOT NULL REFERENCES polity(id),
  valid_from INTEGER NOT NULL, valid_to INTEGER NOT NULL CHECK(valid_from<=valid_to),
  source_id TEXT NOT NULL REFERENCES source(id)
);
CREATE TABLE polity_relation (
  id TEXT PRIMARY KEY NOT NULL, subject_id TEXT REFERENCES polity(id),
  object_id TEXT REFERENCES polity(id), relation_type TEXT NOT NULL,
  raw_members TEXT, valid_from INTEGER NOT NULL, valid_to INTEGER NOT NULL CHECK(valid_from<=valid_to),
  source_id TEXT NOT NULL REFERENCES source(id),
  CHECK((subject_id IS NOT NULL AND object_id IS NOT NULL) OR length(coalesce(raw_members,''))>0)
);
