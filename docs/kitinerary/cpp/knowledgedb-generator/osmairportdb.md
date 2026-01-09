# load

```markdown
## `OSMAirportDb::load`

### Overview
Loads and processes OpenStreetMap (OSM) data from the provided file path to populate the internal airport database. The method parses the XML content, indexes nodes/ways/relations, identifies airports, terminals, and railway stations, filters unwanted entries, and logs aggregated statistics about the extracted data.

### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `path` | `const QString &` | Filesystem path to the OSM XML (or PBF) file to import. |

### Returns
This function returns `void`. It updates the internal `m_dataset` and `m_iataMap` members of the `OSMAirportDb` instance as a side effect.

### Exceptions / Errors
- If the file at `path` cannot be opened for reading, the function logs a critical error message via `qCritical()` reporting the failure reason and aborts processing; no exception is thrown.

### Examples

```cpp
OSMAirportDb airportDb;
airportDb.load("/data/osm/planet_airports.osm");
// After this call, airportDb contains parsed airports, terminals, and stations from the file.
```

```cpp
// You might wrap the load call in application initialization logic:
bool initializeAirportData(const QString &path) {
    OSMAirportDb airportDb;
    airportDb.load(path);
    return airportDb.hasData(); // assumes helper to check populated data
}
```

### Notes
- The method only considers ways and relations (not isolated nodes) when identifying airport geometries to ensure meaningful spatial information.
- Parsing is delegated to `OSM::XmlParser`, which populates `m_dataset` prior to feature extraction.
- Airports are grouped by their IATA code (`m_iataMap`), and associated terminals and stations are added to these groups.
- After collecting raw elements, `filterTerminals` and `filterStations` prune irrelevant or duplicate entries for each airport.
- Detailed debug output reports counts of nodes, ways, relations, airports, terminals, entrances, and stations, including breakdowns of singular/multiple/conflicting feature cases to aid diagnostics.
```

# f

# `f`

Constructs and returns a `QFile` object for a given filesystem path.

---

## Overview

The function `f` serves as a simple factory/utility that takes a file system path (as a `QString`) and returns a `QFile` instance initialized with that path. The caller can then open, read from, write to, or otherwise manipulate the file as needed using the returned `QFile` object.

---

## Signature

```cpp
#include <QFile>
#include <QString>

QFile f(const QString &path);
```

---

## Parameters

| Name   | Type          | Description                                      |
|:-------|:--------------|:-------------------------------------------------|
| `path` | `QString` (const ref) | The file system location (absolute or relative) to associate with the returned `QFile` object. |

---

## Returns

| Type   | Description                                                                 |
|:-------|:-----------------------------------------------------------------------------|
| `QFile` | A `QFile` object constructed with the provided `path`. The file is **not** opened automatically; you must call `open()` on the returned object to perform I/O. |

---

## Exceptions / Error Handling

`QFile` does **not** use C++ exceptions for error reporting. Instead, you should:

1. Call `open()` on the returned `QFile` instance.
2. Check the return value of `open()`.  
3. If it fails, retrieve the specific error via `file.error()` or `file.errorString()`.

Common error states (`QFile::FileError`) include:

| Error Enum                   | Description                                                  |
|:-----------------------------|:-------------------------------------------------------------|
| `NoError`                    | No error occurred.                                           |
| `ReadError`                  | An error occurred when reading from the file.               |
| `WriteError`                 | An error occurred when writing to the file.                 |
| `FatalError`                 | A fatal (unspecified) error occurred.                       |
| `ResourceError`              | The operating system reported an error when accessing the file. |
| `OpenError`                  | The file could not be opened (e.g., permission denied).      |
| `CopyError`                  | Error copying the file.                                     |
| `RenameError`                | Error renaming the file.                                    |
| `RemoveError`                | Error removing the file.                                    |
| `PositionError`              | Error setting the file position (seek).                     |
| `ResizeError`                | Error resizing the file.                                    |
| `PermissionsError`           | Permission denied while handling the file.                  |
| `ConcurrencyError`           | Concurrent access (locking) error occurred.                 |
| `DirectoryError`             | The given path refers to a directory, not a file.           |
| `UnspecifiedError`           | An unknown error occurred.                                  |

---

## Examples

### Example 1: Reading text from a file

