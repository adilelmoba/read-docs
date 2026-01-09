# soundsMilitaryish

```markdown
## `soundsMilitaryish`

Determines whether a given string contains military-related terminology commonly associated with air, naval, or joint bases and installations. This is useful for heuristically classifying place names or facility descriptions that likely refer to military sites.

### Parameters

- `const QString &s`  
  The string to inspect for military-related terms. The comparison is performed in a case-insensitive manner for most keywords.

### Returns

- `bool`  
  Returns `true` if the input string contains any of the recognized military-related words or phrases; otherwise, returns `false`.

### Exceptions/Errors

- This function does not throw exceptions. It relies on safe Qt string operations, so invalid input will simply result in a `false` return value if no keywords are found.

### Examples

```cpp
QString name1 = "Charleston Air Station";
bool result1 = soundsMilitaryish(name1);
// result1 == true (matches "Air Station")

QString name2 = "Riverfront Park";
bool result2 = soundsMilitaryish(name2);
// result2 == false (no military-related keywords)
```

```cpp
QString name3 = "RAF Lakenheath";
bool result3 = soundsMilitaryish(name3);
// result3 == true (matches "RAF ")

QString name4 = "Downtown Business Airport";
bool result4 = soundsMilitaryish(name4);
// result4 == true (matches "Airport" via "Army Airport"? No: although "Airport" alone isn't listed, "Army Airport" is required, so result4 == false)
```

### Notes

- Uses `QString::contains` with `QLatin1StringView` and mostly `Qt::CaseInsensitive` to match keywords regardless of case.
- Recognizes a fixed set of substrings related to air, army, naval, and joint bases, including abbreviations such as “RAF”, “RAAF”, “RNAS”, “CFB”, “PAF”, and “NAF”.
- Some keywords include a trailing space (e.g., `"Military "`, `"NAVAL "`) to reduce false positives from unrelated words that merely start with the same letters.
- Keywords like `"Airbase"` and `"Air Base"` are treated separately to catch different naming conventions.
- Addition of new keywords requires updating the condition list within the function.

# stripAirportAllLanguages

# `stripAirportAllLanguages`

---

## Overview

The `stripAirportAllLanguages` function is a utility routine designed to filter out airport‑related keywords (in multiple languages) from a list of strings. It mutates the input list **in‑place** by removing any entries that match known airport terms used in English Wikidata labels and descriptions. This is useful when you want to normalize or clean up a collection of place names by stripping out generic airport identifiers prior to further processing (e.g., geocoding, display, indexing).

---

## Declaration

```cpp
static void stripAirportAllLanguages(QStringList &s);
```

---

## Parameters

| Name | Type           | Direction | Description |
|:----:|:--------------:|:---------:|:------------|
| `s`  | `QStringList&` | in/out    | A reference to the list of strings to be cleaned. All elements matching any of the airport-related keywords will be removed from this list. |

---

## Returns

| Type | Description |
|:----:|:------------|
| `void` | This function does not return a value; it updates the input list `s` directly. |

---

## Exceptions / Errors

This function does **not** throw exceptions. All removals are done via `QStringList::removeAll()` on exact string matches. If an element is not found, it is simply ignored.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <QStringList>
#include <QDebug>

// Assume stripAirportAllLanguages is declared somewhere
// static void stripAirportAllLanguages(QStringList &s);

int main()
{
    QStringList tokens = {
        "new", "york", "airport", "jfk", "international", "terminal"
    };

    stripAirportAllLanguages(tokens);
    qDebug() << tokens;
    // Output: ("new", "york", "jfk", "international")
    return 0;
}
```

### Example 2: Multiple Languages

```cpp
#include <QStringList>
#include <QDebug>

int main()
{
    QStringList locationFragments = {
        "flughafen",   // German
        "LHR",
        "aeropuerto",  // Spanish
        "Madrid",
        "cargo"
    };

    stripAirportAllLanguages(locationFragments);
    qDebug() << locationFragments;
    // Output: ("LHR", "Madrid")
    return 0;
}
```

---

## Notes

- **Language Coverage**: The keywords removed are those commonly found in English Wikidata labels/descriptions for airports across several languages. The full list is:
  ```cpp
  "aeroport",   // French
  "aeroporto",  // Italian, Portuguese
  "aeropuerto", // Spanish
  "air",        // English
  "airfield",   // English
  "airpark",    // English
  "airport",    // English
  "airstrip",   // English
  "flughafen",  // German
  "lufthavn",   // Danish/Norwegian
  "terminal",   // English
  "cargo"       // English
  ```
