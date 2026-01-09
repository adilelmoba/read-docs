# lookupStation

# `lookupStation` Function Reference

```cpp
template <typename Id, std::size_t Size>
static TrainStation lookupStation(Id id,
                                  const TrainStationIdIndex<Id>(&tab)[Size]);
```

---

## Overview

`lookupStation` performs a binary search on a precomputed, sorted lookup table (`tab`) of station IDs to efficiently retrieve the corresponding `TrainStation` object from a global repository (`trainstation_table`). If the specified `id` is not found, or if the lookup table entry is invalid, the function returns a default‐constructed (empty/invalid) `TrainStation`.

---

## Template Parameters

| Name   | Description                                                              |
|:-------|:-------------------------------------------------------------------------|
| `Id`   | The type used to identify a station (e.g., `int`, `std::string`, a custom ID type). |
| `Size` | The compile-time number of entries in the lookup table array `tab`.      |

---

## Parameters

| Parameter | Type                                                       | Description                                                                                      |
|:----------|:-----------------------------------------------------------|:-------------------------------------------------------------------------------------------------|
| `id`      | `Id`                                                       | The station identifier to look up.                                                               |
| `tab`     | `const TrainStationIdIndex<Id>(&)[Size]`                   | A **sorted** array of `TrainStationIdIndex<Id>` entries mapping station IDs to table indices.   |

**Requirements on `tab`:**  
- Must be sorted in **ascending** order by `stationId`.  
- Each entry’s `stationIndex` must contain a valid index referring to `trainstation_table`.  
- `TrainStationIdIndex<Id>` must support comparison with `Id` (i.e., an `operator<(const Id&)` or equivalent comparator).

---

## Return Value

| Return Type    | Description                                                                                                   |
|:---------------|:--------------------------------------------------------------------------------------------------------------|
| `TrainStation` | - On success: a copy of the `TrainStation` object from `trainstation_table` at the matching index.<br>- On failure: a default-constructed (empty/invalid) `TrainStation`. |

---

## Exceptions / Errors

This function itself does not explicitly throw, but the following conditions **may** result in exceptions or undefined behavior:

| Condition                                                      | Effect                                                                      |
|:---------------------------------------------------------------|:----------------------------------------------------------------------------|
| `stationIndex` is empty (`std::nullopt`)                       | Throws `std::bad_optional_access` when calling `stationIndex.value()`.       |
| `stationIndex.value()` is out of range for `trainstation_table`| Undefined behavior (out-of-bounds access).                                   |
| `tab` is not sorted by `stationId`                             | Undefined behavior: `std::lower_bound` requires a sorted range.              |
| Underlying comparisons (`operator<`) throw                     | Propagates any exception thrown by the comparison functor or `operator<`.    |

---

## Usage Examples

Below are two typical usage scenarios. These examples assume:

```cpp
// Hypothetical global repository of stations; must be populated at program start.
extern std::vector<TrainStation> trainstation_table;

// Mapping struct for building the index table.
template <typename Id>
struct TrainStationIdIndex {
    Id                    stationId;     // Unique station identifier
    std::optional<size_t> stationIndex;  // Index into trainstation_table

    // Compare against an Id for binary search.
    bool operator<(const Id& rhs) const noexcept {
        return stationId < rhs;
    }
};
```

---

### Example 1: Lookup by Integer ID

```cpp
#include <array>
#include <iostream>

// Prebuilt, sorted lookup table of station IDs → indices.
static const std::array<TrainStationIdIndex<int>, 5> stationLookup = {{
    {100, 0},
    {101, 1},
    {102, 2},
    {103, 3},
    {104, 4}
}};

int main() {
    int queryId = 102;
    TrainStation st = lookupStation(queryId, stationLookup);

    if (st.isValid()) {
        std::cout << "Found station " 
                  << st.getName() 
                  << " (ID=" << queryId << ")\n";
    } else {
        std::cout << "Station ID " << queryId << " not found.\n";
    }
    return 0;
}
```

**Output (assuming valid entries):**
```
Found station Central Station (ID=102)
```

---

### Example 2: Lookup by String ID with Failure Case

```cpp
#include <array>
#include <string>
#include <iostream>

// Suppose station IDs are strings.
static const std::array<TrainStationIdIndex<std::string>, 3> stationLookupStr = {{
    {"A1",  0},
    {"B42", 1},
    {"C99", 2}
}};

int main() {
    std::string queryId1 = "B42";
    std::string queryId2 = "X00";

    // Successful lookup
    TrainStation st1 = lookupStation(queryId1, stationLookupStr);
    if (st1.isValid()) {
        std::cout << "Station '" << queryId1 << "' -> " << st1.getName() << "\n";
    }

    // Failed lookup
    TrainStation st2 = lookupStation(queryId2, stationLookupStr);
    if (!st2.isValid()) {
        std::cout << "Station '" << queryId2 << "' not found.\n";
    }

    return 0;
}
```

**Possible output:**
```
Station 'B42' -> Riverside Depot
Station 'X00' not found.
```

---

## Notes