```cpp
#include <QFile>
#include <QTextStream>
#include <QDebug>

int main()
{
    QString filePath = "/path/to/data.txt";
    QFile file = f(filePath);

    if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
        qWarning() << "Cannot open file for reading:" << file.errorString();
        return -1;
    }

    QTextStream in(&file);
    while (!in.atEnd()) {
        QString line = in.readLine();
        qDebug() << line;
    }

    file.close();
    return 0;
}
```

### Example 2: Writing binary data to a file

```cpp
#include <QFile>
#include <QDebug>

int main()
{
    QString filePath = "/path/to/output.bin";
    QFile file = f(filePath);

    if (!file.open(QIODevice::WriteOnly)) {
        qWarning() << "Cannot open file for writing:" << file.errorString();
        return -1;
    }

    QByteArray data = QByteArray::fromHex("DEADBEEF");
    qint64 bytesWritten = file.write(data);

    if (bytesWritten == -1) {
        qWarning() << "Write error:" << file.errorString();
        file.close();
        return -1;
    }

    file.close();
    qDebug() << "Wrote" << bytesWritten << "bytes to" << filePath;
    return 0;
}
```

---

## Notes

- **Lazy Opening**: Constructing a `QFile` with a path does **not** open the file. You must explicitly call `open()` and specify the appropriate `QIODevice` mode (e.g., `ReadOnly`, `WriteOnly`, `ReadWrite`, etc.).
- **Path Formats**: The `path` argument supports both absolute and relative paths. On Windows, you can also use UNC network paths.
- **Ownership & Lifetime**: The returned `QFile` object is a value returned by the function. Its lifetime is managed by the caller. When it goes out of scope, its destructor will automatically close the file if it remains open.
- **Thread Safety**: A single `QFile` instance is generally **not** thread-safe. If multiple threads need access to the same file, consider synchronizing at a higher level or using separate `QFile` instances.
- **Error Reporting**: Always check the return value of `open()`, `read()`, and `write()`, and use `error()` / `errorString()` to diagnose failures. This helps ensure robust I/O handling in your application.

# loadAirport

```markdown
## `OSMAirportDb::loadAirport`

### Overview
Loads and registers an airport element from OpenStreetMap data into the airport database if it meets the required criteria. The method verifies that the provided element represents a civil aerodrome, ignores obsolete or military entries, ensures an IATA code is present, recomputes the bounding box (to correct known issues with osmconvert), and dispatches the element for further processing—handling multi-valued IATA fields when necessary.

### Parameters
| Name        | Type            | Description |
|-------------|-----------------|-------------|
| `elem`      | `OSM::Element`  | The OpenStreetMap element representing a geographic feature that may describe an airport. The function inspects its tags to determine if it should be loaded as an airport in the database. |

### Returns
- `void`  
  The function does not return a value. It either early-exits when the element is not suitable or calls the internal `loadAirport(elem, iata)` helper for processing.

### Exceptions / Errors
- None explicitly thrown. Filtering is performed through tag checks, so invalid inputs simply result in no action.

### Examples

#### Example 1: Loading a Standard Airport Element
```cpp
OSM::Element airportElement = ...; // Element tagged with aeroway=aerodrome and iata=JFK
OSMAirportDb airportDb;
airportDb.loadAirport(airportElement);
// Assumes helper loadAirport(elem, "JFK") stores the airport in the database.
```

#### Example 2: Handling Semicolon-Separated IATA Codes
```cpp
OSM::Element multiIataElement = ...; // Element tagged with aeroway=aerodrome and iata=ABC;DEF
OSMAirportDb airportDb;
airportDb.loadAirport(multiIataElement);
// Internally splits the IATA list and calls loadAirport(elem, "ABC") and loadAirport(elem, "DEF")
```

### Notes
- The element must have the `aeroway` tag with value `aerodrome`; otherwise the function returns immediately.
- Elements marked as `disused` or those with `landuse=military` are filtered out to reduce noise.
- Airports without an IATA code are ignored; this method treats the presence of an IATA code as mandatory.
- Because `osmconvert` can compute incorrect extents (e.g., Frankfurt), the method explicitly recomputes the bounding box by calling `elem.recomputeBoundingBox(m_dataset)` before processing.
- The method supports multi-valued IATA fields separated by semicolons. Each individual IATA code is processed separately via recursive calls to the internal `loadAirport(elem, iata)` helper.
```

