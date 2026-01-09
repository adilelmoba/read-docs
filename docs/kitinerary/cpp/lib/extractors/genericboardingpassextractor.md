# GenericBoardingPassExtractor

```markdown
# GenericBoardingPassExtractor

## Overview

The `GenericBoardingPassExtractor` class is an extractor configured specifically for IATA BCBP (Bar Coded Boarding Pass) data. Its default constructor sets up an internal `ExtractorFilter` to:

- **MIME Type**: `internal/iata-bcbp`  
- **Filter Scope**: `ExtractorFilter::Descendants`

This configuration ensures that only descendant‐level elements matching the BCBP format are passed down for actual decoding or further processing.

---

## Constructor

### `GenericBoardingPassExtractor()`

Initializes a new `GenericBoardingPassExtractor` instance with:

1. **MIME type** set to `internal/iata-bcbp`  
2. **Scope** set to `ExtractorFilter::Descendants`

---

## Parameters

This constructor does not take any parameters.

---

## Returns

This constructor does not return a value; it simply constructs and configures a `GenericBoardingPassExtractor` object.

---

## Exceptions / Errors

This constructor is guaranteed not to throw under normal operation.

---

## Examples

### Example 1: Inspecting Filter Configuration

```cpp
#include "GenericBoardingPassExtractor.h"
#include <QDebug>

int main()
{
    GenericBoardingPassExtractor extractor;
    const ExtractorFilter &filter = extractor.filter();

    qDebug() << "MIME Type:" << filter.mimeType();            // Expected: "internal/iata-bcbp"
    qDebug() << "Filter Scope:" << static_cast<int>(filter.scope());
    // Expected: integer value corresponding to ExtractorFilter::Descendants

    return 0;
}
```

---

### Example 2: Adding to an Extraction Pipeline

```cpp
#include "GenericBoardingPassExtractor.h"
#include "ExtractionPipeline.h"
#include <memory>

int main()
{
    // Create the pipeline
    ExtractionPipeline pipeline;

    // Add our boarding pass extractor
    pipeline.addExtractor(std::make_shared<GenericBoardingPassExtractor>());

    // Process a data buffer (e.g., image or raw bytes containing a BCBP barcode)
    QByteArray inputData = ...;
    pipeline.processData(inputData);

    // Continue with further handling...
    return 0;
}
```

---

## Notes

- **Internal MIME Type**  
  The string `internal/iata-bcbp` is an internal identifier within the extraction framework; it is not a public Internet standard MIME type.

- **Scope Selection**  
  By choosing `ExtractorFilter::Descendants`, the extractor only considers child‐level elements (or deeper) in a hierarchical document or data stream. Higher‐level or sibling nodes are ignored.

- **Separation of Concerns**  
  `GenericBoardingPassExtractor` does *not* perform the actual decoding of the boarding pass barcode. It merely configures which data fragments should be fed into the decoding/interpretation modules later in the pipeline.

- **Thread Safety**  
  Constructing and configuring the extractor is thread-safe. However, the downstream extraction and decoding steps may involve concurrent operations—synchronization should be handled by the pipeline or calling code.
```


# name

# GenericBoardingPassExtractor::name

```cpp
QString GenericBoardingPassExtractor::name() const
```

---

## Overview

The `name()` function provides a human‑readable identifier for the `GenericBoardingPassExtractor`. This identifier is used throughout the application (for example, in logging, user interface labels, or plugin registries) to distinguish this extractor from other boarding‑pass extractors.

---

## Parameters

This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `QString`   | A constant string literal indicating the extractor type: `<Generic PDF Boarding Pass>`. |

---

## Exceptions / Errors

This method is trivial and guaranteed not to throw any exceptions. It simply returns a compile‑time constant `QString`.

---

## Examples

Below are two practical examples demonstrating how you might call `name()` in different contexts.

### Example 1: Logging the Extractor Name

```cpp
#include <QDebug>
#include "genericboardingpassextractor.h"

void logExtractorInfo(const GenericBoardingPassExtractor &extractor)
{
    // Print the extractor name to the debug output
    qDebug() << "Using extractor:" << extractor.name();
}

// Usage
GenericBoardingPassExtractor extractor;
logExtractorInfo(extractor);
// Output: Using extractor: "<Generic PDF Boarding Pass>"
```

### Example 2: Displaying in a UI Label

```cpp
#include <QLabel>
#include "genericboardingpassextractor.h"

void setupExtractorLabel(QLabel *label, const GenericBoardingPassExtractor &extractor)
{
    // Use the extractor's name as the label text
    label->setText(extractor.name());
}

// Usage (e.g., inside a QWidget subclass)
QLabel *nameLabel = new QLabel(this);
GenericBoardingPassExtractor extractor;
setupExtractorLabel(nameLabel, extractor);
// The label now reads "<Generic PDF Boarding Pass>"
```

---

## Notes

- **Compile-time Optimization**  
  The implementation uses `QStringLiteral` to store the string in the read-only data segment, ensuring efficient, zero‑overhead construction of the `QString`.
  
- **Const-Correctness**  
  The method is marked `const`, indicating that calling it does not modify the state of the `GenericBoardingPassExtractor` object.
  
- **Plugin/Factory Integration**  
  In a plugin-based architecture, `name()` is commonly used by factory managers or registries to list supported extractors. It must remain unique and stable to avoid collisions.
  
- **Immutability**  
  Since the returned value is a literal, consumers should not attempt to modify the returned string in place (e.g., using non-const operations).
  
---

*Document version: 1.0 • Generated on \<date\>*

# canHandle