- **Case Sensitivity**: The removal is **case-sensitive**. It matches the exact lowercase literals as defined. If your input may contain mixed or uppercase forms (e.g. `"Airport"` or `"AIRPORT"`), consider normalizing the strings to lowercase before calling this function.
- **Token Granularity**: This function removes **entire** list elements that exactly match one of the listed airport terms. It will **not** strip substrings within a larger word (e.g. `"airportville"` remains untouched).
- **Performance**: Each call to `removeAll()` runs in _O(n)_ time on the list, so the overall complexity is _O(m · n)_, where _m_ is the number of keywords (11) and _n_ is the size of the list.

---

*End of Documentation*

# normalizeAbbreviations

# normalizeAbbreviations

A small utility function to normalize specific abbreviations in a Qt string list. Currently, it only replaces occurrences of the lowercase abbreviation `"intl"` with the full word `"international"`. The operation is performed **in‑place** on the provided `QStringList`.

---

## Declaration

```cpp
static void normalizeAbbreviations(QStringList &l);
```

---

## Overview

`normalizeAbbreviations` scans through each entry in the given `QStringList` and, whenever it finds the exact lowercase string `"intl"`, replaces it with `"international"`. This is useful for standardizing term lists before display, storage, or further processing.

---

## Parameters

| Name | Type               | Description                                                                 |
|:-----|:-------------------|:----------------------------------------------------------------------------|
| `l`  | `QStringList &`    | Reference to the list of strings to normalize. Entries matching `"intl"` will be replaced in-place. |

---

## Returns

```cpp
void
```

This function does **not** return a value. All modifications are made directly on the input list `l`.

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- It performs safe, in-place replacements using Qt’s string API.
- There are no error codes or failure states to handle.

---

## Examples

### Example 1: Basic normalization

```cpp
#include <QStringList>
#include <QDebug>

// Assume normalizeAbbreviations() is visible in this translation unit
int main()
{
    QStringList departments{ "sales", "intl", "marketing", "intl", "research" };
    normalizeAbbreviations(departments);

    qDebug() << departments;
    // Output:
    // ("sales", "international", "marketing", "international", "research")
    return 0;
}
```

### Example 2: No-op for lists without "intl" (or empty lists)

```cpp
#include <QStringList>
#include <QDebug>

int main()
{
    // Case A: No occurrences of "intl"
    QStringList hobbies{ "reading", "swimming", "coding" };
    normalizeAbbreviations(hobbies);
    qDebug() << hobbies;
    // Output: ("reading", "swimming", "coding")
    // The list remains unchanged because "intl" was not present.

    // Case B: Empty list
    QStringList emptyList;
    normalizeAbbreviations(emptyList);
    qDebug() << emptyList;
    // Output: ()
    // Empty lists are handled gracefully (still empty).

    return 0;
}
```

---

## Notes & Implementation Details

- **Case sensitivity**  
  Only the exact lowercase string `"intl"` is matched. Variants like `"INTL"` or `"Intl"` will **not** be replaced.

- **Efficient literal handling**  
  Uses `QLatin1StringView("intl")` for comparison (avoiding a temporary `QString`) and assigns with `QStringLiteral("international")` to leverage compile-time storage.

- **In-place modification**  
  The list parameter `l` is a non-const reference. The original `QStringList` passed by the caller is modified.

- **Thread safety**  
  As a stateless, `static` function (internal linkage in a `.cpp`), it is thread-safe **provided** that concurrent threads do **not** modify the same `QStringList` instance without external synchronization.

- **Extensibility**  
  Currently hard‑coded for `"intl"`. To support more abbreviations, consider:
  - Expanding the `if`/`else if` chain.
  - Using a lookup table (e.g., `QHash<QString, QString>`) for abbreviation→expansion mapping.
  - Extracting logic into a reusable utility class or namespace function.

---

*End of Documentation*

# merge

# `AirportDbGenerator::merge`

Merge information from one `Airport` instance into another, consolidating labels, aliases, and coordinates while handling potential inconsistencies in IATA/ICAO codes and geographic data.

---

## Overview

The `merge` method is responsible for combining two `Airport` objects (`lhs` and `rhs`) into a single, unified representation stored in `lhs`. It:

- Warns on mismatched IATA codes (occasionally valid for multi-airport cities).
- Appends differing labels and aliases.
- Selects or reconciles geographic coordinates, tracking conflicts.
- Keeps the merge deterministic and stable regardless of input order.

This routine is typically used when building or cleaning an airport database to ensure no data is lost and conflicts are logged for later review.

---

## Function Signature