# polygonFromOuterPath

Here is the requested documentation for `polygonFromOuterPath`:

---

# `polygonFromOuterPath`

## Overview
`polygonFromOuterPath` constructs a `QPolygonF` by traversing an ordered outer path of OpenStreetMap (OSM) nodes and combining all sequential loops found within that path. It reads the latitude/longitude coordinates of each node and assembles one or more polygons, merging them via geometric union. This utility is typically used when the path may contain disjoint or repeated loops (e.g., multipolygon outer rings expressed as a flat sequence of node references) and you want a single resulting polygon shape that represents the union of those loops.

## Parameters
| Name      | Type                                           | Description |
|-----------|------------------------------------------------|-------------|
| `path`    | `const std::vector<const OSM::Node*>&`        | Ordered list of pointers to `OSM::Node` objects. Each `OSM::Node` must have a valid `coordinate` member from which latitude (`latF()`) and longitude (`lonF()`) can be read. The vector represents the outer path(s); loops are implicitly defined by repeated node identifiers. |

## Returns
| Type       | Description |
|------------|-------------|
| `QPolygonF` | The resulting polygon formed by the union of all loops present in the provided path. If the input `path` is empty, an empty polygon is returned. |

## Exceptions/Errors
- This function does not throw exceptions.
- It assumes that `path` elements are not null and that each `OSM::Node` provides valid latitude/longitude values. Passing invalid pointers or missing coordinate data leads to undefined behavior.

## Examples

### Example 1: Single loop (simple square)
```cpp
std::vector<const OSM::Node*> path = {
    nodeA, // corresponds to (latA, lonA)
    nodeB,
    nodeC,
    nodeD,
    nodeA  // closing the loop by repeating the first node
};
QPolygonF square = polygonFromOuterPath(path);
// `square` now contains a polygon describing the closed four-point loop.
```

### Example 2: Two loops (two disjoint outer rings in one path)
```cpp
std::vector<const OSM::Node*> path = {
    node1, node2, node3, node1,  // first loop
    node4, node5, node6, node4   // second loop
};
QPolygonF combined = polygonFromOuterPath(path);
// `combined` is the union of the two disjoint loops represented by a single `QPolygonF`.
```

## Notes
- The outer path can contain multiple sequential loops; a new loop is detected when a node ID repeats the starting node ID of the current loop.
- Upon closing each loop, the function calls `QPolygonF::united()` to merge that loop into the cumulative result. After processing all nodes, any partially constructed loop (if the final loop was not explicitly closed) is also united into the result.
- Node IDs are used to infer loop boundaries. If a loop is improperly closed (e.g., missing the repeating start node), the trailing sub-polygon is still included in the final result.
- The function assumes that `path[0]` exists; calling it with an empty path simply returns an empty `QPolygonF`.
- Coordinates are added using `QPointF(lat, lon)` in order to keep consistency with other QGIS-style polygon representations; pay attention to coordinate order (latitude first, longitude second).

# loadAirport

# `loadAirport`

## Overview
`loadAirport` ingests an OpenStreetMap (`OSM::Element`) feature representing an airport and indexes it by its IATA code. The method verifies the IATA code format, prevents conflicting duplicates, converts the element’s outer path into a polygon, and either inserts a new airport record or merges it with an existing entry. It ensures that every stored airport has a valid bounding box and a unified polygon representing the airport area, which is essential for spatial lookups (e.g., rendering, routing, or spatial indexing) based on the IATA code.

## Parameters

| Name       | Type                              | Description |
|------------|-----------------------------------|-------------|
| `elem`     | `OSM::Element`                    | The OpenStreetMap element describing the airport. Must provide access to its URL (`elem.url()`), bounding box (`elem.boundingBox()`), and outer path (`elem.outerPath(m_dataset)`), which is required for polygon construction. |
| `iataCode` | `const QString&`                  | The three-letter IATA airport code associated with `elem`. The method enforces that the code consists of exactly three uppercase characters. |

## Returns
| Type | Description |
|------|-------------|
| `void` | The function does not return a value. It populates or updates the internal `m_iataMap` with validated airport data. |

