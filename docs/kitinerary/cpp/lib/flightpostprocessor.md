# processFlight

```markdown
# `processFlight`

## Overview
`processFlight` is a post-processing helper designed to normalize and enrich flight data after initial extraction. It resolves ambiguous airport codes, ensures time consistency, fills in missing terminal/gate information, normalizes airline names and flight numbers, and corrects day-rollover anomalies. This method is typically invoked once per flight object to prepare it for downstream consumption (e.g., display, storage, analytics).

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `flight` | `Flight` | A mutable `Flight` object representing a single itinerary leg. Contains raw attributes such as airports, times, airline, and terminals that may need refinement. |

## Returns
| Type | Description |
| --- | --- |
| `Flight` | The processed `Flight` object with resolved airports, normalized identifiers, cleaned terminals/gates, and corrected date/time values. It is safe to reassign or replace the original flight object with the returned value. |

## Exceptions / Errors
- `processFlight` does not throw exceptions directly. However, any of the helpers it relies on (e.g., `lookupAirportCodes`, `processAirport`, `processFlightTime`, `ExtractorUtil::extractTerminals`, or string utilities) might throw if their preconditions are violated (e.g., invalid airport names, malformed times). Proper error handling should be implemented around their implementations if necessary.

## Examples

### Example 1: Normalizing a single flight record before display
```cpp
Flight rawFlight = extractor.extractFlight(rawData);
FlightPostProcessor postProcessor(/* config */);
Flight normalizedFlight = postProcessor.processFlight(rawFlight);
// normalizedFlight now has deterministic airport codes, normalized flight number, and consistent times.
displayFlight(normalizedFlight);
```

### Example 2: Batch processing flights before persisting to database
```cpp
std::vector<Flight> extractedFlights = extractor.batchExtract(jsonFeed);
FlightPostProcessor postProcessor(/* dependencies */);

for (Flight& flight : extractedFlights) {
    Flight processed = postProcessor.processFlight(flight);
    database.insertOrUpdate(processed);
}
```

## Notes
- **Airport Resolution:** Calls `lookupAirportCodes` on both the departure and arrival sides. If either airport remains ambiguous, `pickAirportByDistance` attempts to disambiguate using travel duration heuristics.
- **Time Normalization:** `processFlightTime` is invoked for boarding, departure, and arrival times to ensure they align with chosen airports and, if needed, adjust for time zone differences.
- **Terminal/Gate Cleanup:** Terminals and gates are passed through `StringUtil::simplifiedNoPlaceholder` to remove placeholders or unnecessary whitespace.
- **Flight Number Normalization:** Leading zeros are stripped from simplified flight numbers for uniformity.
- **Day-Rollover Correction:** If the computed duration is negative but within one day (suggesting the extractor missed a day rollover), one day is added to the arrival time to maintain chronological order.
- **Extractor Integration:** After string normalization, `ExtractorUtil::extractTerminals` (assumed to set terminal/gate information) is invoked before final clean-up.
- **Immutability Consideration:** Although `flight` is passed by value, the method mutates it and returns the updated instance, allowing callers to use the returned value directly or rely on copy semantics as needed.
```

# processAirport

```markdown
# `processAirport`

## Overview
`processAirport` enriches and normalizes an `Airport` object using contextual information derived from a list of candidate IATA codes. It ensures missing identifiers, geographic coordinates, and country data are completed whenever consistent information can be inferred. The final result is passed to a downstream place post-processor for additional normalization.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `airport` | `Airport` | The airport representation to be post-processed. It may already contain partial details that can be completed. |
| `codes` | `const std::vector<KnowledgeDb::IataCode>&` | A list of candidate IATA codes associated with the airport. The function uses these codes to infer missing metadata when a consensus is available. |

---

## Returns

- **Type:** `Airport`
- **Description:** The enriched and normalized `Airport` object after missing IATA code, geographic coordinates, and country data have been filled when possible, and after the downstream `processPlace` adjustments have been applied.

---

## Exceptions / Errors

- **Implicit dependencies/exceptions:**
  - If `KnowledgeDb::coordinateForAirport` or `KnowledgeDb::countryForAirport` throw or fail internally, those exceptions propagate (if the underlying APIs are exception-based).
  - Invalid data from the knowledge database (e.g., invalid coordinates) is ignored by the logic and does not throw; instead, updates are only performed when validation passes.

---

## Examples

### Example 1 – Completing a single-code airport
```cpp
Airport partialAirport;
// initial airport has no IATA code and minimal geo data
std::vector<KnowledgeDb::IataCode> codes = { KnowledgeDb::IataCode("JFK") };