```markdown
# `canHandle`

Determines whether the given document node represents a PDF boarding‑pass document that this extractor is capable of processing.  

---

## Overview

The `canHandle` method is part of the `GenericBoardingPassExtractor` class. It performs two checks on the incoming `ExtractorDocumentNode`:

1. **Content Type Check**  
   Verifies that the node holds a `PdfDocument*` payload (i.e., it is a PDF document).
2. **Filter Matching**  
   Applies an internal filter (`m_filter`) to ensure the node satisfies any additional boarding‑pass specific criteria (for example, presence of barcodes, certain keywords, layout hints, etc.).

If both checks succeed, the method returns `true`, indicating that this extractor can process the node. Otherwise, it returns `false`.

---

## Declaration

```cpp
bool GenericBoardingPassExtractor::canHandle(const ExtractorDocumentNode &node) const;
```

---

## Parameters

| Name | Type                                 | Description                                                  |
|------|--------------------------------------|--------------------------------------------------------------|
| node | `const ExtractorDocumentNode &`      | The document-node wrapper that may contain different payloads (PDF, image, text, etc.). This method specifically checks for a `PdfDocument*` inside. |

---

## Return Value

| Type | Description                                                                                               |
|------|-----------------------------------------------------------------------------------------------------------|
| `bool` | `true` if the node’s content is a `PdfDocument*` **and** the extractor’s filter matches the node; otherwise `false`. |

---

## Exceptions / Errors

This method does not throw exceptions under normal operation. All checks are performed via pointer validity and boolean predicates:

- It safely returns `false` if `node.content<PdfDocument*>()` is `nullptr`.
- It safely returns `false` if `m_filter.matches(node)` returns `false`.

_No exceptions are propagated._

---

## Examples

### Example 1: Filtering a Single Node

```cpp
// Assume `node` is an ExtractorDocumentNode wrapping a PDF boarding pass document,
// and `extractor` is an instance of GenericBoardingPassExtractor.
ExtractorDocumentNode node = loadDocumentNode("boarding_pass.pdf");
GenericBoardingPassExtractor extractor;

if (extractor.canHandle(node)) {
    std::cout << "This node is a valid boarding pass. Proceeding with extraction.\n";
    // extractor.extract(node);
} else {
    std::cout << "Node cannot be handled by the boarding-pass extractor.\n";
}
```

### Example 2: Iterating Over a Batch of Document Nodes

```cpp
std::vector<ExtractorDocumentNode> batch = loadBatchOfDocumentNodes();
GenericBoardingPassExtractor extractor;

for (const auto &node : batch) {
    if (!extractor.canHandle(node)) {
        continue;  // Skip nodes that are not PDF boarding passes or fail the filter.
    }

    // At this point, we know the node is a matching PDF boarding pass.
    BoardingPassData data = extractor.extract(node);
    saveBoardingPassData(data);
}
```

---

## Notes

- **Pointer Check**  
  The call to `node.content<PdfDocument*>()` returns a raw pointer. A non-null pointer indicates that the node indeed encapsulates a PDF document.  
- **Filter Logic**  
  The member variable `m_filter` typically encapsulates domain‑specific rules (e.g., searching for flight number patterns, barcodes, or document layout hints). These rules can be customized via filter configuration to tighten or loosen what qualifies as a boarding pass.  
- **Const Correctness**  
  The method is marked `const`, guaranteeing that no member variables of `GenericBoardingPassExtractor` are modified during the check.  
- **Performance**  
  - The content check is an O(1) pointer comparison.
  - Filter matching complexity depends on the implementation of `m_filter.matches(node)`.  
- **Extensibility**  
  If new document types or additional checks are required (e.g., image-based boarding passes), you can extend this method or subclass `GenericBoardingPassExtractor` to override `canHandle` with additional logic.

---

*Document generated for `GenericBoardingPassExtractor::canHandle` on a boarding‑pass processing component.*
```

# mergeOrAppend

# `mergeOrAppend`

## Overview

`mergeOrAppend` is a utility function that maintains a case‑insensitive unique list of strings by either **merging** a new string into an existing entry or **appending** it if no match is found. Internally, it searches `l` for a case‑insensitive match to `s`. If a match is found, it replaces the existing entry with a “better” cased version (using `StringUtil::betterString`). If no match is found, it appends the new string to the list.

---

## Function Signature

```cpp
static void mergeOrAppend(QStringList &l, QStringView s);
```

---

## Parameters

| Name | Type               | Description                                                                 |
|:----:|:------------------:|:----------------------------------------------------------------------------|
| `l`  | `QStringList &`    | Reference to the list of strings to update. After calling, `l` is either updated in place (merged) or has `s` appended. |
| `s`  | `QStringView`      | The candidate string to merge into an existing list entry (case‑insensitive) or to append if no match exists.         |

---

## Returns

```cpp
void
```

This function does **not** return a value. It modifies the provided `QStringList` in place.

---

## Exceptions / Error Handling

- This function itself does **not** explicitly throw exceptions.
- Underlying Qt container operations (e.g., `push_back`) or `QString` operations may throw if you run out of memory.
- `StringUtil::betterString(...)` may throw based on its own implementation (check its documentation for details).

---

## Examples

### Example 1: Appending a New Entry

```cpp
#include <QStringList>
#include <QStringView>
#include <QDebug>

// Assume mergeOrAppend is available in this scope.

int main()
{
    QStringList fruits = { "Apple", "Banana", "Cherry" };
    mergeOrAppend(fruits, QStringView("Date"));
    // "Date" did not exist, so it is appended.

    qDebug() << fruits;
    // Output: ("Apple", "Banana", "Cherry", "Date")
}
```

### Example 2: Merging (Case-Insensitive Match)

```cpp
#include <QStringList>
#include <QStringView>
#include <QDebug>

// Suppose StringUtil::betterString chooses the one with mixed case or longer length.
int main()
{
    QStringList names = { "alice", "Bob", "charlie" };
    
    // Attempt to add "ALICE" – matches "alice" case-insensitively.
    // StringUtil::betterString("alice", "ALICE") might prefer "ALICE".
    mergeOrAppend(names, QStringView("ALICE"));
    
    qDebug() << names;
    // Possible output (depending on betterString logic):
    // ("ALICE", "Bob", "charlie")
    
    // Attempt to add a brand new name "Dave"
    mergeOrAppend(names, QStringView("Dave"));
    
    qDebug() << names;
    // Output: ("ALICE", "Bob", "charlie", "Dave")
}
```

---

## Notes

- **Case‑Insensitive Comparison**: Uses `Qt::CaseInsensitive` to detect duplicates regardless of letter case.
- **In-Place Update**: The list `l` is modified directly—no new list is allocated or returned.
- **Performance**: Linear search through the list (`O(n)`) on each call. For large lists or frequent calls, consider using a case‑insensitive `QSet<QString>` or `QHash<QString, int>` for faster lookups.
- **Better String Selection**: Delegates to `StringUtil::betterString(const QString &existing, QStringView incoming)` to choose the preferred casing or format when merging.
- **Static Function**: Marked `static` to limit its linkage to the translation unit or class in which it is defined.