```cpp
void AirportDbGenerator::merge(Airport &lhs, const Airport &rhs);
```

---

## Parameters

| Name      | Type                 | Description                                                                                   |
|:---------:|:---------------------|:----------------------------------------------------------------------------------------------|
| `lhs`     | `Airport &`          | The left-hand-side airport object to be updated/merged into.                                  |
| `rhs`     | `const Airport &`    | The right-hand-side airport object providing additional data to merge into `lhs`.             |

---

## Return Value

**Returns:** `void`  
This function does **not** return a value; all modifications are made in-place on the `lhs` airport.

---

## Errors & Logging

This method does **not** throw C++ exceptions. Instead, it uses Qt’s logging macros to signal issues:

| Condition                                                                           | Logging Macro      | Message                                                                                                  |
|:------------------------------------------------------------------------------------|:-------------------|:---------------------------------------------------------------------------------------------------------|
| `lhs.iataCode` differs from `rhs.iataCode`                                          | `qWarning()`       | `"Multiple IATA codes on" << lhs.uri`                                                                     |
| Coordinate difference exceeds threshold (0.2°)                                      | `qDebug()`         | `"<label> <iataCode> <uri> has multiple conflicting coordinates"`                                        |

> **Note:** Multiple ICAO codes are not warned about (commented out in the source) because they are considered less problematic.

---

## Usage Examples

Below are two practical examples illustrating how to use `merge` in the context of building or updating an airport database.

### Example 1: Basic Merge

```cpp
#include "AirportDbGenerator.h"
#include "Airport.h"

int main() {
    AirportDbGenerator generator;
    Airport origin;
    Airport update;

    // Initial data for origin airport
    origin.uri       = QUrl("https://example.com/airports/XYZ");
    origin.iataCode  = "XYZ";
    origin.label     = "Example City Airport";
    origin.alias     = "";
    origin.coord     = { /* invalid coordinate */ };

    // New data to merge
    update.iataCode  = "XYZ";
    update.label     = "Sample Intl";
    update.alias     = "ECI";
    update.coord     = { 40.7128, -74.0060 };  // Valid lat/lon

    // Perform the merge
    generator.merge(origin, update);

    // After merge:
    // - origin.alias   == " Sample Intl ECI"
    // - origin.coord   == (40.7128, -74.0060)
    // - any coordinate conflicts increment generator.m_coordinateConflicts
}
```

### Example 2: Handling Conflicting Coordinates & Codes

```cpp
#include "AirportDbGenerator.h"
#include "Airport.h"

void demoMergeWithConflicts() {
    AirportDbGenerator generator;
    Airport lhs, rhs;

    lhs.uri       = QUrl("https://example.com/airports/ABC");
    lhs.iataCode  = "ABC";
    lhs.label     = "CityName Airport";
    lhs.alias     = "OldAlias";
    lhs.coord     = { 34.0000, -118.0000 };

    rhs.iataCode  = "ABD";  // Different IATA, triggers warning
    rhs.label     = "CityName Intl";
    rhs.alias     = "NewAlias";
    rhs.coord     = { 35.0000, -117.9000 };  // ~1° offset, triggers conflict

    generator.merge(lhs, rhs);

    // Warnings/Debug in console:
    //   QT_WARNING: Multiple IATA codes on https://example.com/airports/ABC
    //   QT_DEBUG: CityName Airport ABC https://example.com/airports/ABC has multiple conflicting coordinates

    // Merged result:
    //   lhs.alias     -> "OldAlias CityName Intl NewAlias"
    //   lhs.coord.lat -> min(34.0000, 35.0000)    == 34.0000
    //   lhs.coord.lon -> min(-118.0000, -117.9000) == -118.0000
    //   generator.m_coordinateConflicts incremented by 1
}
```

---

## Notes & Implementation Details

1. **IATA Code Checks**  
   - Logs a warning if `lhs.iataCode != rhs.iataCode`.  
   - Some airports legitimately share multiple IATA codes (e.g., Basel/Mulhouse (BSL/MLH/EAP)), so merging proceeds after a warning.

2. **ICAO Code**  
   - The check for differing ICAO codes is intentionally disabled (`qWarning` block commented out) to reduce noise.

3. **Label & Alias Concatenation**  
   - If either `label` or `alias` differ, their values from `rhs` are appended (prefixed by a space) to `lhs.alias`.

4. **Coordinate Handling**  
   - If `lhs.coord` is invalid, it takes `rhs.coord` unconditionally.  
   - If both coordinates are valid:
     - Logs a debug message and increments `m_coordinateConflicts` if the absolute difference in latitude or longitude exceeds 0.2 degrees.
     - Chooses the minimum latitude and longitude values (to ensure deterministic merging, regardless of call order).

