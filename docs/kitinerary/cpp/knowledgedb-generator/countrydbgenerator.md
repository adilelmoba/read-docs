# generate

```markdown
# `CountryDbGenerator::generate`

## Overview
Generates the country knowledge database by collecting all required country-related datasets, emitting the generated C++ code through the supplied output device, and summarizing the result. This method acts as the primary entry point for producing the static `KnowledgeDb` country tables, including driving directions, power plug types, and UIC country codes.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `out` | `QIODevice*` | Target output device where the generated source code will be written. The device must be open for writing; typical examples include a `QFile` opened in write mode or an in-memory buffer for testing. |

## Returns

| Type | Description |
|------|-------------|
| `bool` | `true` if all data sources were successfully retrieved and the generated code was written; `false` if any data-fetching operation failed, in which case no partial generation occurs. |

## Exceptions / Errors
- The function does not throw C++ exceptions but relies on the return value to signal failure.
- A `false` return value indicates one or more of the following data-fetch helpers failed:
  - `fetchCountryList()`
  - `fetchDrivingDirections()`
  - `fetchPowerPlugTypes()`
  - `fetchUicCountryCodes()`
- Writing to the provided `QIODevice` may fail silently; ensure the device is writable and check for I/O errors if the return value is unexpectedly `true`.

## Examples

### Example 1: Writing to a File
```cpp
QFile file("generated_countrydb.cpp");
file.open(QIODevice::WriteOnly);
CountryDbGenerator generator;
if (!generator.generate(&file)) {
    qCritical() << "Country DB generation failed.";
}
file.close();
```
This example demonstrates generating the country database source file directly on disk. It checks the return value to detect data fetch failures.

### Example 2: Generating into an In-Memory Buffer (e.g., for Testing)
```cpp
QBuffer buffer;
buffer.open(QIODevice::WriteOnly);
CountryDbGenerator generator;
QVERIFY(generator.generate(&buffer));
QString generatedCode = buffer.data();
```
Generating into a `QBuffer` allows unit tests to inspect the emitted code without touching the filesystem.

## Notes
- The method writes a fixed header (`knowledgedb.h`, `countrydb_p.h`, namespace declarations) and delegates most of the heavy lifting to helper methods such as `writeCountryTable()` and `writeUicCodeTable()`.
- `CodeGen::writeLicenseHeaderWikidata(out)` inserts the required Wikidata license header at the top of the generated file.
- Before any code is written, the method ensures that all four dataset retrieval helpers succeed. This guards against producing incomplete or inconsistent data.
- After the generation, `printSummary()` logs summary statistics, which can be helpful for debugging or auditing generation runs.

# fetchCountryList

```markdown
# `CountryDbGenerator::fetchCountryList`

## Overview
`fetchCountryList` harvests country data from Wikidata, filters out non-active entities, and populates the local country registry, keyed by ISO 3166-1 alpha-2 codes. It ensures every entry has a valid two-letter ISO code, merges or inserts each country record, and detects conflicts where multiple Wikidata entries map to the same ISO code. This method is typically run during initialization or database refresh to keep the country database synchronized with Wikidata.

## Parameters
This method does not accept any parameters.

## Returns
- `bool` — Returns `true` if at least one country entry was successfully processed and populated; returns `false` if the initial Wikidata query yields no results.

## Exceptions / Errors
- Logs a warning `Empty query result!` and returns `false` if the Wikidata query response is empty.
- Logs `ISO 3166-1 alpha 2 format violation` when an ISO code is not exactly two uppercase letters.
- Logs `Conflict on ISO 3166-1 alpha 2 id` when the same ISO code is already mapped to a different country URI; the existing mapping is preserved and the new conflicting entry is skipped.
- Any errors encountered within `WikiData::query`, `insertOrMerge`, or underlying JSON parsing are expected to propagate through their own logging/error mechanisms (not explicitly handled here).

## Examples