---

_This documentation was generated to provide clarity on usage, behavior, and potential considerations when integrating `mergeOrAppend` into your codebase._

# airportDistance

# `airportDistance`

Calculates the geodesic distance between two airports, identified by their IATA codes, using the coordinates stored in your `KnowledgeDb`. If either airport code is invalid (i.e. no valid coordinate is found), the function returns a sentinel value indicating failure.

---

## Prototype

```cpp
[[nodiscard]] static int airportDistance(
    KnowledgeDb::IataCode from,
    KnowledgeDb::IataCode to
);
```

---

## Overview

`airportDistance` looks up the geographic coordinates (latitude/longitude) of two airports via `KnowledgeDb::coordinateForAirport` and then computes the straight‑line (“great‑circle”) distance between them using `LocationUtil::distance`.  

- If **both** airport codes yield valid coordinates, the function returns the computed distance (as an integer, in the same unit that `LocationUtil::distance` uses, typically **kilometers**).  
- If **either** airport code is invalid (no coordinate data), the function returns `std::numeric_limits<int>::max()` to signal an error/unbounded distance.

---

## Parameters

| Name   | Type                           | Description                                            |
| ------ | ------------------------------ | ------------------------------------------------------ |
| `from` | `KnowledgeDb::IataCode`        | IATA code of the origin airport (e.g. `"JFK"`, `"LAX"`). |
| `to`   | `KnowledgeDb::IataCode`        | IATA code of the destination airport.                  |

---

## Returns

`int`  
- **Valid distance** (non‐negative): the great‑circle distance between the two airports, in the unit defined by `LocationUtil::distance` (commonly kilometers).  
- **Error sentinel**: `std::numeric_limits<int>::max()` if **either** `from` or `to` does not map to a valid airport coordinate.

---

## Exceptions / Error Handling

- **No exceptions** are thrown directly by `airportDistance`.  
- If `KnowledgeDb::coordinateForAirport` or `LocationUtil::distance` internally throw, those exceptions propagate to the caller.
- Always check for the sentinel value `std::numeric_limits<int>::max()` before using the result.

---

## Examples

### Example 1: Distance between two valid airports

```cpp
#include <iostream>
#include <limits>
#include "KnowledgeDb.h"
#include "LocationUtil.h"

// Compute distance from Los Angeles (LAX) to New York (JFK)
int main() {
    KnowledgeDb::IataCode origin("LAX");
    KnowledgeDb::IataCode destination("JFK");
    
    int distKm = airportDistance(origin, destination);
    if (distKm == std::numeric_limits<int>::max()) {
        std::cerr << "Error: could not retrieve coordinates for one or both airports.\n";
        return 1;
    }

    std::cout << "Distance LAX → JFK: " << distKm << " km\n";
    return 0;
}
```

### Example 2: Handling an invalid airport code

```cpp
#include <iostream>
#include <limits>
#include "KnowledgeDb.h"
#include "LocationUtil.h"

int main() {
    // “ZZZ” is not a valid IATA code in our database
    int dist = airportDistance(KnowledgeDb::IataCode("ZZZ"),
                               KnowledgeDb::IataCode("JFK"));
    
    if (dist == std::numeric_limits<int>::max()) {
        std::cout << "One or both airport codes are invalid.\n";
    } else {
        std::cout << "Distance: " << dist << " km\n";
    }
    return 0;
}
```

---

## Notes

1. **`[[nodiscard]]`**  
   The attribute ensures callers do not ignore the return value (especially important since failure is encoded as a sentinel).
2. **Sentinel value**  
   We use `std::numeric_limits<int>::max()` to flag invalid inputs. Callers **must** compare against this value before interpreting the result as a real distance.
3. **Units**  
   The actual distance unit (kilometers, miles, meters, etc.) is determined by `LocationUtil::distance`. In most configurations it returns kilometers.
4. **Precision & Overflow**  
   - Internally rounding/truncation to `int` may lose fractional precision.  
   - For extremely long distances near Earth’s antipodes, consider overflow or precision loss; you may need a `double`‐based API instead.
5. **Future enhancements**  
   - Return an `std::optional<int>` or a custom `Result` type instead of using a magic sentinel.  
   - Expose a `double`-precision variant to avoid integer truncation.  
   - Cache airport coordinates for repeated lookups to reduce database calls.  

---  
*End of `airportDistance` documentation.*

# isPlausibleBoardingTime

```markdown
# `isPlausibleBoardingTime`

## Overview
`isPlausibleBoardingTime` determines whether a proposed boarding time is reasonable relative to a scheduled departure. The function considers the difference between the boarding time and the departure time and verifies that the difference falls within allowable bounds defined by `BOARDING_TO_DEPARTURE_MIN` and `BOARDING_TO_DEPARTURE_MAX`. This check helps ensure passengers are not boarding too early or too late.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `boarding` | `const QDateTime &` | The time at which boarding is planned to commence. |
| `departure` | `const QDateTime &` | The scheduled departure time of the flight/train/vehicle. |

## Returns
| Type | Description |
| ---- | ----------- |
| `bool` | Returns `true` if the interval from `boarding` to `departure` lies within the acceptable range defined by `BOARDING_TO_DEPARTURE_MIN` (minimum lead time) and `BOARDING_TO_DEPARTURE_MAX` (maximum lead time); otherwise, returns `false`. |

## Exceptions/Errors
This function does not throw exceptions or report errors directly. It relies on valid `QDateTime` instances; undefined behavior may occur if invalid dates/times are supplied.

## Examples

### Example 1: Valid boarding window
```cpp
QDateTime boarding = QDateTime(QDate(2024, 11, 15), QTime(14, 30));
QDateTime departure = QDateTime(QDate(2024, 11, 15), QTime(15, 00));