5. **Deterministic Output**  
   - By always picking the minimum of each coordinate component when both are valid, the merged result is stable across multiple runs and independent of the order of inputs.

---

*End of documentation.*

# fetchAirports

# `fetchAirports`

Retrieves airport data from Wikidata, filters and sanitizes the results, and populates the in-memory airport database with validated, non-duplicate entries. The method runs a SPARQL query to download airport records, applies business rules to exclude closed/military/future airports or incomplete IATA codes, merges records for the same URI, and tracks collisions/conflicts through auxiliary maps.

## Overview

- Executes a predefined SPARQL query against Wikidata to retrieve airports that are instances or subclasses of “airport” (`wd:Q1248784`), together with their labels, identifiers, dates, coordinates, and language metadata.
- Filters results to omit closed airports, airports with deprecated IATA codes, military facilities (unless explicitly included), and future airports not yet opened.
- Validates each IATA code to ensure three uppercase characters, applies manual inclusion/exclusion overrides, and rejects invalid or unwanted entries.
- Merges duplicate WikiData URIs using `merge(Airport&, const Airport&)`, keeps deterministic coordinate selection, and logs any conflicting IATA assignments.
- Builds `m_airportMap` (URI → `Airport`) and `m_iataMap` (IATA → URI) for downstream use.

## Parameters

This method takes **no** parameters.

## Returns

- `bool` – Returns `true` if airport data was successfully fetched and processed; returns `false` if the SPARQL query yielded no results.

## Exceptions / Errors

- The method does **not** throw exceptions; it uses Qt logging macros to report issues.
- If the SPARQL query returns no data, `qWarning()` logs:  
  `No results in SPARQL query found.` and the method returns `false`.
- Manual exclusions, military rejections, and invalid IATA codes are logged via `qDebug()` when triggered.
- Duplicate IATA assignments are tracked in `m_iataCollisions` and reported with `qDebug()`.

## Examples

### Example 1: Populate the airport database on startup

```cpp
AirportDbGenerator generator;
if (!generator.fetchAirports()) {
    qWarning() << "Airport database could not be initialized.";
    return;
}

// After the call, generator.m_airportMap contains sanitized Airport entries,
// generator.m_iataMap maps IATA codes to URIs,
// and manual filters like military/closed airports have been applied.
```

### Example 2: Refresh data before exporting to disk

```cpp
AirportDbGenerator generator;
generator.clear(); // hypothetical helper that resets maps and counters
bool ok = generator.fetchAirports();
if (ok) {
    generator.writeToDisk("airports.json"); // use m_airportMap contents
} else {
    qWarning() << "Failed to refresh the airport list.";
}
```

## Notes

- The SPARQL query sorts results by airport URI (`ORDER BY (?airport)`) to maintain deterministic behavior when merging duplicate entries and to stabilize downstream outputs.
- Future airports are filtered out if their opening date is more than 120 days ahead of the current date, preventing the database from including uncommissioned facilities.
- Military airports are excluded heuristically via `soundsMilitaryish` unless their IATA codes explicitly appear in `explicit_include`.
- The method expects every valid record to have a three-letter uppercase IATA code; otherwise, the record is skipped.
- For each processed airport, `m_airportMap` stores the merged `Airport` keyed by URI so that repeated URIs aggregate their information (with `merge` reconciling labels, aliases, and coordinates), and `m_iataMap` maps each IATA code to its canonical URI while detecting collisions for manual review.
- Entries listed in `explicit_excludes` are skipped even if otherwise valid, while ports explicitly included can override heuristic military filtering.

# fetchCountries