### Example 1: Standard update run
```cpp
CountryDbGenerator generator;
if (!generator.fetchCountryList()) {
    qWarning() << "Failed to update country list from Wikidata.";
}
```
**Scenario**: Run during application startup to populate the local country database. If no data is retrieved, the warning is logged and the failure is reported through the boolean return value.

### Example 2: Invoked from a maintenance job
```cpp
void performDatabaseMaintenance(CountryDbGenerator &generator) {
    if (generator.fetchCountryList()) {
        qInfo() << "Country list refreshed successfully.";
    } else {
        qWarning() << "Wikidata country refresh returned no data. Maintenance aborted.";
    }
}
```
**Scenario**: Used in a scheduled job or CLI tool that periodically refreshes the country registry while reporting success/failure to the user.

## Notes
- The method executes a Wikidata SPARQL query (stored locally in `wikidata_country.json`) to collect distinct country URIs, labels, ISO codes (`P297`), and optionally the dissolution date (`P576`). It filters down to instances or subclasses of `wd:Q6256` (the country class) and includes both direct and inferred instances.
- Results marked as “demolished” (i.e., having `P576` set) are explicitly skipped to avoid listing obsolete countries.
- Each entry undergoes ISO code validation: the code must be exactly two letters and uppercase. Invalid codes are skipped with a warning.
- Upon encountering multiple Wikidata entries that share the same ISO code but different URIs, the method logs a conflict and increments `m_isoCodeConflicts` without overriding the existing mapping.
- The actual storage and merging logic is abstracted behind `insertOrMerge`, so this method assumes that function handles upserts correctly and returns the canonical URI used within the local registry.
- The method uses `m_isoCodeMap` (likely an `std::unordered_map<QString, QString>`) to maintain the ISO code → URI index for downstream lookups.
- Any warnings or conflicts are emitted via `qWarning()` to aid debugging during database generation without halting execution.
```

# fetchDrivingDirections

# `CountryDbGenerator::fetchDrivingDirections`

```cpp
bool CountryDbGenerator::fetchDrivingDirections();
```

---

## Overview

The `fetchDrivingDirections` method retrieves “driving side” information for all countries from Wikidata and inserts (or merges) the resulting records into a local country database. It performs a SPARQL query that selects each country’s driving side (left or right) and an optional end‑time qualifier, then processes the JSON results to update the internal data store.

---

## Function Signature

```cpp
bool CountryDbGenerator::fetchDrivingDirections();
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Return Value | Description                                                                                       |
|--------------|---------------------------------------------------------------------------------------------------|
| `true`       | The SPARQL query returned at least one result and all records were successfully inserted/merged.  |
| `false`      | The SPARQL query returned an empty result set (no driving‑side data) and a warning was emitted.  |

---

## Errors & Exceptions

Although this function does not throw any exceptions itself, errors may originate from underlying calls:

| Source                         | Error/Warning                               | Description                                                                                       |
|--------------------------------|----------------------------------------------|---------------------------------------------------------------------------------------------------|
| `WikiData::query(...)`         | —                                            | May throw or propagate network/JSON‑parsing errors if the Wikidata endpoint is unreachable or malformed. |
| `qWarning()`                   | `"Empty query result!"`                      | Emitted when the SPARQL query returns no rows.                                                    |
| `insertOrMerge(const QJsonObject&)` | —                                         | May throw or propagate database insertion/merge errors.                                            |

---

## SPARQL Query Details

The embedded SPARQL query collects three variables:

| Variable               | Description                                               |
|------------------------|-----------------------------------------------------------|
| `?country`             | Wikidata Q‑item for a country (`wd:Q6256` subclass).      |
| `?drivingSide`         | Driving side value (`P1622`), e.g. “left” or “right”.     |
| `?drivingSideEndTime`  | Optional qualifier (`P582`), the date the rule ended.     |