if (isPlausibleBoardingTime(boarding, departure)) {
    qDebug() << "Boarding time is valid.";
} else {
    qDebug() << "Boarding time is outside the acceptable window.";
}
```
*Assumes `BOARDING_TO_DEPARTURE_MIN <= 30 minutes <= BOARDING_TO_DEPARTURE_MAX`.*

### Example 2: Boarding too late
```cpp
QDateTime boarding = QDateTime(QDate(2024, 11, 15), QTime(15, 10));
QDateTime departure = QDateTime(QDate(2024, 11, 15), QTime(15, 00));

if (!isPlausibleBoardingTime(boarding, departure)) {
    qWarning() << "Proposed boarding time is too close to departure.";
}
```
*Here, the computed interval is negative, so it falls outside the permissible range.*

## Notes
- The function converts the difference between `boarding` and `departure` into `std::chrono::seconds` via `QDateTime::secsTo`.
- The constants `BOARDING_TO_DEPARTURE_MIN` and `BOARDING_TO_DEPARTURE_MAX` define the allowed window (e.g., a minimum of 30 minutes before departure and a maximum of 90 minutes). Their exact values are defined elsewhere.
- The function returns `false` if the boarding time is after the departure time or if the lead time is too short/long.
- The `[[nodiscard]]` attribute encourages callers to use the return value to avoid ignoring potentially invalid boarding scenarios.
```

# isPlausibleFlightTime

# `isPlausibleFlightTime`

```cpp
[[nodiscard]] static bool isPlausibleFlightTime(
    const QDateTime& fromTime,
    const QDateTime& toTime,
    KnowledgeDb::IataCode from,
    KnowledgeDb::IataCode to
);
```

---

## Overview

The `isPlausibleFlightTime` function determines whether a scheduled flight—departing at `fromTime` from airport `from` and arriving at `toTime` at airport `to`—is realistic based on both a minimum flight‐time threshold and the great‐circle distance between the two airports. It first computes the flight duration (taking into account time zones and any necessary ground time policies), ensures it exceeds a configurable minimum, then checks that the distance covered is feasible within that duration (i.e., within typical aircraft cruising speeds plus allowances for climb/descent).

---

## Parameters

| Name       | Type                         | Description                                                                                       |
|------------|------------------------------|---------------------------------------------------------------------------------------------------|
| `fromTime` | `const QDateTime&`           | Departure date/time (including time zone) at the origin airport.                                  |
| `toTime`   | `const QDateTime&`           | Arrival date/time (including time zone) at the destination airport.                               |
| `from`     | `KnowledgeDb::IataCode`      | IATA code of the origin airport (e.g. `"JFK"`, `"LAX"`).                                          |
| `to`       | `KnowledgeDb::IataCode`      | IATA code of the destination airport.                                                             |

---

## Returns

`bool`  
- `true` if the itinerary from `fromTime` to `toTime`  
  1. Exceeds the minimum allowed flight time (e.g. taxi, take‑off/landing safety buffer), and  
  2. Has a distance‐to‐duration ratio that falls within plausible aircraft performance envelopes.  
- `false` otherwise (either too short or too long a distance for the given time span).

---

## Exceptions / Error Handling

- **No direct exceptions** are thrown by `isPlausibleFlightTime` itself.
- Underlying calls may throw or signal errors:
  - `flightDuration(...)` may throw if date/time arithmetic or database lookups fail.
  - `airportDistance(...)` returns `std::numeric_limits<int>::max()` if either IATA code is invalid; this value typically causes the plausibility check to fail.
  - `FlightUtil::isPlausibleDistanceForDuration(...)` may throw if provided with invalid arguments.
- **Note:** Callers should ensure that `fromTime` and `toTime` are valid `QDateTime` objects, and that `from`/`to` map to known airports, before invoking this function.

---

## Examples

### Example 1: A plausible transatlantic flight (LHR → JFK)

```cpp
#include <QDateTime>
#include "FlightUtil.h"
#include "KnowledgeDb.h"

// 2023-10-05 10:00 BST (London Heathrow) → 2023-10-05 13:00 EDT (New York JFK)
int main() {
    QDateTime depart = QDateTime::fromString("2023-10-05T10:00:00+01:00", Qt::ISODate);
    QDateTime arrive = QDateTime::fromString("2023-10-05T13:00:00-04:00", Qt::ISODate);

    bool ok = isPlausibleFlightTime(
        depart,
        arrive,
        KnowledgeDb::IataCode("LHR"),
        KnowledgeDb::IataCode("JFK")
    );

    if (ok) {
        qDebug() << "Flight time is plausible.";
    } else {
        qDebug() << "Flight time is NOT plausible!";
    }
    return ok ? 0 : 1;
}
```

### Example 2: An implausibly short flight (LAX → JFK in 30 minutes)

```cpp
#include <QDateTime>
#include "FlightUtil.h"
#include "KnowledgeDb.h"

int main() {
    // Depart 08:00 PDT, arrive 08:30 PDT—impossible for ~4,100 km distance
    QDateTime depart = QDateTime::fromString("2023-12-01T08:00:00-08:00", Qt::ISODate);
    QDateTime arrive = QDateTime::fromString("2023-12-01T08:30:00-08:00", Qt::ISODate);

    bool plausible = isPlausibleFlightTime(
        depart,
        arrive,
        KnowledgeDb::IataCode("LAX"),
        KnowledgeDb::IataCode("JFK")
    );

    if (!plausible) {
        qWarning() << "Too fast for a transcontinental flight.";
    }
    return plausible ? 0 : 1;
}
```

---

## Notes

- **`[[nodiscard]]`**  
  The attribute prevents silent ignoring of the boolean result. Because plausibility checks are safety‐critical, always inspect the return value.

- **Minimum Flight Time**  
  A global constant (`MINIMUM_FLIGHT_TIME`, e.g. ~15 minutes) guards against nonsensical short trips (e.g. same‐airport, immediate turnaround).

- **Time Zone Awareness**  
  `flightDuration` handles local times and day‐light‐saving transitions correctly when computing elapsed flight time.

- **Distance Sentinel**  
  `airportDistance` returns `std::numeric_limits<int>::max()` if either airport code is unknown; that value triggers a “not plausible” outcome.

- **Performance**  
  - Consider caching airport coordinates or precomputing distances for high‐volume queries.  
  - If sub‐kilometer precision or very long-haul flights are required, a double‐precision variant may be preferable.