## Exceptions / Errors
- **Warnings logged** via `qWarning()`:
  - If `iataCode` is not exactly three uppercase letters, the method logs `"IATA code format violation"` and ignores the element.
  - If an entry already exists for the same IATA code and the bounding boxes do not spatially intersect (indicating a conflicting or duplicate airport), it logs `"Duplicate IATA code"` and skips the element.
- The function assumes valid input; it does not throw C++ exceptions.

## Examples

### Example 1: Loading a new airport
```cpp
OSM::Element airportElem = /* element for JFK International */;
QString iata = "JFK";
airportDb.loadAirport(airportElem, iata);
// If the IATA code is valid and not yet stored, a new OSMAirportData entry is created.
```
After this call, `m_iataMap["JFK"]` contains the bounding box, polygon, and source URL derived from `airportElem`.

### Example 2: Merging data for an existing airport
```cpp
OSM::Element expandedElem = /* larger feature for JFK encompassing additional taxiways */;
QString iata = "JFK";
airportDb.loadAirport(expandedElem, iata);
// Since "JFK" already exists, the function unites bounding boxes and polygons.
```
The method merges the new bounding box/polygon with the existing one, ensuring spatial data remains comprehensive.

## Notes
- The function relies on `polygonFromOuterPath(elem.outerPath(m_dataset))` to build a `QPolygonF` that represents the airport’s area. This helper merges all loops in the outer path, handling multipolygon-like structures.
- When extending an existing airport entry, both the bounding box and polygon are updated using `OSM::unite` and `QPolygonF::united`, respectively, to maintain a single comprehensive spatial footprint.
- IATA code validation is strict: only exactly three uppercase characters are accepted. Any deviation is logged as a format violation and ignored to avoid corrupting the index.
- The method ensures data consistency by preventing unrelated elements with the same IATA code from overwriting each other unless their bounding boxes overlap, which implies they describe the same physical airport.
- Warning messages include both the problematic IATA code and the element’s URL (from `elem.url()`), providing traceability for troubleshooting data issues.

# loadTerminal

# `loadTerminal`

## Overview
`loadTerminal` processes a given OpenStreetMap (OSM) element representing potential airport terminals. It validates the element to ensure it is a public passenger terminal, filters out freight or industrial structures, and associates the element with its containing airport based on spatial boundaries. The method also identifies and records accessible terminal entrances by examining nodes along the terminal’s outer path.

## Parameters

| Name     | Type             | Description |
|----------|------------------|-------------|
| `elem`   | `OSM::Element`   | The OSM element representing a building, typically a multipolygon or area, that may correspond to an airport terminal. The element must contain tags such as `aeroway`, `usage`, `traffic_mode`, `building`, and `name` for filtering purposes and must include geometry data for spatial matching. |

## Returns
- **Type**: `void`  
- **Description**: This method does not return a value. Its primary effect is to update the internal airport database (`m_iataMap`) with validated terminal elements and their entrances.

## Exceptions / Errors
- This method does not throw exceptions. However, it assumes that:
  - The provided `elem` contains valid tags and geometry.
  - `m_iataMap` is properly populated with airport boundaries and is accessible.
  - `elem.outerPath(m_dataset)` successfully iterates over related nodes.

## Examples

### Example 1: Loading a public passenger terminal
```cpp
OSM::Element terminalElem = loadOSMElementFromSource("airport_terminal.osm");
OSMAirportDb airportDb;
airportDb.loadTerminal(terminalElem);
// After execution, the terminal will be added to a matching airport's `terminals` list
// and its accessible entrances will be stored if found within the airport boundary.
```

### Example 2: Skipping a freight terminal
```cpp
OSM::Element freightElem = loadOSMElementFromSource("freight_terminal.osm");
OSMAirportDb airportDb;
airportDb.loadTerminal(freightElem);
// Because the element is tagged with `usage=freight` or similar, it is ignored
// and not associated with any airport.
```

## Notes
- The method first checks that the `aeroway` tag equals `"terminal"`; any other value short-circuits the routine.
- It discards terminals with tags indicating freight usage, industrial buildings, or names containing "cargo" or "freight" (case-insensitive), ensuring only passenger terminals remain.
- It searches `m_iataMap` for airports whose bounding boxes intersect the terminal’s geometry. Once a potential match is found, it verifies the terminal polygon actually intersects the airport polygon to avoid misattributing structures near but outside the airport.
- The terminal element is appended to the airport’s `terminals` vector.
- For entrance detection:
  - Iterates over nodes along the terminal’s outer path.
  - Skips nodes marked as private access or as gates.
  - Records nodes tagged `entrance=yes` or `entrance=main` as accessible entrances by storing their coordinates in `terminalEntrances`.