- **Performance**: The function uses binary search (`std::lower_bound`), yielding **O(log N)** lookup time, where **N = Size** of the lookup array.
- **Array Size Deduction**: The template parameter `Size` is automatically deduced from the array you pass in, preventing mismatches between the function signature and the data.
- **Global State**: It relies on a global or externally defined `trainstation_table` (e.g., `std::vector<TrainStation>`) that must be populated and remain stable for the lifetime of lookups.
- **Default Return**: Returning `{}` yields a default-constructed `TrainStation`. Ensure your `TrainStation` class has a way to detect an “invalid” or “empty” instance (e.g., an `isValid()` method).
- **Correctness**: To avoid subtle bugs:
  1. Always keep `tab` sorted by `stationId`.  
  2. Ensure each `stationIndex` is set and in-range for `trainstation_table`.  
  3. Do not modify `tab` or `trainstation_table` while lookups are in flight (no concurrent writes without proper synchronization).  

---

*End of `lookupStation` documentation.*

# stationForIbnr

```markdown
# `KnowledgeDb::stationForIbnr`

## Overview
`stationForIbnr` is a convenience wrapper in `KnowledgeDb` that maps an **IBNR** (a unique station identifier) to its corresponding `TrainStation` object. Under the hood, it delegates to `lookupStation`, which performs a binary search over a precomputed, sorted `ibnr_table`. This makes lookups fast (O(log N)) while keeping the API focused on the domain-specific identifier type.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `ibnr` | `IBNR` | The IBNR (International Booking Number Reference or similar domain-specific ID) to resolve to a station. This ID is searched for in the sorted `ibnr_table` index. |

> **Note**: `ibnr_table` is expected to be a sorted, compile-time array of `TrainStationIdIndex<IBNR>` entries, each pointing to a slot in the global `trainstation_table`.

## Returns

| Type | Description |
| --- | --- |
| `TrainStation` | If the `ibnr` is found, returns a copy of the corresponding `TrainStation` from `trainstation_table`. If not found or if the index mapping is invalid, returns a default-constructed (invalid/empty) `TrainStation`. |

## Exceptions / Errors

This function itself does not throw, but the underlying `lookupStation` can lead to issues if its assumptions are violated:

- If an entry’s `stationIndex` is empty (`std::nullopt`), accessing `.value()` throws `std::bad_optional_access`.
- If `stationIndex.value()` is out of bounds for `trainstation_table`, behavior is undefined (out-of-range access).
- If `ibnr_table` is not sorted by `stationId`, binary search via `std::lower_bound` invokes undefined behavior.
- Any exception thrown by `IBNR` comparisons (`operator<`) propagates up.

Ensure data invariants before calling this function.

## Examples

### Example 1: Successful lookup for a valid IBNR

```cpp
#include <iostream>

void printStationForIbnr(KnowledgeDb& db, IBNR id) {
    TrainStation station = db.stationForIbnr(id);
    if (station.isValid()) {
        std::cout << "IBNR " << id << " => " << station.getName() << "\n";
    } else {
        std::cout << "IBNR " << id << " is not available.\n";
    }
}

int main() {
    KnowledgeDb db;
    IBNR target = IBNR::from("123-ABC");
    printStationForIbnr(db, target);
    return 0;
}
```

**Possible output:**
```
IBNR 123-ABC => Grand Central Hub
```

### Example 2: Handling a missing IBNR entry

```cpp
KnowledgeDb db;
IBNR missing = IBNR::from("999-UNKNOWN");

TrainStation station = db.stationForIbnr(missing);
if (!station.isValid()) {
    std::cerr << "No station matches IBNR " << missing << ".\n";
}
```

This gracefully handles cases where the IBNR is not present, relying on the default-constructed `TrainStation` to signal failure.

## Notes

- `stationForIbnr` abstracts the `lookupStation` template by binding it to the `IBNR` lookup table (`ibnr_table`), so callers do not need to interact with the index directly.
- Because the function returns by value, it is safe to store or move the resulting `TrainStation` without affecting the underlying repository.
- The reliability of the lookup depends entirely on the correctness of `ibnr_table` (sorted order, valid `stationIndex` values) and the global `trainstation_table`. These tables should be initialized once and remain constant during lookups.
- If multiple threads perform lookups concurrently, no synchronization is required as long as the indexed tables are read-only after initialization.
- An invalid/default `TrainStation` should be detectable via `isValid()` or a similar guard to differentiate between success and failure.
```

# stationForUic

```markdown
# `stationForUic`

## Overview
`stationForUic` is a convenience function that resolves a `TrainStation` from its UIC (International Union of Railways) identifier. Internally, it delegates to the generic `lookupStation` helper, passing the provided `UICStation` ID and the precomputed `uic_table`. Because `uic_table` is sorted and indexed, the lookup completes in logarithmic time, allowing efficient retrieval of station metadata from the shared `trainstation_table`.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `uic` | `UICStation` | The UIC identifier of the station to resolve. This type represents a unique station ID as defined by the UIC standard (typically an integral type or a wrapper around it). |

## Returns

| Type | Description |
| ---- | ----------- |
| `TrainStation` | On success, returns a copy of the `TrainStation` entry from `trainstation_table` corresponding to `uic`. If the UIC ID is not present in `uic_table`, or if an entry is invalid, returns a default-constructed `TrainStation`, which should be interpreted as “not found” (e.g., `TrainStation::isValid()` returns `false`). |

## Exceptions / Errors

While `stationForUic` itself performs no additional checks beyond what `lookupStation` does, it inherits all of `lookupStation`’s failure modes:

- If an entry in `uic_table` has `stationIndex == std::nullopt`, `lookupStation` will throw `std::bad_optional_access`.
- If `stationIndex.value()` refers to an index outside `trainstation_table`, the behavior is undefined (likely a crash).
- If `uic_table` is not sorted by `stationId`, the binary search inside `lookupStation` yields undefined behavior.
- If the comparison operators used in `lookupStation` throw (e.g., `operator<` for `UICStation`), those exceptions propagate out of `stationForUic`.

Ensure that `uic_table` is built correctly (sorted and index-valid) and that `trainstation_table` remains stable to avoid these conditions.

## Examples

```cpp
#include <iostream>