```sparql
SELECT DISTINCT ?country ?drivingSide ?drivingSideEndTime WHERE {
  { ?country wdt:P31/wdt:P279* wd:Q6256. }
  UNION
  { ?country p:P31 [ ps:P31 [ wdt:P279* wd:Q6256 ] ]. }
  ?country p:P1622 ?drivingSideStmt.
  ?drivingSideStmt ps:P1622 ?drivingSide.
  OPTIONAL { ?drivingSideStmt pq:P582 ?drivingSideEndTime. }
}
ORDER BY (?country)
```

---

## Examples

### Example 1: Basic Usage in `main()`

```cpp
#include "CountryDbGenerator.h"
#include <iostream>

int main()
{
    CountryDbGenerator dbGen;

    if (!dbGen.fetchDrivingDirections()) {
        std::cerr << "Error: Failed to fetch driving‑side data for countries.\n";
        return EXIT_FAILURE;
    }

    std::cout << "Successfully fetched and stored driving‑side information.\n";
    return EXIT_SUCCESS;
}
```

### Example 2: As Part of a Full Data‑Population Pipeline

```cpp
#include "CountryDbGenerator.h"
#include <stdexcept>

void populateCountryDatabase()
{
    CountryDbGenerator generator;

    // Fetch population, languages, etc.
    if (!generator.fetchPopulationStats()) {
        throw std::runtime_error("Fetching population statistics failed.");
    }

    // Fetch driving-side data
    if (!generator.fetchDrivingDirections()) {
        throw std::runtime_error("Fetching driving directions failed.");
    }

    // Continue with other related data imports...
}
```

---

## Notes & Implementation Considerations

- **Result Caching**: The SPARQL call writes raw results to `"wikidata_country_driving_side.json"`, which can be used for offline inspection or caching.
- **Deterministic Ordering**: `ORDER BY (?country)` ensures the same processing sequence across runs.
- **`insertOrMerge` Logic**: To avoid duplicates, newly fetched driving‑side records are merged with existing entries if they share the same country identifier.
- **Thread Safety**: `CountryDbGenerator` is not inherently thread‑safe. If fetching in parallel, ensure proper synchronization around shared resources.
- **Error Propagation**: While this function emits warnings for empty results, consider wrapping calls in try/catch blocks if you need to handle network/JSON/database exceptions upstream.
- **Extensibility**: You can adapt the SPARQL query to fetch additional qualifiers (e.g., start time) by extending the `OPTIONAL` clauses and updating the insert logic accordingly.

---

*End of documentation.*

# fetchPowerPlugTypes

```markdown
# `CountryDbGenerator::fetchPowerPlugTypes`

## Overview
`fetchPowerPlugTypes` populates the country database with the types of electrical power plugs used in each country. It performs a Wikidata query to retrieve power plug type statements (including optional end-times for historical plug types) for every recognized country, then merges that data into the generator’s internal database.

## Parameters
This method takes no parameters.

## Returns
- **Type**: `bool`
- **Description**: Returns `true` if the Wikidata query succeeded and at least one country was processed; returns `false` if the query result was empty (indicating no data was retrieved), preventing further processing.

## Exceptions / Errors
- Emits a warning via `qWarning()` with the message `"Empty query result!"` if the Wikidata query returns no rows. The function then returns `false`.
- Any issues originating from `WikiData::query` (such as network failures, timeouts, authentication issues, or malformed queries) are dependent on that function’s error handling and surface as failures; this function will return `false` if the resulting `QJsonArray` is empty.

## Examples

```cpp
CountryDbGenerator generator;
if (!generator.fetchPowerPlugTypes()) {
    qWarning() << "Failed to fetch power plug types. Database may be incomplete.";
}
```

```cpp
// After fetching plug types, proceed to inspect results.
CountryDbGenerator generator;
if (generator.fetchPowerPlugTypes()) {
    generator.commitChanges();
} else {
    generator.rollbackChanges();
}
```

## Notes
- This method relies on the Wikidata SPARQL endpoint via `WikiData::query`. The query filters for instances of countries (`wd:Q6256`) and extracts statement qualifiers for property `P2853` (power plug type), including optional end times (`P582`).
- Results are ordered by country URI to ensure deterministic processing order.
- Each entry returned from the query is passed to `insertOrMerge`, which merges the plug type data into the country dataset—this means duplicate statements are handled gracefully.
- The method is designed to be idempotent for repeated runs, as repeated merges on the same data should not corrupt existing entries.
- There is no direct retry logic inside this method; higher-level code should handle repeated attempts if necessary.
```