- **Future Enhancements**  
  - Replace boolean + magic constants with a rich `Result`/`std::optional` type to differentiate “too short” vs. “too slow” vs. “invalid airport code.”  
  - Expose speed profiles (cruise, climb/descent) for more nuanced plausibility checks.

---

## See Also

- **`flightDuration(const QDateTime&, const QDateTime&, IataCode, IataCode)`** – compute elapsed flight time (including time‐zone normalization).  
- **`airportDistance(IataCode, IataCode)`** – great‐circle distance lookup between airports.  
- **`FlightUtil::isPlausibleDistanceForDuration(int distanceKm, QTime duration)`** – checks if the distance fits a realistic flight‐speed envelope.

# isPlausibleCheckinClose

```markdown
## `isPlausibleCheckinClose`

### Overview
Determines whether a proposed check-in closing time is plausibly timed relative to a boarding time. The function compares the interval between the two `QDateTime` instances against predefined minimum and maximum duration constraints to ensure the check-in closing event occurs within an acceptable window before boarding.

### Parameters

| Name          | Type               | Description |
|---------------|--------------------|-------------|
| `checkinClose` | `const QDateTime &` | The date and time when check-in is scheduled to close. |
| `boarding`     | `const QDateTime &` | The scheduled boarding date and time. |

### Returns
- `bool`: Returns `true` if the time span from `checkinClose` to `boarding` falls within the allowed range defined by `CHECKIN_TO_BOARDING_MIN` and `CHECKIN_TO_BOARDING_MAX`; otherwise returns `false`.

### Exceptions/Errors
- This function does not throw exceptions. However, it assumes that both `checkinClose` and `boarding` are valid `QDateTime` instances. If either timestamp is invalid, the result is unspecified but will typically evaluate the secs difference as zero or some meaningless value.

### Examples

```cpp
QDateTime checkinClose = QDateTime::currentDateTime();
QDateTime boarding = checkinClose.addSecs(3600); // 1 hour later
if (isPlausibleCheckinClose(checkinClose, boarding)) {
    // Proceed with closing check-in for this flight
}
```

```cpp
QDateTime checkinClose = QDateTime::fromString("2024-05-01T07:00:00", Qt::ISODate);
QDateTime boarding = QDateTime::fromString("2024-05-01T06:30:00", Qt::ISODate); // earlier than check-in closure
bool plausible = isPlausibleCheckinClose(checkinClose, boarding); // will return false
```

### Notes
- Internally, the function computes the difference in seconds between `checkinClose` and `boarding` using `QDateTime::secsTo` and wraps the result in `std::chrono::seconds`.
- The constants `CHECKIN_TO_BOARDING_MIN` and `CHECKIN_TO_BOARDING_MAX` must be defined elsewhere and represent the minimum and maximum allowed separation between check-in closing and boarding.
- The comparison is inclusive; if the difference equals either boundary value, the result is still considered plausible.
- Time zones and daylight saving transitions are implicitly handled by `QDateTime` as long as both inputs use consistent time zone contexts.
```

# isPlausibleGateClose

```markdown
# `isPlausibleGateClose`

## Overview
Determines whether the time intervals between boarding start, gate close, and departure fall within the predefined acceptable windows. This function helps validate that the gate close time is plausible in the context of scheduled boarding and departure times, ensuring consistency in the timeline of the boarding process.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `boarding` | `const QDateTime &` | Timestamp representing when boarding begins. |
| `gateClose` | `const QDateTime &` | Timestamp representing when the gate is scheduled to close. |
| `departure` | `const QDateTime &` | Timestamp representing when the flight departs. |

## Returns
`[[nodiscard]] static bool`  
- `true` if both of the following conditions are satisfied:
  - The interval from boarding start to gate close lies within the range `[BOARDING_TO_GATE_CLOSE_MIN, BOARDING_TO_GATE_CLOSE_MAX]`.
  - The interval from gate close to departure lies within the range `[GATE_CLOSE_TO_DEPARTURE_MIN, GATE_CLOSE_TO_DEPARTURE_MAX]`.
- `false` otherwise.

## Exceptions/Errors
- The function does not throw exceptions.
- All comparisons are based on `QDateTime::secsTo`, which returns negative values when the second timestamp is earlier than the first. Such scenarios will naturally result in `false` since the negative durations will not satisfy the minimum thresholds.

## Examples

### Example 1: Valid gate close window
```cpp
const QDateTime boarding = QDateTime::fromString("2023-11-05T10:00:00", Qt::ISODate);
const QDateTime gateClose = QDateTime::fromString("2023-11-05T10:25:00", Qt::ISODate);
const QDateTime departure = QDateTime::fromString("2023-11-05T10:45:00", Qt::ISODate);

bool plausible = isPlausibleGateClose(boarding, gateClose, departure);
// Returns true if 25 minutes is within BOARDING_TO_GATE_CLOSE_MIN/MAX and
// the 20 minute gateClose-to-departure interval is within valid bounds.
```

### Example 2: Gate close too late
```cpp
const QDateTime boarding = QDateTime::fromString("2023-11-05T11:00:00", Qt::ISODate);
const QDateTime gateClose = QDateTime::fromString("2023-11-05T12:30:00", Qt::ISODate);
const QDateTime departure = QDateTime::fromString("2023-11-05T12:45:00", Qt::ISODate);

bool plausible = isPlausibleGateClose(boarding, gateClose, departure);
// Returns false because the boarding-to-gate-close interval (1h30m) likely exceeds BOARDING_TO_GATE_CLOSE_MAX.
```

## Notes
- Uses `std::chrono::seconds` to represent the durations between timestamps.
- Relies on predefined constants (`BOARDING_TO_GATE_CLOSE_MIN`, `BOARDING_TO_GATE_CLOSE_MAX`, `GATE_CLOSE_TO_DEPARTURE_MIN`, `GATE_CLOSE_TO_DEPARTURE_MAX`) that define the acceptable windows for the boarding-to-gate-close and gate-close-to-departure intervals.
- The function is marked `[[nodiscard]]` to signal that the return value should not be ignored, as it carries validation semantics.
- The function is `static` and likely intended to be used internally within a class or namespace focused on schedule validation.

# conflictIfSet

```markdown
# `conflictIfSet`