// Assume uic_table is a constexpr array of TrainStationIdIndex<UICStation>
// and trainstation_table is populated elsewhere.

int main() {
    UICStation berlinMain = 8011160; // Example UIC code for Berlin Hbf
    TrainStation station = stationForUic(berlinMain);

    if (station.isValid()) {
        std::cout << "Station: " << station.getName()
                  << " (UIC=" << berlinMain << ")\n";
    } else {
        std::cout << "UIC " << berlinMain << " could not be resolved.\n";
    }
    return 0;
}
```

```cpp
#include <iostream>

void printStation(UICStation id) {
    TrainStation station = stationForUic(id);
    if (station.isValid()) {
        std::cout << station.getName() << " — platform "
                  << station.getPlatformCount() << "\n";
    } else {
        std::cout << "Unknown UIC station: " << id << "\n";
    }
}

int main() {
    printStation(8000105); // Known station
    printStation(9999999); // Non-existent UIC
    return 0;
}
```

## Notes

- `stationForUic` simply passes the UIC identifier and the statically defined `uic_table` to `lookupStation`. Because the table is typically stored as a `std::array<TrainStationIdIndex<UICStation>, N>` or similar, the function benefits from compile-time size deduction.
- The returned `TrainStation` is a copy from `trainstation_table`. For performance-sensitive code, consider verifying if `TrainStation` is cheaply movable (e.g., move constructor) when passing it through APIs.
- Since the function relies on global state (`uic_table` and `trainstation_table`), ensure these are initialized before the first call (e.g., during program startup) and remain unchanged during lookups unless external synchronization is applied.
- Keep `uic_table` sorted by `UICStation` values and ensure each entry’s `stationIndex` contains a valid index. Any deviation may lead to undefined behavior in the underlying `lookupStation`.
- For diagnostics, handle the “invalid” return case gracefully (e.g., log a warning or fallback to another data source) rather than assuming the station always exists.
```

# stationForSncfStationId

```markdown
# `stationForSncfStationId`

## Overview
Retrieves a `TrainStation` object that corresponds to the given SNCF-specific station identifier by leveraging the precomputed `sncfStationId_table`. Internally, the function forwards the request to `lookupStation`, which performs a binary search over a sorted lookup table of `(SncfStationId → TrainStation)` mappings. This enables fast, O(log N) lookups without exposing the details of the repository or table management.

## Parameters

| Name            | Type            | Description |
|-----------------|-----------------|-------------|
| `sncfId`        | `SncfStationId` | The SNCF-specific identifier of the station to locate. Must match the format/type used in `sncfStationId_table`. |

> **Note:** `sncfStationId_table` is expected to be a sorted array of `TrainStationIdIndex<SncfStationId>` entries where each entry contains a unique `stationId` and an optional index pointing into the global `trainstation_table`.

## Returns
| Type | Description |
|------|-------------|
| `TrainStation` | Returns the `TrainStation` instance located via the matching `SncfStationId`. If the ID is not found or the lookup entry is invalid, the function returns a default-constructed (invalid/empty) `TrainStation`. Budget your callers to check for validity (e.g., via an `isValid()` method). |

## Exceptions / Errors
- Throws `std::bad_optional_access` if a lookup entry exists but its `stationIndex` is not populated (`std::nullopt`), and the lookup tries to access the missing value.
- Undefined behavior if `stationIndex.value()` refers to an index outside the bounds of `trainstation_table`.
- Undefined behavior if `sncfStationId_table` is not sorted by `stationId`, since `lookupStation` relies on `std::lower_bound`.
- Propagates any exceptions thrown by `SncfStationId` comparisons (`operator<`) or other operations used during binary search.

## Examples

### Example 1: Successful lookup using integer IDs
```cpp
// Suppose SncfStationId is an alias for int.
using SncfStationId = int;

// Prebuilt lookup table mapping SNCF IDs to indices in trainstation_table.
static const std::array<TrainStationIdIndex<SncfStationId>, 3> sncfStationId_table = {{
    {1100, 0},
    {1103, 1},
    {1107, 2}
}};