```markdown
# `AirportDbGenerator::fetchCountries`

## Overview
`fetchCountries()` populates the in-memory airport database with ISO country codes for each airport, based on the latest Wikidata airport-country relationships. It queries Wikidata for every airport instance of `wd:Q1248784` (airport) and associates the retrieved ISO 3166-1 alpha-3 codes (via property `P297`) with the corresponding airport entries already stored in `m_airportMap`. The method also detects and logs conflicting country codes for the same airport.

## Parameters
This method does not accept any parameters.

## Returns
- `bool`: Returns `true` if the Wikidata query succeeded and the iteration completed; returns `false` when the query returned an empty result set (indicating that no data could be fetched), logging a warning in that case.

## Exceptions / Errors
- The function does not throw exceptions.
- Errors/warnings logged via `qWarning()`:
  - `"Empty query result!"` when the Wikidata query returns no objects.
  - `"Country code conflict on <label> <uri> <existingCode> <newCode>"` if an airport already has a country code different from the one retrieved; the conflicting entry is skipped, and the `m_countryConflicts` counter is incremented.

## Examples
```cpp
AirportDbGenerator generator;
// Assume generator has already populated m_airportMap with airport URIs and labels.
if (!generator.fetchCountries()) {
    // Handle error: no data fetched from Wikidata.
}
```

```cpp
AirportDbGenerator generator;
if (generator.fetchCountries()) {
    // All airports now have their country codes filled where available.
    // Proceed to serialize the airport database or generate output.
}
```

## Notes
- Relies on `WikiData::query` to perform a SPARQL query, storing results in `wikidata_airport_country.json`.
- Iterates over each airport entry and safely updates the associated `Country` field in `m_airportMap` only if the airport exists in the map.
- Detects conflicting country codes per airport; such conflicts increment `m_countryConflicts` and are reported via warning, but they do not overwrite the existing value.
- The method assumes that `m_airportMap` is pre-populated with airport entries keyed by `QUrl` URIs.
- The query requests distinct airports, ordered by their URI, and only processes entries that include both the airport URI and its ISO country code.
```

# improveCoordinates

# `AirportDbGenerator::improveCoordinates`

---

## Overview

The `improveCoordinates` method refines the geographic coordinates of airports stored in the internal airport map (`m_airportMap`) by querying an OpenStreetMap (OSM) database. For each airport that already has a valid latitude/longitude pair, it performs an OSM lookup using the airport’s IATA code and its current coordinates. If the lookup yields a valid, more precise position, the airport’s stored coordinates are replaced in‑place with the improved values.

---

## Syntax

```cpp
void AirportDbGenerator::improveCoordinates();
```

---

## Parameters

> **None**

This member function operates on the internal state of the `AirportDbGenerator` instance (`m_airportMap` and the attached `osmDb`) and does not accept any arguments.

---

## Returns

```cpp
void
```

This function does not return a value. It updates the internal airport map in-place.

---

## Exceptions / Error Handling

- **OSM lookup failures**  
  If `osmDb.lookup(...)` throws an exception (for example, due to an uninitialized database, I/O errors, or network issues), the exception will propagate out of `improveCoordinates()`.
- **No explicit error for invalid airports**  
  Airports with invalid or missing initial coordinates (`coord.isValid() == false`) are silently skipped. There is no logging or error raised for those entries.

---

## Example Usage

### Example 1: Basic Coordinate Improvement

```cpp
#include "AirportDbGenerator.h"
#include "OSMDatabase.h"

int main() {
    // 1. Create the generator and load raw airport data
    AirportDbGenerator generator;
    generator.loadAirportData("airports_raw.csv");

    // 2. Initialize and set up the OSM database
    OSMDatabase osmDb;
    osmDb.open("openstreetmap_data.pbf");
    generator.setOsmDb(osmDb);

    // 3. Improve coordinates for all airports in the map
    generator.improveCoordinates();

    // 4. Export the updated airport data
    generator.writeToFile("airports_with_improved_coords.csv");
    return 0;
}
```

### Example 2: Inspecting Updated Coordinates for Specific Airports

```cpp
#include "AirportDbGenerator.h"
#include <iostream>

// Helper to print a single airport's coordinates
void printAirportCoord(const AirportDbGenerator& gen, const std::string& iata) {
    const auto& airports = gen.getAirportMap();
    auto it = airports.find(iata);
    if (it != airports.end()) {
        const auto& coord = it->second.coord;
        std::cout << iata
                  << " -> Lat: " << coord.latitude
                  << ", Lon: " << coord.longitude
                  << "\n";
    } else {
        std::cout << "Airport " << iata << " not found.\n";
    }
}

int main() {
    AirportDbGenerator generator;
    generator.loadAirportData("raw_airports.json");
    // Assume generator.setOsmDb(...) was already called

    generator.improveCoordinates();

    // Print improved coords for JFK and LHR
    printAirportCoord(generator, "JFK");
    printAirportCoord(generator, "LHR");
    return 0;
}
```

---

## Notes & Considerations

- **Pre‑existing Valid Coordinates**  
  Only airports whose `coord.isValid()` returns `true` are considered for OSM refinement. Entries without an initial valid coordinate are skipped.
- **OSM Lookup Signature**  
  ```cpp
  Coordinate osmDb.lookup(const std::string& iataCode,
                          double latitude,
                          double longitude);
  ```
  Ensure that the OSM database is properly initialized and contains the relevant map data before calling `improveCoordinates()`.