- Assumes `m_dataset` provides the necessary context for `outerPath`.
- Useful in preparing in-app airport models with terminal and entrance metadata for routing, display, or analytics.

# filterTerminals

```markdown
# `filterTerminals`

## Overview
`OSMAirportDb::filterTerminals` cleans up the set of terminals associated with an `OSMAirportData` record. It removes extremely small terminal geometries that are most likely artifacts, and optionally drops entries tagged as `building=service` when larger, more meaningful terminal data exists. This keeps the airport data focused on significant passenger terminals while avoiding redundant or misleading objects.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `airport` | `OSMAirportData &` | Mutable reference to an airport representation containing a collection of terminal geometries and tags. The function operates in-place on `airport.terminals`. |

## Returns
This function returns `void`; it modifies `airport.terminals` directly without producing a separate result.

## Exceptions / Errors
This function does not throw exceptions. It assumes that terminal bounding boxes (used to compute distances) are valid. If there are no terminals, it returns immediately without further processing.

## Examples

### Example 1: Removing micro terminals
```cpp
OSMAirportData airport = loadAirportData("GRU");
// `airport.terminals` contains several tagged geometries.
OSMAirportDb airportDb;
airportDb.filterTerminals(airport);
// Now `airport.terminals` only contains the most significant terminal polygons.
```
This is useful right after loading raw airport data, to ensure that downstream logic only sees meaningful terminals.

### Example 2: Dropping `building=service` when better coverage exists
```cpp
OSMAirportData airport = loadAirportData("JFK");
OSMAirportDb airportDb;
airportDb.filterTerminals(airport);
// Ensures that service buildings are removed unless they are the only terminals available.
```
When an airport has both passenger terminals and smaller service buildings, the function keeps only the passenger structures, simplifying further processing such as layout generation or routing.

## Notes
- The function first sorts terminals in descending order of their bounding-box diagonal (computed via `OSM::distance`). This ensures that size comparisons always treat the largest terminal as the baseline.
- `TerminalSizeThreshold` is a static multiplier that determines how closely a terminal’s size must match the largest terminal to be retained. Terminals with a diagonal smaller than `largest * TerminalSizeThreshold` are discarded.
- After size-based filtering, the function removes any terminal whose `building` tag equals `"service"` unless every remaining terminal is a service building. This prevents losing all data in airports where only service buildings are defined.
- Because filtering is done in-place, calling code should be prepared for `airport.terminals` to be empty afterwards if no terminals survived the thresholds.
```

# loadStation

## Overview
`OSMAirportDb::loadStation` evaluates an OpenStreetMap (`OSM::Element`) representation of a public transport location to determine whether it is a station relevant to any airport known to the database. It filters out irrelevant elements (e.g., non-stations or monorail nodes) and, within a configurable proximity, associates qualifying stations with airports by inserting them into each airport’s station list.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `elem` | `OSM::Element` | The OSM element representing a potential station, typically containing tags such as `railway`, `public_transport`, and `station`, as well as geographic coordinates (`center`) used for spatial tests against airports and terminals. |

## Returns
`void`  
This method does not return a value. It populates the internal airport records (`m_iataMap`) with stations that belong to or are close to airport grounds.

## Exceptions / Errors
- This method does not throw exceptions explicitly. Any runtime issues (e.g., invalid data inside `elem`, missing airport polygons) must be handled by callers or other layers within the application.
- Spatial functions like `OSM::contains` and `OSM::distance` assume valid coordinate data; invalid inputs may trigger assertions or undefined behavior depending on their implementations.

## Examples
### Example 1: Associating a mainline rail station with an airport
```cpp
OSM::Element stationElem = /* populated from OSM data for a "station" node within a terminal */;
OSMAirportDb airportDb = /* already populated with airports and their terminals */;
airportDb.loadStation(stationElem);

// After execution, airportDb.m_iataMap["CDG"].stations contains the stationElem if it falls within the airport polygon or near a terminal.
```