int main() {
    SncfStationId query = 1103;
    TrainStation station = KnowledgeDb::stationForSncfStationId(query);
    if (station.isValid()) {
        std::cout << "Found SNCF station: " << station.getName() << "\n";
    } else {
        std::cout << "Station ID " << query << " not found.\n";
    }
}
```

### Example 2: Handling a missing SNCF ID
```cpp
int main() {
    SncfStationId missingId = 9999;
    TrainStation station = KnowledgeDb::stationForSncfStationId(missingId);
    if (!station.isValid()) {
        std::cerr << "SNCF station ID " << missingId << " does not exist in the knowledge base.\n";
    }
}
```

## Notes
- `stationForSncfStationId` is a thin wrapper around `lookupStation`, so most of the guarantees and preconditions (sorted table, valid indices, populated global `trainstation_table`) apply unchanged.
- Ensure `sncfStationId_table` stays sorted by `SncfStationId` and that the indices it contains remain valid even if `trainstation_table` is resized or modified.
- Because lookups return a copy of the `TrainStation`, callers should rely on `TrainStation`’s own API (e.g., `isValid()`) to detect failures.
- The function itself does not perform synchronization; if `sncfStationId_table` or `trainstation_table` can mutate concurrently, protect accesses with appropriate locks.

# stationForIndianRailwaysStationCode

## `stationForIndianRailwaysStationCode`

### Overview
Retrieves the `TrainStation` record that corresponds to a given Indian Railways station code. This function performs a binary search on a pre-built index of station codes to efficiently locate the associated station entry within the `trainstation_table`. It is designed for fast lookup of station metadata when only the station code is known.

### Parameters
- `code` (`const QString &`): A QString representing the Indian Railways station code to look up. The code is converted to UTF-8 before the search is performed.

### Returns
- `TrainStation`: Returns a populated `TrainStation` object if the station code is found in the database. If the code does not exist, an empty `TrainStation` (default-constructed) is returned.

### Exceptions/Errors
- This function does not throw exceptions. If the station code is not present, it simply returns an empty `TrainStation` object.
- It assumes the `indianRailwaysSationCode_index` and `trainstation_table` remain valid while the function executes.

### Examples

```cpp
QString code = "NDLS"; // New Delhi station code
TrainStation station = knowledgeDb.stationForIndianRailwaysStationCode(code);
if (!station.isEmpty()) {
    qDebug() << "Station name:" << station.name();
}
```

```cpp
QString code = "XYZ";
TrainStation station = knowledgeDb.stationForIndianRailwaysStationCode(code);
if (station.isEmpty()) {
    qDebug() << "Station code" << code << "is not registered.";
}
```

### Notes
- The function uses `std::lower_bound` on a sorted index (`indianRailwaysSationCode_index`) for O(log n) lookup time.
- The comparison leverages `strcmp` against a continuous `QByteArray` string table (`indianRailwaysSationCode_stringtable`) to avoid reallocations.
- The index entries hold offsets into the string table and an optional station index, so valid lookups depend on consistent, precomputed index data.
- If the target station code exists, the function directly indexes into `trainstation_table` via the stored station index.

# stationForVRStationCode

### `stationForVRStationCode`

#### Overview
`KnowledgeDb::stationForVRStationCode` resolves a `VRStationCode` to its corresponding `TrainStation` object using the precomputed `vrfiConnexionsId_table`. Internally it delegates to the shared `lookupStation` helper, which performs a binary search on a sorted index table and retrieves the associated entry from the global `trainstation_table`. The function provides an efficient, read-only mapping from VR-specific identifiers to the shared station repository.

#### Parameters

| Name | Type | Description |
| --- | --- | --- |
| `vrStation` | `VRStationCode` | The VR-specific station identifier that you want to resolve. This identifier must correspond to one of the entries registered in the `vrfiConnexionsId_table`. |

#### Returns
`TrainStation` – On success, returns a copy of the `TrainStation` found at the index mapped from `vrStation`. If the identifier is not found or the table entry is invalid, it returns a default-constructed (empty/invalid) `TrainStation`.

#### Exceptions / Errors

| Condition | Effect |
| --- | --- |
| `vrStation` is missing from `vrfiConnexionsId_table` | Results in a default-constructed `TrainStation` (treated as “not found”). |
| `stationIndex` entry for `vrStation` is `std::nullopt` | `lookupStation` will throw `std::bad_optional_access` (unless guarded). |
| `stationIndex` value is out of bounds for `trainstation_table` | Undefined behavior due to out-of-range access. |
| `vrfiConnexionsId_table` is not sorted by `stationId` | Undefined behavior because `std::lower_bound` requires sorted input. |
| Comparison (`operator<`) throws | The exception propagates from the comparison operator used during the binary search. |

#### Examples

##### Example 1: Valid VR station lookup
```cpp
VRStationCode queryCode = {/* some valid VR identifier */};
TrainStation station = knowledgeDb.stationForVRStationCode(queryCode);
if (station.isValid()) {
    std::cout << "VR station maps to: " << station.getName() << "\n";
} else {
    std::cout << "VR station code not recognized.\n";
}
```

##### Example 2: Handling invalid or missing VR station
```cpp
VRStationCode invalidCode = {/* identifier not present in table */};
TrainStation station = knowledgeDb.stationForVRStationCode(invalidCode);
if (!station.isValid()) {
    std::cerr << "Unable to resolve VR station code: " << invalidCode << "\n";
    // Fallback logic: prompt user for manual selection, log the event, etc.
}
```

#### Notes
- `vrfiConnexionsId_table` must remain sorted by `stationId` and must contain valid `stationIndex` references into `trainstation_table`.
- Lookup performance is O(log N) due to binary search inside `lookupStation`.
- The function relies on the global `trainstation_table` remaining populated and immutable during lookups.
- Any modification to the lookup table or `trainstation_table` entries must be synchronized if lookups occur concurrently.
- The resulting `TrainStation` instance should provide a reliable `isValid()` (or equivalent) query to detect the “not found” case before accessing its data.

# stationForBenerailId

# `stationForBenerailId`

## Overview
`stationForBenerailId` is a convenience wrapper in the `KnowledgeDb` class that retrieves a `TrainStation` object corresponding to a given `BenerailStationId`. Internally, it delegates to the generic `lookupStation` helper, passing the `benerail_table`, which contains a prebuilt, sorted association between `BenerailStationId` values and indices into the global `trainstation_table`. This function provides a single-call mechanism to translate Benerail identifiers into fully populated station records.

## Parameters

| Parameter | Type                 | Description |
|-----------|----------------------|-------------|
| `id`      | `BenerailStationId`  | The unique identifier used in the Benerail system whose corresponding `TrainStation` is sought. |

## Returns
| Type          | Description |
|---------------|-------------|
| `TrainStation` | Returns the matching `TrainStation` retrieved from `trainstation_table` if the ID exists in `benerail_table`; otherwise returns a default-constructed (invalid) `TrainStation`. |

## Exceptions / Errors

`stationForBenerailId` itself does not throw, but underlying behavior mirrors `lookupStation`:

- If the matching entry has an empty `stationIndex`, accessing it will throw `std::bad_optional_access`.
- If `stationIndex.value()` is out of bounds for `trainstation_table`, the behavior is undefined.
- `benerail_table` must remain sorted by `stationId`; otherwise, the binary search performed by `lookupStation` leads to undefined behavior.
- Any exception thrown by comparison operators used during the binary search will propagate.

## Examples

### Example 1: Simple Lookup
```cpp
KnowledgeDb db;
BenerailStationId queryId = /* some valid Benerail ID */;