FlightPostProcessor postProcessor;
Airport enriched = postProcessor.processAirport(partialAirport, codes);
// Result: airport now has IATA code "JFK", coordinates from the knowledge base, and possibly country information if consistent.
```

### Example 2 – Ensuring consistent country information
```cpp
Airport airportWithGeo;
// airport has derived geo but no country info
std::vector<KnowledgeDb::IataCode> possibleCodes = {
    KnowledgeDb::IataCode("CDG"),
    KnowledgeDb::IataCode("ORY")
};

Airport result = postProcessor.processAirport(airportWithGeo, possibleCodes);
// Result: country is filled only if all codes resolve to the same ISO country (France in this example).
```

---

## Notes
- **Single code filling:** When exactly one IATA code is provided, the method will fill the airport’s IATA field and attempt to override geo coordinates if the knowledge base provides valid data significantly different from the existing coordinates (distance > 5000 km) to avoid erroneous overwrites.
- **Geo validation:** Coordinates are only set if fetched values are valid and sufficiently different from existing ones, preventing unnecessary or potentially incorrect updates.
- **Country inference:** Country data is added only when all candidate IATA codes map to the same ISO country, reducing the risk of ambiguous assignments.
- **Downstream normalization:** Before returning, the airport is passed to `ExtractorPostprocessorPrivate::processPlace`, ensuring any broader place-level rules or validations are still applied.
- **Optional input:** The method operates safely when any of the data points (code, geo, country) are already present—updates occur only when they are missing or clearly incomplete.
```

# processAirline

# `FlightPostProcessor::processAirline`

```cpp
Airline FlightPostProcessor::processAirline(Airline airline) const;
```

---

## Overview

`processAirline` is a post‐processing utility method that normalizes an individual `Airline` object by trimming leading and trailing whitespace from its name. This helps ensure consistency and prevents extraneous spaces from propagating through downstream systems (e.g., display components, logging, database storage).

---

## Parameters

| Name     | Type    | Description                                                                               |
|:---------|:--------|:------------------------------------------------------------------------------------------|
| `airline` | `Airline` | A copy of the `Airline` object whose name field will be normalized. Passed by value to avoid mutating the original instance. |

---

## Returns

**Type:** `Airline`

Returns a new `Airline` object (the modified copy) whose `name` member has been trimmed of any leading or trailing whitespace characters.

---

## Exceptions / Errors

This function does **not** throw any exceptions by itself.  
- Under the hood, it calls `QString::trimmed()`, which is guaranteed not to throw.  
- Any exception safety depends on the behavior of `Airline`’s copy constructor and `setName` implementation; in typical Qt/C++ usage, these operations are nothrow (or provide strong exception safety).

---

## Examples

### Example 1: Basic Usage

```cpp
#include "FlightPostProcessor.h"
#include "Airline.h"
#include <iostream>

int main() {
    // Create an Airline with extra whitespace
    Airline rawAirline("  Acme Air  ");
    
    // Process it to remove leading/trailing spaces
    FlightPostProcessor postProcessor;
    Airline cleanAirline = postProcessor.processAirline(rawAirline);
    
    // Output: "Acme Air"
    std::cout << "Cleaned airline name: '" 
              << cleanAirline.name().toStdString() 
              << "'" << std::endl;
    
    return 0;
}
```

### Example 2: Chaining Multiple Post‐Processors

```cpp
#include "FlightPostProcessor.h"
#include "OtherPostProcessor.h"  // Hypothetical additional processor
#include "Airline.h"

// Process a list of airlines through multiple stages:
std::vector<Airline> normalizeAirlines(const std::vector<Airline>& inputList) {
    FlightPostProcessor flightPP;
    OtherPostProcessor otherPP;  // e.g. enforces naming conventions
    
    std::vector<Airline> outputList;
    outputList.reserve(inputList.size());
    
    for (const auto& raw : inputList) {
        Airline trimmed = flightPP.processAirline(raw);
        Airline finalized = otherPP.processAirline(trimmed);
        outputList.push_back(finalized);
    }
    
    return outputList;
}
```

---

## Notes

- **Pass‑by‑value trade‑off**:  
  Passing the `Airline` object by value incurs a copy, but in Qt/C++ that is typically a shallow copy (implicit sharing), so the performance impact is minimal. It also ensures the original object must be explicitly reassigned if modification is desired.

- **`QString::trimmed()` behavior**:  
  Trims all Unicode whitespace characters at the start and end of the string. It does _not_ alter internal whitespace.

- **Const‑correctness**:  
  The method itself is marked `const`, indicating it does not modify the state of the `FlightPostProcessor` instance.