Determine whether two `QDateTime` values represent a conflicting (different) valid date/time pair.

---

## Overview

The `conflictIfSet` function checks if both provided `QDateTime` instances are valid and, if so, whether they differ. This is useful in scenarios where two date/time values must either both be unset or exactly the same—any valid discrepancy is considered a conflict.

---

## Function Signature

```cpp
[[nodiscard]] static bool conflictIfSet(const QDateTime &lhs,
                                        const QDateTime &rhs);
```

---

## Parameters

| Parameter | Type         | Description                                                                          |
|-----------|--------------|--------------------------------------------------------------------------------------|
| `lhs`     | `QDateTime`  | The first date/time value to compare.                                               |
| `rhs`     | `QDateTime`  | The second date/time value to compare.                                              |

---

## Returns

| Return Type | Description                                                                                       |
|-------------|---------------------------------------------------------------------------------------------------|
| `bool`      | `true` if **both** `lhs` and `rhs` are valid date/time values **and** they are not equal;         |
|             | `false` otherwise (either one or both are invalid, or they represent the exact same date/time).   |

---

## Exceptions / Error Handling

This function does **not** throw exceptions. It relies solely on `QDateTime::isValid()` and the built‑in inequality operator to perform its checks.

---

## Examples

### 1. Detecting conflicting user-specified timestamps

```cpp
#include <QDateTime>
#include <QDebug>

// ... inside some function or method:
QDateTime startTime = QDateTime::fromString("2023-08-01T09:00:00", Qt::ISODate);
QDateTime endTime   = QDateTime::fromString("2023-08-01T17:00:00", Qt::ISODate);

if (conflictIfSet(startTime, endTime)) {
    qWarning() << "Error: Start time and end time conflict (are both set but different).";
} else {
    qDebug() << "No conflict in the specified times.";
}
```

### 2. Treating unset date/times as non-conflicting

```cpp
#include <QDateTime>
#include <QDebug>

// ... inside some function or method:
QDateTime meetingStart; // invalid/unset QDateTime
QDateTime meetingEnd;   // invalid/unset QDateTime

// Both are unset → no conflict
bool conflict = conflictIfSet(meetingStart, meetingEnd);
qDebug() << "Conflict?" << (conflict ? "yes" : "no");
// Output: "Conflict? no"
```

### 3. One set and one unset also yields no conflict

```cpp
QDateTime setDate = QDateTime::currentDateTime();
QDateTime unsetDate; // invalid

bool conflict = conflictIfSet(setDate, unsetDate);
qDebug() << "Conflict?" << conflict;  // prints: Conflict? false
```

---

## Notes

- **Validity check**: The function first ensures both `QDateTime` objects are valid (`isValid()`). If either is invalid, it returns `false`—treating an unset date/time as not in conflict with anything.
- **Equality comparison**: When both dates are valid, the `!=` operator is used. This compares both date and time (including time zones) for inequality.
- **`[[nodiscard]]` attribute**: The function is marked `[[nodiscard]]`, indicating that the caller should not ignore the return value. A discarded result may lead to overlooked conflicts.
- **Static utility**: Being a `static` member (or free) function, it does not depend on object state and can be called without instantiating a class.
- **Thread safety**: As it only reads the input parameters without modifying shared state, it is thread‑safe.

---

_This documentation provides a concise reference for using `conflictIfSet` to guard against unintended mismatches between two `QDateTime` values. Adjust examples to match your application’s date/time parsing and logging conventions._
```

# applyFlightTimes

```markdown
# `applyFlightTimes`

Apply externally-provided boarding, departure, and arrival times to a collection of flight reservations while ensuring data consistency.

---

## Overview

`applyFlightTimes` iterates through a list of variant-wrapped reservations and attempts to populate their associated flight objects with the supplied `QDateTime` values for boarding, departure, and arrival. Before writing any time, it calls `conflictIfSet` to ensure it does not overwrite diverging, already-set timestamps. If a conflict is detected for any of the three time fields, the reservation is skipped entirely. Only uninitialized (invalid) fields are updated so that previously established values remain untouched.

---

## Function Signature

```cpp
static void applyFlightTimes(QList<QVariant> &result,
                             const QDateTime &boarding,
                             const QDateTime &dep,
                             const QDateTime &arr);
```

---

## Parameters

| Name      | Type                 | Description |
|-----------|----------------------|-------------|
| `result`  | `QList<QVariant> &`  | A mutable list of reservations encoded as `QVariant`. Each entry is expected to contain a `FlightReservation` whose `reservationFor()` value can be converted to a `Flight`. The list is updated in place so that any modified `FlightReservation` replaces its original `QVariant`. |
| `boarding` | `const QDateTime &` | The boarding time to ensure on each flight. Only applied when the flight currently has no valid boarding time and no conflict is detected. |
| `dep`     | `const QDateTime &`  | The departure time to ensure on each flight. Applied under the same conditions as `boarding`. |
| `arr`     | `const QDateTime &`  | The arrival time to ensure on each flight. Applied under the same conditions as the other timestamps. |

---

## Returns

| Type | Description |
|------|-------------|
| `void` | The method modifies the `result` list in place. There is no return value. |

---

## Exceptions / Errors

- This function does not throw exceptions.
- It relies on `conflictIfSet` to detect mismatching pre-existing timestamps. If any of the three fields already has a valid value that differs from the supplied one, the entire reservation is skipped (no fields are updated).
- Undefined behavior may occur if an entry in `result` does not contain a `FlightReservation` or the expected `Flight` object. Ensure the caller populates the list with the correct variant type.

---

## Examples

### Example 1: Populate unset flight times after retrieving itinerary data

```cpp
QList<QVariant> reservations = fetchFlightReservations(); // Each variant holds a FlightReservation
QDateTime boardingTime = QDateTime::fromString("2024-05-01T08:00:00", Qt::ISODate);
QDateTime departureTime = QDateTime::fromString("2024-05-01T08:30:00", Qt::ISODate);
QDateTime arrivalTime = QDateTime::fromString("2024-05-01T11:15:00", Qt::ISODate);

// Apply uniformly to every flight that has missing timestamps.
// Any flight already populated with different times is left untouched.
applyFlightTimes(reservations, boardingTime, departureTime, arrivalTime);
```