TrainStation station = db.stationForBenerailId(queryId);
if (station.isValid()) {
    std::cout << "Benerail ID " << queryId << " → "
              << station.getName() << '\n';
} else {
    std::cout << "No station mapped to Benerail ID " << queryId << '\n';
}
```

### Example 2: Handling Missing Entries
```cpp
KnowledgeDb db;
BenerailStationId missingId = /* ID not present in benerail_table */;

TrainStation missingStation = db.stationForBenerailId(missingId);
if (!missingStation.isValid()) {
    std::cerr << "Lookup failed: unknown Benerail station ID " << missingId << '\n';
}
```

### Example 3: Batch Resolution
```cpp
std::vector<BenerailStationId> ids = { /* list of known IDs */ };
for (auto id : ids) {
    TrainStation station = db.stationForBenerailId(id);
    if (station.isValid()) {
        processStation(station);
    } else {
        logMissingId(id);
    }
}
```

## Notes
- `stationForBenerailId` depends on a globally accessible `trainstation_table` whose contents must be populated before any lookups occur and must remain stable during the lookup lifetime.
- The `benerail_table` must be sorted by `BenerailStationId` and contain valid indices (i.e., `std::optional<size_t>` set to an in-range value). Any violation breaks the binary search assumptions in `lookupStation`.
- Returned `TrainStation` objects should be validated via methods like `isValid()` before use.
- This wrapper is a zero-overhead pass-through to `lookupStation`, so its performance characteristics are identical—O(log N) for each lookup where N is the size of `benerail_table`.

# stationForIataCode

```markdown
# `stationForIataCode`

## Overview
`stationForIataCode` is a convenience helper exposed by `KnowledgeDb` that resolves a station’s IATA identifier to the corresponding `TrainStation` record. Internally, it delegates to the shared `lookupStation` utility, using the prebuilt `iata_table` index to perform an efficient binary search. This function hides the lookup mechanics and exposes a straightforward, type-safe way to obtain `TrainStation` objects based on their standard IATA codes.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `iataCode` | `IataCode` | The IATA identifier for the desired station. This type is typically a string-like type (e.g., `std::string`, `std::array<char, 3>`, or a custom wrapper) that uniquely identifies a station within the `iata_table`. |

> **Note:** `IataCode` must be comparable with entries in `iata_table` (i.e., there must be an `operator<` or equivalent comparator that allows `lookupStation` to perform the binary search).

## Returns

| Type | Description |
| --- | --- |
| `TrainStation` | Returns the `TrainStation` corresponding to `iataCode` if it exists in the `iata_table` and references a valid entry in `trainstation_table`. If the lookup fails (e.g., the code is not in the table or the table entry is invalid), it returns a default-constructed (invalid/empty) `TrainStation`. |

## Exceptions / Errors

`stationForIataCode` itself does not throw, but the following error conditions coming from `lookupStation` may occur if the underlying data is inconsistent:

- **Missing `stationIndex`**: If an entry in `iata_table` lacks a `stationIndex` (`std::nullopt`), `lookupStation` may attempt to access `.value()` and throw `std::bad_optional_access`.
- **Out-of-range `stationIndex`**: If the stored index exceeds the bounds of `trainstation_table`, the resulting access is undefined behavior.
- **Unsorted Table**: Binary search requires `iata_table` to be sorted by `stationId`. If it is not, `lookupStation` may yield incorrect results or UB.
- **Comparator Exceptions**: Any exceptions thrown while comparing `iataCode` with table entries propagate through.

## Examples

### Example 1: Successful Lookup

```cpp
#include <iostream>

int main() {
    KnowledgeDb db;
    IataCode code = "JFK";

    TrainStation station = db.stationForIataCode(code);
    if (station.isValid()) {
        std::cout << "Station " << code << ": " << station.getName() << "\n";
    } else {
        std::cout << "No station found for IATA code " << code << "\n";
    }
}
```

**Outcome:** If `iata_table` contains an entry for `"JFK"` with a valid index, this prints the station’s name.

### Example 2: Handling Missing Codes