- **Extensibility**:  
  If future requirements demand more aggressive name cleaning (e.g., collapsing multiple spaces, removing invalid characters), they can be implemented here or chained via additional post‐processors.

---

*End of `processAirline` documentation.*

# processFlightTime

```markdown
# `processFlightTime`

## Overview
`processFlightTime` normalizes and contextualizes a flight-related `QDateTime` using flight metadata and airport timezone information. It ensures that partial timestamps are supplemented with departure day information, and that the datetime is represented in the correct airport timezone when possible. This helps downstream components rely on consistent local departure/arrival times even when the input lacks locale context or carries only an offset.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `dt` | `QDateTime` | The original date/time value associated with the flight event. It may contain just a time (with an empty date), a UTC offset, or an existing timezone. |
| `flight` | `Flight` | Flight metadata that can optionally provide the departure day when the incoming `dt` lacks a full date. |
| `codes` | `std::vector<KnowledgeDb::IataCode>` | Ordered list of IATA airport codes relevant to the flight leg (typically departure airport first). These codes are used to determine the desired timezone context. |

## Returns
`QDateTime` – The normalized datetime. If additional context is available (departure day or consistent airport timezone), the datetime is updated accordingly. Otherwise, the original value is returned unchanged.

## Exceptions/Errors
- No exceptions are thrown by this function.
- If any required data (departure day, timezones) is invalid or inconsistent, the function safely returns the input `dt` without modification.

## Examples

### Example 1: Completing a time-only timestamp
```cpp
Flight flight = ...;
flight.setDepartureDay(QDate(2024, 5, 14));

QDateTime timeOnly = QDateTime(QTime(11, 30), Qt::UTC);
QDateTime normalized = processor.processFlightTime(timeOnly, flight, {KnowledgeDb::IataCode{"JFK"}});
// normalized now has date 2024-05-14 and, if the airport timezone matches UTC, retains it.
```

### Example 2: Converting UTC to airport timezone
```cpp
QDateTime utcDt = QDateTime(QDate(2024, 5, 14), QTime(15, 0), Qt::UTC);
Flight flight = ...;
std::vector<KnowledgeDb::IataCode> codes = {KnowledgeDb::IataCode{"LHR"}, KnowledgeDb::IataCode{"CDG"}};

QDateTime localized = processor.processFlightTime(utcDt, flight, codes);
// If both LHR and CDG share the same known timezone, the result is converted from UTC to that timezone.
```

## Notes
- If `dt` lacks a valid date (typically a legacy year ≤ 1970) but the flight provides a departure day, the date portion of `dt` is replaced with that day.
- Timezone adjustments only occur when all provided IATA codes map to the same valid timezone. Discrepancies result in the original `dt` being returned.
- The function prefers airport timezone data over manually provided UTC offsets. If `dt` uses an `OffsetFromUTC` time spec but the offset disagrees with the airport’s timezone offset for that instant, no change is made.
- Supports datetimes already tagged as `Qt::LocalTime`, `Qt::UTC`, or `Qt::TimeZone`. `Qt::OffsetFromUTC` inputs may be upgraded to a real timezone when consistent.
```

# lookupAirportCodes

# `lookupAirportCodes`

## Overview
`lookupAirportCodes` populates a collection of IATA airport codes associated with a given `Airport` object. It first checks if the `Airport` already exposes a specific IATA code and uses it directly. If the airport does not have an explicit IATA code, the method queries the knowledge database for codes derived from the airport’s name. This helper is useful in flight processing workflows where downstream logic requires one or more canonical IATA identifiers for an airport.

## Parameters

| Name      | Type                                         | Description |
|-----------|----------------------------------------------|-------------|
| `airport`  | `const Airport&`                             | Source airport whose IATA codes are being resolved. It should provide access to its name and any directly assigned IATA code. |
| `codes`    | `std::vector<KnowledgeDb::IataCode>&`       | Output collection that will receive the resolved IATA codes. Existing contents will be replaced or appended depending on whether a code is resolved from the airport object or looked up via its name. |

## Returns
- **Type**: `void`
- **Description**: The method does not return a value but mutates the supplied `codes` vector, ensuring it contains at least one relevant IATA code when available.

## Exceptions/Errors
- No exceptions are thrown directly by this method. Potential failures depend on the behavior of `Airport::iataCode()` and `KnowledgeDb::iataCodesFromName()` (e.g., if the lookup relies on an external database, errors would need to be handled by the caller when those components fail).

## Examples