# insertOrMerge

```markdown
# `insertOrMerge`

## Overview
`insertOrMerge` processes a JSON object describing country metadata and either inserts a new `Country` entry into the generator’s internal list or merges the information with an existing entry that shares the same URI. It ensures that driver-side orientation, available plug types, and ISO code information are collected for each country, resolving conflicts when data is updated across multiple calls.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `obj` | `const QJsonObject&` | JSON representation of a country record. Expected fields include `"country"` (containing the country URI), `"countryLabel"` (country name), optional `"drivingSide"` and `"plugType"` entries, and `"isoCode"`. The method ignores entries whose `"drivingSideEndTime"` or `"plugTypeEndTime"` are present, treating them as discontinued information. |

## Returns

| Type | Description |
| --- | --- |
| `QUrl` | The URI of the country that was inserted or updated. Returns an empty `QUrl` if the provided `QJsonObject` is empty. |

## Exceptions / Errors
- No exceptions are thrown.
- If conflicting non-empty driving side information is detected for the same country URI, a warning is emitted via `qWarning()` and the existing driving side value is preserved.

## Examples

### Example 1: Inserting a new country

```cpp
QJsonObject countryObj;
countryObj.insert("country", QJsonObject{
    {"value", "http://example.org/country/US"}
});
countryObj.insert("countryLabel", QJsonObject{
    {"value", "United States"}
});
countryObj.insert("drivingSide", QJsonObject{
    {"value", "right"}
});
countryObj.insert("plugType", QJsonObject{
    {"value", "http://example.org/plugType/NEMA-5"}
});
countryObj.insert("isoCode", QJsonObject{
    {"value", "USA"}
});

QUrl uri = generator.insertOrMerge(countryObj);
// Inserts a new Country with URI http://example.org/country/US
```

### Example 2: Merging additional data

```cpp
QJsonObject updatedCountry;
updatedCountry.insert("country", QJsonObject{
    {"value", "http://example.org/country/US"}
});
updatedCountry.insert("plugType", QJsonObject{
    {"value", "http://example.org/plugType/NEMA-14"}
});

QUrl uri = generator.insertOrMerge(updatedCountry);
// Adds a new plug type to the existing entry without altering the driving side.
```

## Notes
- The method relies on a sorted container (`m_countries`) and uses `std::lower_bound` for efficient insertion/lookup; it assumes `Country` implements comparison operators consistent with sorting by URI.
- Driving side and plug type values with associated “EndTime” properties are treated as obsolete and ignored.
- When merging, the method prefers existing immutable data (e.g., driving side) in case of conflicting updates, while still logging a warning to aid debugging.
- Power plug types are deduplicated via `QSet` behavior on `QString` filenames after converting URIs to filenames.
- The method silently ignores the record if the input JSON is empty, returning a default-constructed `QUrl`.
```

# writeCountryTable

# `CountryDbGenerator::writeCountryTable`

```cpp
void CountryDbGenerator::writeCountryTable(QIODevice *out)
```

---

## Overview

`writeCountryTable()` serializes an internal list of country metadata into a C++ source‐code snippet: a static initializer for a `Country` array. It iterates over an ISO‑code → identifier map (`m_isoCodeMap`), looks up each country’s details in a sorted list (`m_countries`), determines the driving side, resolves power‑plug types to enum names, and emits the corresponding C++ code (including warnings for unknown plug types) into the provided `QIODevice`.