```cpp
#include <iostream>

void report(const KnowledgeDb& db, IataCode code) {
    TrainStation station = db.stationForIataCode(code);
    if (!station.isValid()) {
        std::cout << "IATA code " << code << " not in database.\n";
    }
}

int main() {
    KnowledgeDb db;
    report(db, "HXD");  // Suppose "HXD" is not present.
    report(db, "SFO");  // Suppose "SFO" exists.
}
```

**Outcome:**

```
IATA code HXD not in database.
Station SFO -> San Francisco Transbay Terminal
```

*(Assuming `"SFO"` maps to a valid `TrainStation`.)*

## Notes

- Relies on the `iata_table` lookup index being kept in sync with the populated `trainstation_table`.
- Internally uses `lookupStation<IataCode, sizeof(iata_table)/sizeof(...)>(iataCode, iata_table)`, so the compile-time size of the table is automatically deduced.
- The returned `TrainStation` should provide a way to distinguish valid entries (e.g., `isValid()`).
- This function is **read-only** and safe for concurrent reads as long as `iata_table` and `trainstation_table` are not modified concurrently without proper synchronization.
```

# stationForAmtrakStationCode

# `KnowledgeDb::stationForAmtrakStationCode`

## Overview
`stationForAmtrakStationCode` is a thin wrapper around the shared `lookupStation` utility. Given an `AmtrakStationCode`, it performs a binary search over a precomputed Amtrak-specific lookup table (`amtrak_table`) and returns the corresponding `TrainStation` instance from the global repository. This method enables fast, deterministic resolution of Amtrak station identifiers to their detailed metadata.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `code` | `AmtrakStationCode` | The Amtrak-specific identifier to resolve. This type should be comparable, consistent with the sort order used in `amtrak_table`, and uniquely identify a station entry in that table. |

## Returns
| Type | Description |
| --- | --- |
| `TrainStation` | On success, returns a copy of the `TrainStation` corresponding to `code` from the shared `trainstation_table`. If `code` is not present or the table entry is invalid, returns a default-constructed (invalid/empty) `TrainStation`. |

## Exceptions / Errors
This function does not explicitly throw, but it inherits the failure modes of `lookupStation`:

- **Missing entry**: If the provided `code` does not exist in `amtrak_table`, the function returns a default-constructed (invalid) `TrainStation`.
- **Empty `stationIndex` / `std::nullopt`**: Accessing `stationIndex.value()` would throw `std::bad_optional_access`.
- **Out-of-range index**: If `stationIndex.value()` is outside the bounds of `trainstation_table`, it causes undefined behavior.
- **Unsorted table**: `amtrak_table` must remain sorted by `stationId`; otherwise, `std::lower_bound` yields undefined behavior.
- **Comparison exceptions**: Any exception thrown during comparisons (e.g., `operator<`) propagates out.

## Examples

### Example 1: Simple lookup with valid code

```cpp
#include <iostream>

// Assume AmtrakStationCode is some enum or strong typedef.
AmtrakStationCode query = AmtrakStationCode::CHI; // Chicago Union Station
TrainStation station = knowledgeDb.stationForAmtrakStationCode(query);

if (station.isValid()) {
    std::cout << "Found " << station.getName()
              << " (Code=" << to_string(query) << ")\n";
} else {
    std::cout << "No station registered for code " << to_string(query) << "\n";
}
```

### Example 2: Handling unknown Amtrak code

```cpp
AmtrakStationCode invalidCode = static_cast<AmtrakStationCode>(9999);
TrainStation station = knowledgeDb.stationForAmtrakStationCode(invalidCode);

if (!station.isValid()) {
    std::cerr << "Station code " << static_cast<int>(invalidCode)
              << " was not found in the Amtrak lookup table.\n";
}
```

### Example 3: Bulk processing with fallback logging

```cpp
std::vector<AmtrakStationCode> requestedCodes = {
    AmtrakStationCode::LAX, AmtrakStationCode::NEV, AmtrakStationCode::NOD
};

for (auto code : requestedCodes) {
    TrainStation station = knowledgeDb.stationForAmtrakStationCode(code);
    if (station.isValid()) {
        logInfo("Resolved station:", station.getName());
    } else {
        logWarning("Missing Amtrak station for code", to_string(code));
    }
}
```

## Notes
- **Binary search**: Internally relies on `lookupStation`, which uses `std::lower_bound`, so `amtrak_table` must be sorted by `stationId` and should remain immutable during lookups to preserve correctness.
- **Global state dependency**: The lookup returns entries from `trainstation_table`, a global/externally managed repository that must be initialized and stable for these lookups to be meaningful.
- **Invalid return detection**: `TrainStation` should expose a method such as `isValid()` so callers can detect failed resolution attempts.
- **Performance**: Binary search gives an **O(log N)** lookup time, making it efficient even for large Amtrak tables.
- **Safety**: Ensure every `TrainStationIdIndex<AmtrakStationCode>` in `amtrak_table` contains a populated `stationIndex` within the bounds of `trainstation_table` to avoid undefined behavior.

By encapsulating the Amtrak-specific lookup table, `stationForAmtrakStationCode` provides a stable, semantically clear entry point for resolving Amtrak identifiers to their rich station metadata.

# stationForViaRailStationCode

# `KnowledgeDb::stationForViaRailStationCode`

```cpp
#include "KnowledgeDb.h"