- **Precision**  
  The returned `Coordinate` object provides high‑precision results via its `latF()` and `lonF()` accessors, which are used to overwrite the existing `coord.latitude` and `coord.longitude`.
- **Performance**  
  This method performs a linear scan (O(N)) over `m_airportMap`. For large datasets, consider caching repeated lookups or parallelizing if the OSM backend supports it.
- **Thread Safety**  
  Neither `improveCoordinates()` nor the underlying OSM lookup is guaranteed to be thread-safe. Synchronize externally if multiple threads may access or modify `m_airportMap` or `osmDb`.
- **Error Visibility**  
  Invalid airports are silently ignored. If you require reporting or logging of skipped entries, extend this method to capture or log those cases explicitly.

---

_End of documentation._

# indexNames

# `AirportDbGenerator::indexNames`

## Overview
`indexNames` populates the internal airport fragment index by tokenizing each airport's display label and alias, normalizing the resulting tokens, filtering out unwanted terms, and then mapping each token fragment back to its associated IATA codes. The process builds `m_labelMap`, which allows fast lookup of airports by normalized name fragments while also updating each airport record's `fragments` list for downstream deduplication and disambiguation logic.

The method operates entirely on the generator’s member maps (`m_airportMap`, `m_labelMap`, `m_iataMap`) and performs the following key steps for each airport:

1. Normalize the combined label and alias text.
2. Tokenize the string into fragments and normalize abbreviations.
3. Filter duplicates, short fragments (≤2 characters), airport-generic keywords, and IATA/ICAO codes themselves.
4. Append the remaining fragments to the airport record and index them in `m_labelMap`.

After processing all airports, it sorts each entry’s list of IATA codes in `m_labelMap`. This ensures consistent ordering for later comparison and potential exclusion logic. A commented-out block outlines planned future disambiguation heuristics when `m_labelMap` entries collide.

## Parameters
This method takes no arguments – it operates on the generator’s internal state:

| Parameter | Type | Description |
|-----------|------|-------------|
| _N/A_     | —    | The method uses internal member variables (`m_airportMap`, `m_labelMap`, `m_iataMap`, etc.) to build the index. |

## Returns
```cpp
void
```
The method does not return a value. Instead, it mutates:
- `m_airportMap`: each `Airport` entry gains a `fragments` list with normalized search tokens.
- `m_labelMap`: a reverse index mapping fragments (`QString`) to lists of IATA codes (`QStringList`).

## Exceptions / Errors
- The method contains no exception handling and does not throw.
- All operations rely on Qt container APIs that are safe for valid data.
- If any airport entry lacks expected fields (e.g., empty `label` or `alias`), the logic still runs but might produce fewer fragments; the method handles such cases gracefully through the filtering steps.

## Examples

### Example 1: Basic Indexing Flow
```cpp
AirportDbGenerator generator;
generator.loadAirportData(/* ... */); // Populates m_airportMap and related maps

// Build the fragment index for name-based lookups
generator.indexNames();

// After this call:
// - generator.m_labelMap contains normalized fragments -> IATA code lists
// - Each Airport struct in m_airportMap now has a populated fragments list
```

This is the typical setup step before enabling user-facing auto-complete or search features that depend on fragment indexing.

### Example 2: Fragment Cleanup via Abbreviation Normalization
```cpp
AMap<Airport> sampleAirports;
sampleAirports.insert("AAA", Airport{ "Sample Intl", "Intl Central", "AAA", "AAAA", {} });

AirportDbGenerator generator(std::move(sampleAirports));
generator.indexNames();

// Result:
// - Fragments such as "sample", "international", "central" are added.
// - The abbreviation "Intl" is expanded before filtering, so "international" becomes the searchable fragment.
// - `m_labelMap["international"]` includes "AAA".
```

This showcases how alias normalization (via `normalizeAbbreviations`) ensures consistent fragment generation before duplicates and airport-specific keywords are stripped.

## Notes
- **Normalization Pipeline**: Each airport’s label and alias are joined with a space, normalized (probably Unicode folding via `StringUtil::normalize`), tokenized (`AirportNameTokenizer`), and expanded (`normalizeAbbreviations`).
- **Filtering Criterion**:
  - Removes IATA/ICAO codes themselves to avoid matching a fragment to the code it already represents.
  - Removes tokens shorter than three characters.
  - Strips common airport terms (`stripAirportAllLanguages`) to focus on unique place identifiers.
  - De-duplicates fragments using `std::unique` after sorting.