### Example 2: Apply only a known arrival time to a set of flights

```cpp
QList<QVariant> reservations = getReservationsNeedingArrivalUpdate();
QDateTime arrivalTime = QDateTime::fromString("2024-05-01T11:15:00", Qt::ISODate);

// Boarding and departure times remain unchanged; only the arrival time is provided.
applyFlightTimes(reservations, QDateTime(), QDateTime(), arrivalTime);
```

---

## Notes

- `conflictIfSet` is used to guard against inconsistently overriding pre-existing schedule data. If any of the three provided `QDateTime` values is valid and differs from the corresponding field on the flight, the whole reservation is skipped to preserve the original data.
- Only flights whose respective boarding/departure/arrival fields are invalid (unset) receive updates. Valid timestamps are never overwritten.
- Since the method operates on a `QList<QVariant>` and updates each `QVariant` entry after modifying the underlying `FlightReservation`, the caller must reserialize or re-display the list if they rely on the updated objects.
- Because the function is static and purely manipulates its parameters without external side effects, it can safely be called from different contexts as long as the caller ensures the content types are correct.
- Use this helper when you have partial timing data that should supplement but not override any established schedule entries.

---
```

# extract

# `GenericBoardingPassExtractor::extract`

```cpp
ExtractorResult GenericBoardingPassExtractor::extract(
    const ExtractorDocumentNode &node,
    [[maybe_unused]] const ExtractorEngine *engine
) const;
```

---

## Overview

The `extract` method of `GenericBoardingPassExtractor` processes a PDF-based boarding‑pass document (wrapped in an `ExtractorDocumentNode`) and produces a list of fully enriched flight reservations. It performs the following high‑level steps:

1. **Locate BCBP nodes**  
   Uses an internal filter (`m_filter`) to find all Bar‑Coded Boarding Pass (BCBP) sub‑nodes in the document, discarding any matches without a valid page index or empty content, then sorts them by page number.

2. **Group flights per page**  
   For each contiguous group of BCBP nodes on the same PDF page, it collects the origin and destination IATA codes and the departure date.

3. **Scan page text for airport names & terminals**  
   Tokenizes the raw page text to discover human‑readable airport names (via `AirportNameTokenizer`) and terminal identifiers (via a static `TerminalFinder` regex). Name fragments for each IATA code are merged into complete names, and any adjacent terminal labels are captured.

4. **Enrich flight reservations**  
   Iterates through the variant‑wrapped `FlightReservation` objects produced by the BCBP filter and fills in missing airport `name` and `terminal` fields based on the collected data.

5. **(Optional) Heuristic time extraction**  
   If exactly one flight leg exists on a page (i.e. two distinct IATA codes), invokes a `TimeFinder` to extract all timestamps from the page. It then applies a series of plausibility checks (`isPlausibleCheckinClose`, `isPlausibleBoardingTime`, `isPlausibleGateClose`, `isPlausibleFlightTime`) to assign boarding, departure, and arrival times via the `applyFlightTimes` helper.

The final result is returned as an `ExtractorResult` (internally a `QList<QVariant>`) of updated `FlightReservation` entries.

---

## Parameters

| Name      | Type                          | Description                                                                                 |
|-----------|-------------------------------|---------------------------------------------------------------------------------------------|
| `node`    | `const ExtractorDocumentNode &` | The input document node containing PDF content and any previously matched BCBP sub‑nodes.   |
| `engine`  | `const ExtractorEngine *`     | Optional extraction engine context. Not used in this implementation but provided for API consistency. |

---

## Returns

| Type             | Description                                                                                                                                      |
|------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `ExtractorResult` | A list of variant‑wrapped `FlightReservation` objects. Each reservation is augmented with discovered airport names, terminal identifiers, and—when determinable—boarding, departure, and arrival times. |

---

## Exceptions / Errors

- **No exceptions** are thrown by `extract` itself.
- **Precondition failures** (e.g. missing PDF content, invalid node types) may lead to a null‑pointer dereference or variant‐conversion errors:
  - `node.content<PdfDocument*>()` must return a valid `PdfDocument*`.
  - The BCBP filter (`m_filter`) must be configured to match sub‑nodes producing `FlightReservation` variants.
- **Runtime logging** via `qCDebug(Log)` aids in tracing:
  - Page scanning for airport tokens.
  - Terminal detection decisions.
  - Time extraction results and chosen heuristic branch.

---

## Examples

### Example 1: Basic airport and terminal enrichment

```cpp
#include "GenericBoardingPassExtractor.h"
#include "FlightReservation.h"
#include <QDebug>

// Assume `rootNode` wraps a loaded PDF containing BCBP data.
ExtractorDocumentNode rootNode = loadPdfAsExtractorNode("boarding-pass.pdf");

GenericBoardingPassExtractor extractor;
ExtractorResult result = extractor.extract(rootNode, /*engine*/ nullptr);

// Iterate over enriched reservations and print airport info.
for (const QVariant &var : result) {
    FlightReservation booking = var.value<FlightReservation>();
    const Flight &flight = booking.reservationFor().value<Flight>();

    qDebug() << "From:"
             << flight.departureAirport().iataCode()
             << "-" << flight.departureAirport().name()
             << "Terminal" << flight.departureTerminal();

    qDebug() << "To:"
             << flight.arrivalAirport().iataCode()
             << "-" << flight.arrivalAirport().name()
             << "Terminal" << flight.arrivalTerminal();
}
```

---

### Example 2: Full extraction with heuristic time assignment

```cpp
#include "GenericBoardingPassExtractor.h"
#include "FlightReservation.h"
#include <QDebug>

// Prepare the PDF node as before
ExtractorDocumentNode rootNode = loadPdfAsExtractorNode("boarding-pass-with-times.pdf");

GenericBoardingPassExtractor extractor;
// Enable verbose debug output to see time‑finder logs.
QLoggingCategory::setFilterRules("Log.debug=true");

ExtractorResult result = extractor.extract(rootNode, nullptr);