TrainStation KnowledgeDb::stationForViaRailStationCode(ViaRailStationCode code)
{
    return lookupStation(code, viarail_table);
}
```

---

## Overview

Retrieves a `TrainStation` object corresponding to a given Via Rail station code by forwarding the lookup to the generic `lookupStation` helper. Internally, `lookupStation` performs a binary search on a pre‑sorted array (`viarail_table`) that maps `ViaRailStationCode` values to indices in the global `trainstation_table`. If the code is not found or the mapping is invalid, the function returns a default‑constructed (invalid) `TrainStation`.

---

## Syntax

```cpp
TrainStation KnowledgeDb::stationForViaRailStationCode(ViaRailStationCode code);
```

---

## Parameters

| Name   | Type                      | Description                                       |
|:-------|:--------------------------|:--------------------------------------------------|
| `code` | `ViaRailStationCode`      | The Via Rail station code to look up (e.g., `"TORO"` for Toronto Union Station). |

---

## Returns

- **`TrainStation`**  
  - On success: a copy of the `TrainStation` object corresponding to `code`.  
  - On failure (code not in table or invalid mapping): a default‑constructed (invalid) `TrainStation`.

---

## Exceptions / Errors

This method itself does not explicitly throw, but the underlying `lookupStation` may result in:

| Condition                                                                 | Effect                                                                                  |
|:--------------------------------------------------------------------------|:----------------------------------------------------------------------------------------|
| An entry’s `stationIndex` is `std::nullopt`                               | Throws `std::bad_optional_access` when accessing `stationIndex.value()`.               |
| The `stationIndex` value is out of range for `trainstation_table`         | **Undefined behavior** (out‑of‑bounds access).                                          |
| `viarail_table` is not sorted by `ViaRailStationCode`                     | **Undefined behavior**: `std::lower_bound` requires a sorted range.                     |
| Underlying comparisons (`operator<`) throw                                | Propagates any exception thrown by the comparison operation.                            |

---

## Usage Examples

These examples assume:
- `ViaRailStationCode` is a string‐like alias or type (e.g., `using ViaRailStationCode = std::string;`).
- A global `std::vector<TrainStation> trainstation_table` is already populated.
- `KnowledgeDb db;` has been constructed and its internal `viarail_table` initialized and sorted.
- `TrainStation` provides `isValid()`, `getName()`, and `getCode()` methods.

### Example 1: Successful Lookup

```cpp
#include <iostream>
#include "KnowledgeDb.h"

int main()
{
    KnowledgeDb db;
    ViaRailStationCode queryCode = "TORO";  // Toronto Union Station

    TrainStation station = db.stationForViaRailStationCode(queryCode);

    if (station.isValid()) {
        std::cout << "Found station: "
                  << station.getName()
                  << " (Code=" << station.getCode() << ")\n";
    } else {
        std::cout << "Station code '" << queryCode << "' not found.\n";
    }
    return 0;
}
```

**Output (assuming a valid entry):**
```
Found station: Toronto Union Station (Code=TORO)
```

---

### Example 2: Failed Lookup

```cpp
#include <iostream>
#include "KnowledgeDb.h"

int main()
{
    KnowledgeDb db;
    ViaRailStationCode badCode = "XXXX";  // Non-existent code

    TrainStation station = db.stationForViaRailStationCode(badCode);

    if (!station.isValid()) {
        std::cerr << "Error: Via Rail station code '"
                  << badCode
                  << "' not found or invalid.\n";
    }
    return 0;
}
```

**Output:**
```
Error: Via Rail station code 'XXXX' not found or invalid.
```

---

## Notes

- **Binary Search Performance**:  
  Uses `lookupStation`, which performs O(log N) lookups via `std::lower_bound` on `viarail_table` of size N.
- **Table Integrity**:  
  Ensure `viarail_table` is sorted by `ViaRailStationCode` and that each entry’s `stationIndex` is `std::optional<size_t>` set to a valid index in `trainstation_table`.
- **Global State**:  
  Relies on an externally defined `std::vector<TrainStation> trainstation_table` that must be fully populated and remain stable (no concurrent modifications) throughout lookups.
- **Invalid Results**:  
  Always check `TrainStation::isValid()` (or equivalent) to detect lookup failures.
- **Thread Safety**:  
  Concurrent reads of `viarail_table` and `trainstation_table` are safe. Do not modify them without proper synchronization while lookups are in flight.

---

*For more details on the underlying mechanism, see the [lookupStation](/path/to/lookupStation#lookupStation) documentation.*

# stationForUkRailwayStationCode

# `stationForUkRailwayStationCode`

## Overview
`stationForUkRailwayStationCode` retrieves the `TrainStation` record corresponding to a given UK railway station code by delegating to the shared binary-search helper `lookupStation`. The lookup is performed against the UK-specific index table `uk_table`, which maps UK railway station codes (`UKRailwayStationCode`) to indices within the global `trainstation_table` repository. If the code does not exist or the mapping is invalid, the function returns a default-constructed (invalid) `TrainStation`.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `code` | `UKRailwayStationCode` | The UK railway station code to resolve. This identifier is looked up in the sorted `uk_table` index. |

## Returns
| Type | Description |
|------|-------------|
| `TrainStation` | On success, a copy of the `TrainStation` corresponding to the provided UK station code. On failure (code not found or invalid mapping), returns a default-constructed/invalid `TrainStation`. |

## Exceptions / Errors
`stationForUkRailwayStationCode` itself does not throw, but the underlying `lookupStation` call can propagate failures originating from the index table:

- If the matched `TrainStationIdIndex<UKRailwayStationCode>::stationIndex` is `std::nullopt`, accessing its value throws `std::bad_optional_access`.
- If the resolved `stationIndex.value()` is out of range for `trainstation_table`, the code exhibits undefined behavior (out-of-bounds access).
- If `uk_table` is not sorted by `UKRailwayStationCode`, the binary search (`std::lower_bound`) invoked by `lookupStation` exhibits undefined behavior.
- Any exceptions thrown by `operator<` or other comparison utilities during the binary search propagate through this function.

## Examples

### Example 1: Simple UK Station Lookup

```cpp
#include <iostream>