### Example 1: Using an airport with an explicit IATA code
```cpp
Airport laxAirport = Airport::fromCode("LAX");
std::vector<KnowledgeDb::IataCode> codes;
flightPostProcessor.lookupAirportCodes(laxAirport, codes);
// Result: codes contains the KnowlegeDb::IataCode for "LAX"
```

### Example 2: Deriving codes from an airport name
```cpp
Airport customAirport;
customAirport.setName("Charles de Gaulle Airport");
std::vector<KnowledgeDb::IataCode> codes;
flightPostProcessor.lookupAirportCodes(customAirport, codes);
// Result: codes populated via KnowledgeDb::iataCodesFromName("Charles de Gaulle Airport")
```

## Notes
- When the airport already provides an IATA code (`Airport::iataCode()` is non-empty), no further database lookups are performed to avoid redundant work.
- If no direct code is available, the method relies on `KnowledgeDb::iataCodesFromName`, which may return multiple matches; callers should handle the possibility of zero, one, or several codes returned.
- The method assumes the provided `codes` vector is mutable and will overwrite or append entries as needed; clear the vector beforehand if previous contents should not persist.
- The function is const-qualified, meaning it does not modify the state of `FlightPostProcessor` itself.

# pickAirportByDistance

# `pickAirportByDistance`

## Overview
`pickAirportByDistance` filters a list of candidate destination airports (`codes`) down to those that are reachable, within a plausible flying distance, from at least one of a set of origin airports (`startCodes`) over a given flight duration. The function performs in-place modification of the `codes` vector by erasing entries whose distance from all provided start points exceeds what is considered feasible for the specified duration.

This method is part of a post-processing step in flight planning, ensuring that only destinations that can realistically be reached within the given timeframe remain under consideration.

## Parameters

| Name        | Type                                      | Description |
|-------------|-------------------------------------------|-------------|
| `duration`  | `std::chrono::seconds`                    | The maximum flight duration for which an airport should be considered reachable. Must be positive for any filtering to occur. |
| `startCodes`| `const std::vector<KnowledgeDb::IataCode>&` | An array of IATA codes representing valid origin airports. All of these must have valid coordinates; otherwise, the function skips processing. |
| `codes`     | `std::vector<KnowledgeDb::IataCode>&`     | Mutable list of destination airports that will be filtered in place. Airports whose distances are implausible given `duration` and all `startCodes` are erased from this vector. |

## Returns
This function returns `void`. It modifies the `codes` vector directly.

## Exceptions / Errors
- No exceptions are thrown explicitly.
- The function performs early returns if:
  - `duration` is non-positive.
  - `startCodes` is empty.
  - The `codes` vector contains one or fewer entries (nothing to filter).
  - Any origin airport in `startCodes` lacks valid geographic coordinates.
- Airports in `codes` that cannot be located (`KnowledgeDb::coordinateForAirport(*it).isValid()` returns `false`) are skipped (though note: the current implementation does not advance the iterator in that case, which would need attention for production code).

## Examples

### Example 1: Filtering multiple destinations from a single start
```cpp
std::vector<KnowledgeDb::IataCode> start = {"LAX"};
std::vector<KnowledgeDb::IataCode> destinations = {"SFO", "JFK", "SYD"};
std::chrono::seconds maxDuration = std::chrono::hours(5);

flightProcessor.pickAirportByDistance(maxDuration, start, destinations);
// After the call, destinations may be {"SFO"} because JFK and SYD require longer flight durations from LAX.
```

### Example 2: Multiple start points and varied destination list
```cpp
std::vector<KnowledgeDb::IataCode> start = {"LHR", "CDG"};
std::vector<KnowledgeDb::IataCode> candidates = {"MAD", "DUB", "DXB", "HND"};
std::chrono::seconds maxDuration = std::chrono::hours(7);

flightProcessor.pickAirportByDistance(maxDuration, start, candidates);
// The result might be {"MAD", "DUB"} if DXB and HND are considered too far to reach within seven hours from either London or Paris.
```

## Notes
- The method relies on `KnowledgeDb::coordinateForAirport` for latitude/longitude and `FlightUtil::isPlausibleDistanceForDuration` to determine feasibility.
- All start airports must have valid coordinates; otherwise, the filtering process is skipped entirely to avoid incorrect results.
- The filtering is conservative: a destination is removed only if it is implausible from *every* start point (using logical AND across all start origins).
- If `codes` contains invalid airports, the current loop does not advance the iterator after continuing, which would lead to an infinite loop. The calling code should ensure that all destination airports have valid coordinates, or the implementation should be revised to `++it` before `continue`.
- No status or error codes are returned, so callers should verify the resulting `codes` vector after invocation.