for (const QVariant &var : result) {
    FlightReservation booking = var.value<FlightReservation>();
    const Flight &flight = booking.reservationFor().value<Flight>();

    // Check and print boarding/departure/arrival times if they were detected
    if (flight.hasBoardingTime()) {
        qDebug() << "Boarding Time:" << flight.boardingTime().toString(Qt::ISODate);
    }
    if (flight.hasDepartureTime()) {
        qDebug() << "Departure Time:" << flight.departureTime().toString(Qt::ISODate);
    }
    if (flight.hasArrivalTime()) {
        qDebug() << "Arrival Time:" << flight.arrivalTime().toString(Qt::ISODate);
    }
}
```

---

## Notes

- **Static `TerminalFinder`**  
  A single shared regex (`u"^"` / `u"(?=\\b|\\s|$)"`) is used to identify terminal labels immediately following an IATA code.

- **Airport name merging**  
  `AirportNameTokenizer` splits the page text into tokens. Subsequent calls to `mergeOrAppend` consolidate matching tokens into a coherent airport name (e.g. `"London" + "Heathrow"`).

- **Time‑finder heuristics**  
  Only pages with exactly one flight leg trigger timestamp extraction. The code attempts multiple plausibility scenarios (e.g. boarding→departure, departure→arrival, check‑in close, gate close) and applies the first matching pattern via `applyFlightTimes`.

- **Extensibility & TODOs**  
  - Multi‑leg pages currently skip time extraction.
  - Midnight crossover cases (“boarding before midnight”) are noted but unimplemented.
  - Future enhancements may include more robust multi‑page itinerary stitching or richer conflict‐resolution strategies.

- **Logging**  
  Enable debugging for the `Log` category to observe token scanning, merge decisions, and time‑finder outputs for fine‑tuning extractor behavior.

# tokenizer

```markdown
# `tokenizer`

```cpp
AirportNameTokenizer tokenizer(pageText);
```

---

## Overview

The `tokenizer` variable constructs an **`AirportNameTokenizer`** instance, which processes a raw text input (e.g. the HTML or plain‐text contents of a web page) and splits it into individual airport‐name tokens. These tokens typically correspond to airport codes (IATA/ICAO) or full airport names detected in the text. Once initialized, the `AirportNameTokenizer` object lets you iterate over or retrieve all recognized airport tokens in a convenient, normalized form.

---

## Parameters

| Parameter  | Type                  | Description                                                                                       |
|:-----------|:----------------------|:--------------------------------------------------------------------------------------------------|
| `pageText` | `const std::string&`  | The raw web‐page text (HTML or plain text) to be scanned for airport name tokens. Leading/trailing whitespace, HTML tags, and punctuation will be stripped or ignored during tokenization. |

---

## Returns

This line invokes the `AirportNameTokenizer` **constructor**, so it does **not** return a value in the conventional sense. Instead, it initializes the local variable:

| Variable   | Type                       | Description                                                         |
|:-----------|:---------------------------|:--------------------------------------------------------------------|
| `tokenizer`| `AirportNameTokenizer`     | An object ready to produce airport‐name tokens from `pageText`.     |

---

## Exceptions / Error Handling

The constructor may throw if the input is invalid or if an internal step fails:

| Exception Type           | Condition                                                                 |
|:-------------------------|:--------------------------------------------------------------------------|
| `std::invalid_argument`  | Thrown if `pageText` is empty or contains only whitespace.                |
| `TokenizationException`  | Thrown if the underlying parsing engine encounters a malformed pattern or internal error. |
| `std::bad_alloc`         | Thrown if memory allocation fails while building internal data structures.|

---

## Examples

### Example 1: Iterative Token Extraction

```cpp
#include <iostream>
#include "AirportNameTokenizer.h"

int main() {
    // Sample HTML snippet containing airport names/codes
    std::string pageText = R"(
      <html>
        <body>
          Flights depart from LAX, JFK, and CDG daily.
          Our partner hub is London Heathrow (LHR).
        </body>
      </html>
    )";

    // Initialize the tokenizer
    AirportNameTokenizer tokenizer(pageText);

    // Iterate one token at a time
    while (tokenizer.hasNext()) {
        std::string airport = tokenizer.next();
        std::cout << "Found airport token: " << airport << "\n";
    }

    return 0;
}
```

**Expected output:**
```
Found airport token: LAX
Found airport token: JFK
Found airport token: CDG
Found airport token: London Heathrow
Found airport token: LHR
```

---

### Example 2: Bulk Retrieval of All Tokens

```cpp
#include <iostream>
#include <vector>
#include "AirportNameTokenizer.h"

int main() {
    std::string pageText = "Visit SFO and then connect via Hong Kong International (HKG).";

    // Construct tokenizer
    AirportNameTokenizer tokenizer(pageText);

    // Get all tokens in one shot
    std::vector<std::string> tokens = tokenizer.getAllTokens();

    std::cout << "Airport tokens found:\n";
    for (const auto& t : tokens) {
        std::cout << "- " << t << "\n";
    }

    return 0;
}
```

**Possible output:**
```
Airport tokens found:
- SFO
- Hong Kong International
- HKG
```

---

## Notes

- **Case‑insensitive & punctuation‑aware**  
  The tokenizer normalizes all letters to uppercase (for codes) or title case (for names) and strips out extraneous punctuation (e.g. commas, periods, parentheses).

- **Supports IATA/ICAO and full names**  
  Uses a built‑in airport database and pattern matcher to recognize three‐ or four‐letter codes as well as longer airport names.

- **UTF‑8 ready**  
  Handles multibyte characters so international airport names (e.g. “São Paulo–Guarulhos”) are correctly tokenized.

- **Not thread‑safe**  
  Each `AirportNameTokenizer` instance should be used from a single thread. If you need to tokenize in parallel, create one instance per thread.

- **Performance**  
  On large HTML pages (>100 KB), initial construction may incur noticeable overhead due to HTML‑tag stripping and regex compilation. Consider caching or reusing tokenizer instances when processing batches of similar pages.

- **Underlying algorithm**  
  Internally, an Aho–Corasick automaton is built from airport code/name patterns for efficient multi-pattern matching in a single pass.

---

*End of `tokenizer` (AirportNameTokenizer) documentation.*  
```