---

## Parameters

| Name | Type            | Description                                                                                           |
|:-----|:----------------|:------------------------------------------------------------------------------------------------------|
| `out`| `QIODevice*`    | Open and writeable output device (e.g., `QFile`, `QBuffer`). The generated C++ code is written here.  |

---

## Returns

```cpp
void
```
This function has no return value. On success, the country table is written into the supplied `QIODevice`.  

---

## Errors & Warnings

- **QIODevice write errors**:  
  If `out` is not open for writing or encounters an I/O error, subsequent calls to `out->write()` will fail silently (returning a negative value). It is the caller’s responsibility to check `out->isOpen()` / `out->error()` if desired.

- **Unknown plug types**:  
  If a power‑plug type in a country’s metadata does not match any entry in the `plug_type_table`, a warning is issued via Qt’s logging system:
  ```cpp
  qWarning() << "Unknown plug type" << plugType << (*countryIt).name;
  ```

---

## Examples

### Example 1: Writing to a C++ Source File

```cpp
#include <QFile>
#include "CountryDbGenerator.h"

void generateCountryTableFile()
{
    // Prepare the generator (assumes m_isoCodeMap, m_countries, plug_type_table are set up in the constructor)
    CountryDbGenerator generator(/* ... initialization ... */);

    // Open output file
    QFile outFile(QStringLiteral("country_table.cpp"));
    if (!outFile.open(QIODevice::WriteOnly | QIODevice::Truncate | QIODevice::Text)) {
        qWarning() << "Cannot open file for writing:" << outFile.fileName();
        return;
    }

    // Emit the static country_table[] initializer
    generator.writeCountryTable(&outFile);

    outFile.close();
    qInfo() << "country_table.cpp generated successfully.";
}
```

### Example 2: Unit‑Testing the Generated Output

```cpp
#include <QBuffer>
#include <QTest>
#include "CountryDbGenerator.h"

class TestCountryTableGeneration : public QObject
{
    Q_OBJECT

private slots:
    void testGeneratedFormat()
    {
        // Setup generator with test data
        CountryDbGenerator generator(/* test countries & mappings */);

        // Capture output in a QBuffer
        QBuffer buffer;
        buffer.open(QIODevice::WriteOnly);
        generator.writeCountryTable(&buffer);

        // Convert to QString for easier inspection/assertions
        QString output = QString::fromUtf8(buffer.data());

        // Basic sanity checks
        QVERIFY(output.startsWith("static const Country country_table[] = {"));
        QVERIFY(output.contains("DrivingSide::Left"));
        QVERIFY(output.contains("DrivingSide::Right"));
        QVERIFY(output.contains("DrivingSide::Unknown"));
        QVERIFY(output.endsWith("};\n\n"));
    }
};

QTEST_MAIN(TestCountryTableGeneration)
#include "TestCountryTableGeneration.moc"
```

---

## Notes & Implementation Details

1. **Dependency on Sorted Data**  
   - `m_countries` _must_ be sorted by the same key used in `m_isoCodeMap` for `std::lower_bound` to locate country entries correctly.

2. **Driving Side Resolution**  
   - The country’s `drivingSide` field is expected to end in one of two Wikidata IDs:
     - `"/Q14565199"` → `DrivingSide::Right`
     - `"/Q13196750"` → `DrivingSide::Left`
   - Anything else → `DrivingSide::Unknown`

3. **Power‑Plug Type Mapping**  
   - A global (or class-level) array `plug_type_table[plug_type_table_size]` maps Wikidata IDs to C++ enum names (`enumName`).  
   - Unknown plug types trigger a `qWarning()` but do not abort the generation.

4. **Output Format**  
   - The method writes a well‑formed C++ initializer:
     ```cpp
     static const Country country_table[] = {
         { CountryId{"US"}, DrivingSide::Right, {PLUG_TYPE_A|PLUG_TYPE_B} }, // United States
         …
     };
     ```
   - Finalizes with two line breaks for readability.