### Example 2: Filtering out irrelevant stops
```cpp
OSM::Element monorailElem = /* element with station=monorail */;
OSMAirportDb airportDb = /* database with airport bounding boxes */;
airportDb.loadStation(monorailElem);

// The element is discarded early because `station` equals "monorail_", so no airport is updated.
```

## Notes
- The method initially filters elements based on their `railway`, `public_transport`, and `station` tags, only continuing for standard stations, halts, tram stops, or public transport stations.
- Monorail stations are explicitly ignored because airport internal transport systems are not part of the target dataset.
- Each airport in `m_iataMap` undergoes a bounding-box pre-check (`adjustedBbox`) to quickly skip geographically distant stations before running more expensive spatial membership tests.
- Station membership is confirmed by verifying whether:
  - The station point lies on the airport polygon (`onPremises`),
  - The station falls inside any terminal bounding box (`inTerminal`), or
  - The station resides within `StationToTerminalDistance` of a terminal’s outer path (`distanceToTerminal`).
- Confirmed stations are appended to the corresponding airport’s station collection alongside logging output (via `qDebug`) that reports the matching status and diagnostic flags.
- The method operates on a copy of `OSM::Element`, so any modifications inside are local; the shared airport data is updated through references stored in `m_iataMap`.

# filterStations

# `OSMAirportDb::filterStations`

> **Signature**
> ```cpp
> void OSMAirportDb::filterStations(OSMAirportData &airport);
> ```

---

## Overview

`filterStations` applies a sequence of heuristic filters to the list of stations associated with a given airport (`OSMAirportData`) to identify and keep only the most relevant “main” station(s). It modifies the `airport.stations` vector **in‑place**, progressively discarding less authoritative or on‑premises stops and, when possible, selecting the station with the greatest number of platforms.

The filtering steps are:

1. **Drop “halts”** in favor of full stations (`railway=station`).
2. **Drop light_rail stops** (`station=light_rail`) if “real” rail stops are present.
3. **Prefer stations with a Wikidata tag**, on the assumption that main stations are more likely to have one.
4. **If all remaining stations have a platforms count**, sort by descending platform count and keep only the top station if it strictly leads.

---

## Parameters

| Name    | Type                           | Description                                                                                       |
|---------|--------------------------------|---------------------------------------------------------------------------------------------------|
| `airport` | `OSMAirportData &`            | Reference to an `OSMAirportData` object whose `.stations` collection will be filtered in place.<br>Each `Station` in the vector is expected to provide a `tagValue(key)` method for querying OSM tags (e.g., `"railway"`, `"wikidata"`, `"platforms"`). |

---

## Returns

```cpp
void
```

This function does **not** return a value; it mutates the `airport.stations` vector directly.

---

## Exceptions / Errors

- **No exceptions thrown by design.**  
- Underlying calls such as `.tagValue("platforms").toInt()` will quietly return `0` for non‑numeric or empty tag values—this is handled as “missing platform count.”  
- If `airport.stations` is empty or has only one element, the function simply exits without modification.

---

## Examples

### Example 1: Basic Filtering of Halt vs. Station

```cpp
#include "OSMAirportData.h"
#include "OSMAirportDb.h"

int main()
{
    OSMAirportData airport;

// Create a couple of station entries:
    airport.stations = {
        Station({{"railway", "station"},   {"wikidata", "Q1000"}, {"platforms", "4"}}),
        Station({{"railway", "halt"},      {"wikidata", ""},     {"platforms", "1"}}),
        Station({{"railway", "halt"},      {"wikidata", ""},     {"platforms", "2"}})
    };

    OSMAirportDb db;
    db.filterStations(airport);

    // Only the full station (railway=station) with wikidata survives:
    assert(airport.stations.size() == 1);
    assert(airport.stations[0].tagValue("railway") == "station");
    return 0;
}
```

---

### Example 2: Dropping Light Rail and Selecting by Platform Count