// Assume `uk_table` is a constexpr array of UKRailwayStationCode -> index mappings.
// Also assume `trainstation_table` contains the station metadata.
UKRailwayStationCode code = UKRailwayStationCode::GB_LON_PADDINGTON; // hypothetically defined

TrainStation station = KnowledgeDb::stationForUkRailwayStationCode(code);
if (station.isValid()) {
    std::cout << "Station for code " << toString(code) << ": "
              << station.getName() << '\n';
} else {
    std::cout << "Station code " << toString(code) << " was not found.\n";
}
```

### Example 2: Handling a Missing Station Code

```cpp
#include <iostream>

UKRailwayStationCode missingCode = UKRailwayStationCode::Invalid;

TrainStation missingStation = KnowledgeDb::stationForUkRailwayStationCode(missingCode);
if (!missingStation.isValid()) {
    std::cout << "No station exists for code " << toString(missingCode) << ".\n";
}
```

## Notes

- The `uk_table` index must remain sorted by `UKRailwayStationCode` and must not be modified at runtime without revalidation, since `lookupStation` relies on binary search.
- Ensure the global `trainstation_table` is populated with all referenced stations before any lookup occurs; stale or uninitialized data can manifest as invalid results or undefined behavior.
- The function returns a default `TrainStation` when a code is not found—callers should check `TrainStation::isValid()` (or equivalent) before using the returned value.
- Because the function is just a simple wrapper around `lookupStation`, any improvements or changes to the lookup mechanism (e.g., caching, logging) should likely be implemented in a centralized place such as `lookupStation`.

# stationForHungarianStationCode

```markdown
# `stationForHungarianStationCode`

Retrieves the `TrainStation` corresponding to a given Hungarian station identifier by using a prebuilt lookup table optimized for binary search.

## Overview

`stationForHungarianStationCode` is a thin wrapper around the generic `lookupStation` helper. It accepts a `HungarianStationCode`, performs a binary search against the `hu_table` (a sorted array of Hungarian station IDs mapped to their indices), and returns the associated `TrainStation` object from the shared `trainstation_table`. If the code does not exist, or the lookup entry is invalid, an empty/invalid `TrainStation` is returned. This function provides a convenient, type-safe entry point for requesting stations by their Hungarian-specific IDs.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `code` | `HungarianStationCode` | The Hungarian-specific station identifier to resolve. This ID is matched against the precompiled `hu_table`. |

## Returns

| Type | Description |
| ---- | ----------- |
| `TrainStation` | Returns the `TrainStation` corresponding to the provided Hungarian station code. If no matching entry is found (or if the table entry is malformed), returns a default-constructed/invalid `TrainStation`. |

## Exceptions / Errors

`stationForHungarianStationCode` delegates to `lookupStation`, so the error handling characteristics are inherited:

- If the matching `TrainStationIdIndex` exists but its `stationIndex` is `std::nullopt`, accessing `.value()` throws `std::bad_optional_access`.
- If `stationIndex.value()` is out of bounds for `trainstation_table`, undefined behavior occurs (possible crash or memory corruption).
- The function assumes `hu_table` is sorted by `stationId`. If it is not sorted, the binary search (`std::lower_bound`) exhibits undefined behavior.
- Any exceptions thrown by comparisons (e.g., `operator<` for `HungarianStationCode`) propagate outward.

## Examples

### Example 1: Successful lookup

```cpp
int main() {
    HungarianStationCode queryCode = HungarianStationCode::fromRaw(0x1A3F);
    TrainStation station = KnowledgeDb::stationForHungarianStationCode(queryCode);

    if (station.isValid()) {
        std::cout << "Station name: " << station.getName() << "\n";
    } else {
        std::cout << "Hungarian station code not found.\n";
    }

    return 0;
}
```

### Example 2: Failure case (missing code)

```cpp
int main() {
    HungarianStationCode unknownCode = HungarianStationCode::fromRaw(0xFFFF);
    TrainStation station = KnowledgeDb::stationForHungarianStationCode(unknownCode);

    if (!station.isValid()) {
        std::cerr << "No station entry for code 0xFFFF.\n";
    }

    return 0;
}
```

## Notes

- `hu_table` must be a sorted array of `TrainStationIdIndex<HungarianStationCode>` entries, otherwise `lookupStation`’s binary search will fail.
- The function assumes each valid lookup entry contains a `stationIndex` pointing to a populated `trainstation_table`. Missing or invalid indices lead to exceptions/undefined behavior.
- Since `lookupStation` returns a copy of the matched `TrainStation`, callers can freely use it without worrying about the lifetime of the global table.
- This helper centralizes Hungarian-specific lookups, ensuring callers do not need to interact with the table or binary search logic directly.
```