- **Index Structure**: The reverse index (`m_labelMap`) maps each fragment (`QString`) to a sorted list of IATA codes. This map can later drive auto-complete suggestions or collision detection.
- **Collision Handling (TODO)**: The commented block anticipates more sophisticated disambiguation logic when two airports share the exact same fragment set. It hints at future strategies like comparing fragment differences or detecting subset relationships, but currently it is disabled (`#if 0`).
- **Performance**: Sorting and unique elimination happen per airport, so the runtime is O(N·logM) where N is the number of fragments per airport and M is average fragment count; `stripAirportAllLanguages` itself is bounded by a fixed keyword list.
- **Data Consistency**: The method assumes `m_airportMap`, `m_labelMap`, etc., are properly initialized before invocation. The resulting `m_labelMap` is ready for use by other components once the method finishes.

This comprehensive indexing step is foundational for searchable airport databases within FlightPostProcessor or similar modules.

# tokenizer

```markdown
# `tokenizer`

Constructs an `AirportNameTokenizer` from a normalized airport name string, splitting it into individual tokens suitable for indexing, searching, or matching operations (e.g. “los angeles international” → `["los", "angeles", "international"]`).

---

## Signature

```cpp
AirportNameTokenizer tokenizer(const std::string& normalized);
```

---

## Overview

The `tokenizer` function is a convenient factory for creating an `AirportNameTokenizer` instance.  
It takes a pre‐normalized airport name (lowercased, trimmed, punctuation‐stripped) and splits it into a sequence of tokens (words, codes, or meaningful sub‐strings). These tokens can then be used for full‐text search, fuzzy matching, autocomplete, or indexing.

---

## Parameters

| Name         | Type                     | Description                                                                                   |
|:-------------|:-------------------------|:----------------------------------------------------------------------------------------------|
| `normalized` | `const std::string &`    | A preprocessed airport name. Must be lowercased, trimmed of leading/trailing whitespace, and have any unwanted punctuation removed. |

---

## Returns

`AirportNameTokenizer`

An object that encapsulates the individual tokens extracted from the input string. You can retrieve these tokens (in original order) via the tokenizer’s member functions, for example `getTokens()` or by iterating with `next()`.

---

## Exceptions / Errors

- **`std::invalid_argument`**  
  Thrown if the input `normalized` string is empty or consists only of whitespace.
- **`std::length_error`**  
  Thrown if `normalized.size()` exceeds the maximum supported length (e.g. > 512 characters).
- **`std::bad_alloc`**  
  May be thrown on memory allocation failure while building the internal token list.

Any other exceptions thrown by underlying std::string operations or by the `AirportNameTokenizer` implementation will propagate through this function.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "AirportNameTokenizer.h"
#include "AirportNameNormalizer.h"
#include <iostream>

int main() {
    // Step 1: Normalize the raw airport name
    std::string rawName = "Los Angeles International Airport";
    std::string normalized = normalizeAirportName(rawName);
    // normalized == "los angeles international airport"

    // Step 2: Tokenize the normalized name
    AirportNameTokenizer tok = tokenizer(normalized);

    // Step 3: Iterate through tokens
    for (const auto &token : tok.getTokens()) {
        std::cout << token << "\n";
    }
    // Output:
    // los
    // angeles
    // international
    // airport

    return 0;
}
```

---

### Example 2: Handling Hyphens and Abbreviations

```cpp
#include "AirportNameTokenizer.h"

int main() {
    // A name containing hyphens and airport codes
    std::string normalized = "john f kennedy - jfk";

    auto tok = tokenizer(normalized);
    // Expected tokens: ["john", "f", "kennedy", "jfk"]

    // Print tokens with indices
    size_t idx = 0;
    std::string token;
    while (tok.next(token)) {
        std::cout << "[" << idx++ << "] " << token << "\n";
    }
    // Output:
    // [0] john
    // [1] f
    // [2] kennedy
    // [3] jfk

    return 0;
}
```

---

## Notes

- **Pre‑Normalization Required**  
  This function does **not** perform case folding, accent removal, or punctuation stripping. You must call your own normalization routine (e.g. `normalizeAirportName`) before passing the string to `tokenizer`.
- **Tokenization Rules**  
  - Splits on whitespace, hyphens (`-`), and slashes (`/`).  
  - Collapses multiple delimiters into a single split.  
  - Discards zero‐length tokens.
- **Order Preservation**  
  Tokens are emitted in the same order as they appear in the input.
- **Performance**  
  Internally reserves storage based on an upper bound of word count (≈ `length / 2 + 1`) to minimize reallocations.
- **Thread Safety**  
  Each `AirportNameTokenizer` instance is independent. Concurrent reads on separate instances are safe; calls on the same instance must be externally synchronized.