```cpp
#include "OSMAirportData.h"
#include "OSMAirportDb.h"

int main()
{
    OSMAirportData airport;

// Mixed “light_rail” vs. main stations, all with wikidata tags:
    airport.stations = {
        Station({{"railway", "light_rail"}, {"wikidata", "Q2000"}, {"platforms", "3"}}),
        Station({{"railway", "station"},    {"wikidata", "Q1234"}, {"platforms", "2"}}),
        Station({{"railway", "station"},    {"wikidata", "Q5678"}, {"platforms", "5"}})
    };

    OSMAirportDb db;
    db.filterStations(airport);

    // Step 1: halts are already absent
    // Step 2: drop the light_rail entry
    // Step 3: all remaining have wikidata
    // Step 4: sort by platforms and keep the station with 5 platforms
    assert(airport.stations.size() == 1);
    assert(airport.stations[0].tagValue("platforms").toInt() == 5);

    return 0;
}
```

---

## Notes

- **In‑place modification**  
  The method directly alters `airport.stations`. If you need to preserve the original list, make a copy before calling.

- **Partition + Erase Idiom**  
  Each filter phase uses `std::partition` to group “preferred” entries at the front, then erases the remainder if any less‑preferred entries exist.

- **Heuristic Order Matters**  
  1. **railway=station** vs. halt  
  2. **station!=light_rail** vs. light_rail  
  3. **has wikidata** vs. no wikidata  
  4. **platform count** (numeric comparison)  

- **Platform Count Parsing**  
  The code relies on `tagValue("platforms").toInt()`. Non‑numeric or missing tags yield `0`, effectively considered “no platform data.”

- **Complexity**  
  Each partition pass is _O(N)_. The final sort (if triggered) is _O(N·log N)_, where _N_ is the number of stations after earlier filters.

- **Extensibility**  
  You can extend or reorder the filters to accommodate additional OSM tags or local business rules (e.g., station capacity, operator, etc.).

---

*End of documentation.*

# lookup

```markdown
# `lookup`

## Overview
`OSMAirportDb::lookup` refines a rough airport location identified by its IATA code and approximate latitude/longitude by consulting detailed entries maintained in the OSMAirportDb database as OpenStreetMap elements. The function attempts to return the most precise coordinate available for an airport by preferring station centers, clusters of stations, terminal entrances, or terminal bounding boxes, while also validating that the provided coordinate lies within the expected airport boundary.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `iata` | `const QString &` | The three-letter IATA airport code used to query the airport database. |
| `lat` | `float` | The approximate latitude of the airport, typically coming from an external source such as Wikidata. |
| `lon` | `float` | The approximate longitude of the airport. |

## Returns
- **Type:** `OSM::Coordinate`
- **Description:** A refined coordinate representing the most accurate location for the airport found in the database. Returns a default-constructed `OSM::Coordinate` (an empty coordinate) if the airport is unknown, the provided point lies outside the airport’s bounding box, or no detailed features are available.

## Exceptions/Errors
- No exceptions are thrown by this function.
- Debug logging (`qDebug()`) is emitted in several cases:
  - When an airport cannot be found.
  - When the provided coordinate is outside the airport bounding box.
  - When optimization is performed, including the data used (entrances, terminals, stations).

## Examples

### Example 1: Single station airport
```cpp
OSMAirportDb db;
auto coord = db.lookup("LHR", 51.4700f, -0.4543f);
if (coord.isValid()) {
    qDebug() << "Best location for LHR:" << coord;
}
```
If the Heathrow entry contains a single station element, the station’s center is immediately returned as the most precise airport location.

### Example 2: Multiple terminals with Wikidata coordinate outside bounding box
```cpp
auto coord = db.lookup("MUC", 48.3538f, 11.7861f);
```
Given multiple terminals and an original coordinate outside the terminal bounding box, the function returns the center of the combined terminal bounding boxes, which is likely more accurate than the original Wikidata coordinate.

## Notes
- The lookup first verifies that the IATA code exists and that the provided coordinate lies within the airport’s bounding box (otherwise it returns an empty coordinate).
- Airports without any detailed station, entrance, or terminal data result in an empty coordinate since no optimization is possible.
- When multiple station elements exist, the function checks whether they are clustered (within `StationClusterDistance`) and uses the cluster center if so.
- For small airports lacking terminal details, but with a single entrance, that entrance coordinate is used.
- With multiple terminals, the center of the union of their bounding boxes is returned only if the original location is outside that union; otherwise, the function defers to the caller’s data.
- All debug logging is provided via `qDebug()` and can help trace which heuristic produced the result during runtime.
```

# wdCoord