5. **Thread Safety**  
   - This method is **not** thread‑safe if multiple threads share and modify `m_isoCodeMap`, `m_countries`, or the plug‑type table concurrently.

---

_End of documentation._

# printSummary

# `CountryDbGenerator::printSummary`

Prints a concise summary of the country database generation process to the debug output. This routine reports:

- The total number of countries added to the ISO code map.
- The total number of countries added to the UIC code lookup table.
- Any ISO 3166-1 alpha‑2 code collisions detected during generation.

---

## Overview

The `printSummary` method provides immediate feedback—via Qt’s debug logging facility (`qDebug()`)—about the internal state of a `CountryDbGenerator` instance after its database-building steps have completed. It helps developers verify that the expected number of entries were created and identify any code‐collision issues in the country-code data.

---

## Syntax

```cpp
void CountryDbGenerator::printSummary();
```

---

## Parameters

This function does **not** accept any parameters.

---

## Return Value

| Type | Description                                 |
|:----:|---------------------------------------------|
| `void` | No return value. Output is written to debug. |

---

## Exceptions / Errors

`printSummary` itself does **not** throw exceptions and does not perform any error handling. It simply inspects internal member containers and emits their sizes or contents. If underlying member data is in an invalid state, this routine will still attempt to print whatever values are present (e.g., zero sizes or empty collision lists).

---

## Examples

Below are two practical examples showing how to invoke `printSummary` in typical workflows.

### Example 1: Basic Usage After Data Load

```cpp
#include "CountryDbGenerator.h"

int main()
{
    CountryDbGenerator generator;

    // 1. Load or build country data from some source.
    generator.loadFromCsv("/path/to/countries.csv");
    generator.generateUiCodes();

    // 2. Print a summary of the loaded/generated data to debug output.
    generator.printSummary();

    return 0;
}
```

> **Expected debug output** (example):  
> ```
> Generated database containing 249 countries.
> Generated UIC code lookup table for 249 countries.
> ISO 3166-1 alpha 2 code collisions: { "CD" -> ["CG", "CF"], "RU" -> ["RN"] }
> ```

---

### Example 2: After Merging Multiple Data Sources

```cpp
#include "CountryDbGenerator.h"

void importAndSummarize(const QStringList& sources)
{
    CountryDbGenerator dbGen;

    // Merge multiple data sources (e.g., CSV, JSON, XML)
    for (const QString &file : sources) {
        if (file.endsWith(".csv")) {
            dbGen.loadFromCsv(file);
        } else if (file.endsWith(".json")) {
            dbGen.loadFromJson(file);
        }
        // Potentially more importers...
    }

    // Build the UIC lookup table based on the merged data
    dbGen.generateUiCodes();

    // Print out a detailed summary of the final merged database
    dbGen.printSummary();
}

// Somewhere in application startup
QStringList dataFiles = { "countries.csv", "extra_countries.json" };
importAndSummarize(dataFiles);
```

---

## Notes

- **Qt Dependency**:  
  `printSummary` uses `qDebug()` from the Qt framework. Ensure that your application is built with Qt’s debug logging enabled if you want to see the output (e.g., not suppressed by a release build configuration or custom message handler).

- **Idempotence**:  
  Calling `printSummary` multiple times does not alter the internal state of `CountryDbGenerator`. It merely reads and logs member data.

- **Collision Reporting**:  
  The `m_isoCodeConflicts` member holds details about any ISO 3166-1 alpha‑2 code collisions detected during import or generation. If no collisions are found, the logged container will be empty.

- **Thread Safety**:  
  This method is **not** inherently thread-safe. If you invoke data-generation methods concurrently, ensure external synchronization before calling `printSummary`.

---

*Generated by your development team’s documentation toolchain. For further details on `CountryDbGenerator`, its data sources, or other utility methods, refer to the main codebase and header comments.*