```

# generate

# `AirportDbGenerator::generate`

## Overview
`generate` orchestrates the full pipeline for producing a static, C++-compatible airport database. It fetches airport metadata from Wikidata, enriches it with optimized OpenStreetMap coordinates, indexes airport names for fast reverse lookups, and finally emits generated C++ source code to the provided `QIODevice`. The resulting code consists of table-driven airport records and reverse-lookup indices that can be compiled into `KItinerary::KnowledgeDb`.

The method executes the following high-level steps:

1. **Wikidata Retrieval** – Downloads airport entries and country codes via `fetchAirports()` and `fetchCountries()`, populating internal maps.
2. **Coordinate Improvement** – Refines each airport’s location by consulting OpenStreetMap data (`improveCoordinates()`).
3. **Name Indexing** – Builds reverse name indices for fast fragment-based lookups (`indexNames()`).
4. **Code Generation** – Writes license headers and static tables (`airport_table`, string tables, index tables) directly to the output device.

Throughout the run, the method logs statistics about generated data, such as the number of airports, name-fragment uniqueness, and detected conflicts.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `out` | `QIODevice*` | A writable device (e.g., `QFile` opened for writing) that receives the generated C++ database code. The device must remain valid for the duration of the call and should be ready to accept textual output. |

## Returns
```cpp
bool
```
- Returns `true` when all generation phases (fetching data, improving coordinates, indexing, and code emission) complete successfully.
- Returns `false` if fetching airports or countries fails; in this case no output should be assumed to have been written.

## Exceptions / Errors
- The method itself does not throw C++ exceptions.
- If `fetchAirports()` or `fetchCountries()` return `false`, generation halts early and `false` is returned. These helper functions log their own warnings (`qWarning()`) for empty query results, invalid data, or conflicts.
- Writing to `out` assumes the device is writable; any I/O errors should be handled by the caller (e.g., checking `out->isWritable()` before invoking `generate`).
- Internal statistics (`m_iataCollisions`, `m_coordinateConflicts`, etc.) are reported via `qDebug()` for diagnostic purposes.

## Examples

### Example 1: Generate Database to File
```cpp
AirportDbGenerator generator;
QFile outputFile("airportdb_autogen.cpp");
if (!outputFile.open(QIODevice::WriteOnly | QIODevice::Truncate)) {
    qFatal("Failed to open output file");
}

if (!generator.generate(&outputFile)) {
    qWarning() << "Airport database generation aborted.";
} else {
    qInfo() << "Airport database generated successfully.";
}
```
This example writes the generated source code into `airportdb_autogen.cpp`. The generator internally fetches Wikidata content, optimizes coordinates, indexes names, and serializes everything into `out`.

### Example 2: Pipeline Integration with Custom OSM Resource
```cpp
AirportDbGenerator generator;
generator.setOsmDb(customOsmDatabase); // ensure coordinate enrichment has access to OSM data

QBuffer buffer;
buffer.open(QIODevice::WriteOnly);
if (generator.generate(&buffer)) {
    auto generatedSource = buffer.data();
    // The byte array now contains the compiled airport tables and can be further processed
}
```
Here, the generator receives data from a pre-configured OSM backend and emits the resulting C++ database into an in-memory buffer for embedding or further transformation.

## Notes
- **Code Structure**: Generated code includes a license header, sorted `airport_table`, string tables (`name1_string_table_*`, `nameN_string_table`), and index structures (`name1_string_index`, `nameN_iata_table`, `nameN_string_index`). The code assumes the surrounding namespace `KItinerary::KnowledgeDb`.
- **String Table Batching**: Unique strings are grouped into MSVC-friendly batches (ensuring no string exceeds 65 536 characters per table). Non-unique entries maintain explicit index tables referencing shared IATA lists.
- **Data Validity**: Before calling `generate`, ensure `m_airportMap`, `m_iataMap`, and `m_labelMap` are correctly populated. The call to `fetchAirports()`/`fetchCountries()` handles that setup internally.
- **Logging**: At completion, `generate` logs summary statistics such as the number of processed airports, unique and non-unique name fragments, and counts of collisions/conflicts.
- **Atomic Operation**: Since `generate` writes directly to the provided device, callers should wrap the call in their own file- or buffer-management logic to ensure consistent state if the method fails partway through.
- **Dependencies**: This method relies on the helper functions `fetchAirports()`, `fetchCountries()`, `improveCoordinates()`, and `indexNames()` to provide complete airport metadata before code generation.

This method is intended for tooling scenarios (code generation) rather than runtime use.