# `wdCoord`

A convenience function to create an `OSM::Coordinate` instance from raw latitude and longitude values. This helper wraps the `OSM::Coordinate` constructor and centralizes any validation or formatting rules for geographic coordinates in one place.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions](#exceptions)  
6. [Usage Examples](#usage-examples)  
7. [Notes & Implementation Details](#notes--implementation-details)  

---

## Overview

`wdCoord` simplifies the creation of `OSM::Coordinate` objects by:

- Taking latitude and longitude in decimal degrees.
- Enforcing valid geographic ranges.
- Returning an immutable (const) `OSM::Coordinate` ready for mapping or spatial computations.

---

## Function Signature

```cpp
#include <OSM/Coordinate.h>

/// Constructs a validated OSM::Coordinate from latitude and longitude.
///
/// \param lat  Latitude in decimal degrees (−90.0 to +90.0).
/// \param lon  Longitude in decimal degrees (−180.0 to +180.0).
/// \return     A const OSM::Coordinate instance encapsulating the given point.
const OSM::Coordinate wdCoord(double lat, double lon);
```

---

## Parameters

| Name  | Type   | Description                                                    |
|-------|--------|----------------------------------------------------------------|
| `lat` | `double` | Latitude in decimal degrees. Must be between −90.0 and +90.0. |
| `lon` | `double` | Longitude in decimal degrees. Must be between −180.0 and +180.0. |

---

## Return Value

- **Type:** `const OSM::Coordinate`
- **Description:** An immutable `OSM::Coordinate` object representing the geographic point (`lat`, `lon`).

---

## Exceptions

| Exception Type            | Condition                                                               |
|---------------------------|-------------------------------------------------------------------------|
| `std::invalid_argument`   | Thrown if `lat` is outside of [−90.0, +90.0] or `lon` is outside of [−180.0, +180.0]. |
| `std::runtime_error`      | Thrown on other internal failures (e.g., coordinate system initialization errors). |

---

## Usage Examples

### Example 1: Creating a Coordinate for a Landmark

```cpp
#include <iostream>
#include <OSM/Coordinate.h>

// Create an OSM::Coordinate for the Eiffel Tower (Paris)
try {
    const OSM::Coordinate eiffelCoord = wdCoord(48.8584, 2.2945);
    std::cout << "Eiffel Tower → Lat: " 
              << eiffelCoord.latitude() 
              << ", Lon: " 
              << eiffelCoord.longitude() 
              << std::endl;
}
catch (const std::exception &ex) {
    std::cerr << "Failed to create coordinate: " << ex.what() << std::endl;
}
```

### Example 2: Batch‐Processing City Coordinates

```cpp
#include <vector>
#include <iostream>

struct City { std::string name; double lat; double lon; };

int main() {
    std::vector<City> cities = {
        {"New York",   40.7128, -74.0060},
        {"Sydney",    -33.8688, 151.2093},
        {"Cape Town", -33.9249,  18.4241}
    };

    std::vector<OSM::Coordinate> coords;
    coords.reserve(cities.size());

    for (auto const &city : cities) {
        // May throw invalid_argument if lat/lon out of range
        coords.push_back(wdCoord(city.lat, city.lon));
        std::cout << "Added " << city.name 
                  << " @ (" << coords.back().latitude()
                  << ", " << coords.back().longitude() << ")\n";
    }

    return 0;
}
```

---

## Notes & Implementation Details

- **Range Enforcement**  
  Internally, `wdCoord` calls the `OSM::Coordinate` constructor, which checks that:
  - Latitude ∈ [−90°, +90°]
  - Longitude ∈ [−180°, +180°]

- **Immutable Return**  
  The function returns a `const OSM::Coordinate` to signal that the returned object should not be modified after creation, preserving data integrity in your spatial pipelines.

- **Precision**  
  Uses `double` precision. If your application requires higher precision (e.g., sub‑millimeter accuracy), consider extending `OSM::Coordinate` or wrapping a higher‐precision type.

- **Header Dependency**  
  Make sure you include the proper OSM header:
  ```cpp
  #include <OSM/Coordinate.h>
  ```

- **Thread Safety**  
  `wdCoord` itself contains no global state and is thread‐safe assuming `OSM::Coordinate`’s constructor is thread‐safe.

---

*End of Documentation*