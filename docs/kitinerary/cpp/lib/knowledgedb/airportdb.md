# coordinateForAirport

```markdown
## `coordinateForAirport`

### Overview
Retrieves the geographic coordinate associated with a given airport’s IATA code. This function performs a binary search on a sorted internal airport table to quickly locate the matching entry and return its coordinate. If the IATA code is not present, it returns an empty/default coordinate value.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `iataCode` | `IataCode` | The three-letter IATA code identifying the airport whose coordinates are requested. The input is used to perform a binary search against a sorted airport table. |

### Returns
- **Type**: `Coordinate`
- **Description**: The coordinate corresponding to the provided `iataCode`. Returns an empty/default `Coordinate` (e.g., zeroed values) if the code is not found in the airport table.

### Exceptions / Errors
- None explicitly thrown. The function relies on `std::lower_bound` and safe iterator comparisons, so it does not throw unless the container operations themselves throw (which is not expected under normal use).

### Examples
```cpp
IataCode lax{"LAX"};
Coordinate laxCoordinate = coordinateForAirport(lax);
// Returns the coordinate for Los Angeles International Airport (if present in airport_table)

IataCode unknown{"ZZZ"};
Coordinate unknownCoordinate = coordinateForAirport(unknown);
// Returns an empty Coordinate since "ZZZ" is not in airport_table
```

### Notes
- `airport_table` must be sorted by `iataCode` for `std::lower_bound` to function correctly.
- The search is O(log n) due to binary search, making it efficient even for large tables.
- The default coordinate returned when a lookup fails depends on the `Coordinate` type’s default constructor; ensure it represents a sensible “not found” state (e.g., zero or sentinel values).
- The function assumes that `airport_table` and `Coordinate` are accessible in the enclosing namespace and that all relevant includes and definitions (e.g., for `IataCode`, `Coordinate`) are in scope.
```

# timezoneForAirport

# `timezoneForAirport`

## Overview
`timezoneForAirport` returns the `QTimeZone` associated with a specific airport identified by its IATA code. It performs a lookup in a pre-populated, sorted `airport_table` and converts the stored geographic coordinates and country information into a timezone using `KnowledgeDb::timezoneForLocation`. If the airport cannot be found, it returns an empty `QTimeZone`.

## Parameters

| Name        | Type      | Description |
|-------------|-----------|-------------|
| `iataCode`  | `IataCode` | The three-letter IATA code representing the target airport (e.g., `"JFK"`, `"LHR"`). The function expects that `airport_table` is sorted by these codes to support the binary search lookup.|

## Returns
- **Type**: `QTimeZone`
- **Description**: Time zone for the airport corresponding to the provided IATA code. If the airport is not found, returns a default-constructed (empty) `QTimeZone`.

## Exceptions / Errors
This function does not throw exceptions. If the provided IATA code is not present in `airport_table`, it gracefully degrades by returning an empty `QTimeZone`.

## Examples

```cpp
#include <QTimeZone>
#include <QDebug>

void printAirportTimeZone(IataCode code)
{
    QTimeZone tz = timezoneForAirport(code);
    if (!tz.isValid()) {
        qDebug() << code << "is not a known airport.";
    } else {
        qDebug() << code << "timezone:" << tz.id();
    }
}

// Example usage
printAirportTimeZone(IataCode("JFK"));  // Output might be "America/New_York"
printAirportTimeZone(IataCode("ZZZ"));  // Output: "ZZZ is not a known airport."
```

```cpp
#include <QDateTime>

std::optional<QDateTime> localArrivalTime(IataCode arrivalCode, const QDateTime& utcDateTime)
{
    QTimeZone tz = timezoneForAirport(arrivalCode);
    if (!tz.isValid()) {
        return std::nullopt;
    }
    return utcDateTime.toTimeZone(tz);
}

// Example usage
auto utc = QDateTime::currentDateTimeUtc();
auto arrivalTime = localArrivalTime(IataCode("LHR"), utc);
if (arrivalTime) {
    qDebug() << "Local arrival time at LHR:" << arrivalTime->toString();
}
```

## Notes
- The function relies on `airport_table` being sorted in ascending order by `iataCode`; it uses `std::lower_bound` for efficient binary search. Modifications to `airport_table` must maintain this sorting invariant.
- If the airport is found, the latitude, longitude, and country fields are passed to `KnowledgeDb::timezoneForLocation`, which encapsulates geographic and regional timezone resolution logic. Any fallback logic or heuristics are handled within `KnowledgeDb`.
- An empty `QTimeZone` (invalid timezone) is used to signify “not found,” so callers should check `QTimeZone::isValid()` before using the result.
- This function does not perform any logging or user-facing error reporting—clients are responsible for handling “unknown airport” scenarios.

# countryForAirport

# `countryForAirport`

Retrieves the country identifier associated with a given IATA airport code by performing a binary search on a pre‑sorted airport table.

---

## Overview

The `countryForAirport` function looks up an airport’s country by its three‑letter IATA code. Internally, it uses `std::lower_bound` on a statically defined and sorted `airport_table` array. If a matching entry is found, the corresponding `CountryId` is returned; otherwise, an empty (invalid) `CountryId` is returned.

---

## Function Signature

```cpp
KnowledgeDb::CountryId countryForAirport(IataCode iataCode);
```

---

## Parameters

| Name      | Type       | Description                                                                      |
|:---------:|:----------:|:---------------------------------------------------------------------------------|
| `iataCode`| `IataCode` | Three‑letter IATA airport code to look up (e.g., `"LAX"`, `"JFK"`, `"CDG"`).     |

---

## Returns

**Type:** `KnowledgeDb::CountryId`

- If the `iataCode` is found in the `airport_table`, returns the corresponding `CountryId`.
- If the `iataCode` is not found, returns a default‑constructed (invalid/empty) `CountryId`.

---

## Exceptions / Errors

This function does **not** throw any exceptions:

- `std::lower_bound` on a valid iterator range will not throw.
- An invalid or malformed `iataCode` simply yields no match, resulting in a default `CountryId`.

---

## Examples

### Example 1: Looking up a valid airport code

```cpp
#include <iostream>
#include "KnowledgeDb.h"    // Defines CountryId, IataCode, countryForAirport

int main()
{
    IataCode code = "LAX";  // Los Angeles International Airport
    auto countryId = countryForAirport(code);

    if (countryId.isValid()) {
        std::cout << code << " → Country ID: "
                  << countryId.toString() << std::endl;
    }
    else {
        std::cout << code << " not found in database." << std::endl;
    }

    return 0;
}
```

*Expected output (example):*
```
LAX → Country ID: USA
```

---

### Example 2: Handling a missing airport code

```cpp
#include <cassert>
#include "KnowledgeDb.h"

int main()
{
    IataCode unknown = "XYZ";  // Assume "XYZ" is not in airport_table
    auto countryId = countryForAirport(unknown);

    // The result should be the default-constructed (invalid) CountryId
    assert(!countryId.isValid());
    return 0;
}
```

---

## Notes

- **Sorted Input Requirement**  
  The `airport_table` **must** remain sorted in ascending order by `iataCode`. If the sort order changes, lookups will be incorrect or may fail to compile.
  
- **Complexity**  
  Lookup is **O(log N)** due to the use of binary search (`std::lower_bound`).

- **Type Requirements**  
  - `IataCode` must support comparison operators (`operator<`, `operator==`) for lexicographical ordering.  
  - `CountryId` must be default-constructible to represent an “invalid” or “not found” state.

- **Thread Safety**  
  As long as `airport_table` is not modified at runtime, this lookup function is thread-safe for concurrent reads.

- **Default/Invalid Return**  
  The function returns `{}` (a default‑constructed `CountryId`) when no entry matches. Consult your project’s definition of `CountryId` to interpret the invalid state (often `isValid()` or `operator bool` can be used).  

---

*End of documentation for `countryForAirport`*

# normalizeFragment

# `normalizeFragment`

A utility function that produces a canonical “normalized” version of a text fragment and resolves a well‑known abbreviation (`"intl"`) to its full form (`"international"`).

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Errors / Exceptions](#errors--exceptions)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`normalizeFragment` takes an input string, applies general normalization rules (via `StringUtil::normalize`), and then performs a special case replacement: if the normalized text equals `"intl"`, it is expanded to `"international"`. Otherwise, the normalized text is returned as-is.

This is useful in contexts where you want to canonicalize user‑supplied fragments (e.g., tags, keywords, or command names) and ensure that the common abbreviation “intl” is always treated as “international.”

---

## Function Signature

```cpp
static QString normalizeFragment(const QString &s);
```

---

## Parameters

| Name | Type                 | Description                                      |
|:----:|:---------------------|:-------------------------------------------------|
| `s`  | `const QString &`    | The raw fragment/string to normalize and resolve. |

---

## Return Value

| Type         | Description                                                                 |
|:------------:|:----------------------------------------------------------------------------|
| `QString`    | The normalized version of the input string. If the normalized result is `"intl"`, returns `"international"`, otherwise returns the normalized string unchanged. |

---

## Errors / Exceptions

- **Throws:** This function itself does **not** throw any exceptions.
- Any errors or exceptions would originate from `StringUtil::normalize`. Consult the documentation for `StringUtil::normalize` if your environment may generate errors (e.g., bad encoding).

---

## Examples

### Example 1: Basic Normalization

```cpp
#include <QString>
#include "StringUtil.h"    // Assume this header declares StringUtil::normalize
#include "YourHeader.h"    // Declares normalizeFragment

int main() {
    QString raw = "  Café — InTL ";
    QString norm = normalizeFragment(raw);
    // Suppose StringUtil::normalize:
    //   - Trims whitespace
    //   - Removes diacritics (é → e)
    //   - Converts to lowercase
    //   - Collapses punctuation/spaces
    //
    // Then before abbreviation resolution, norm == "cafe-intl"
    // Abbreviation step sees "intl" only if the entire string == "intl"
    // → In this case, norm remains "cafe-intl".
    
    qDebug() << norm;  // Output: "cafe-intl"
    return 0;
}
```

### Example 2: Abbreviation Resolution

```cpp
#include <QString>
#include <QDebug>
#include "YourHeader.h"

int main() {
    // Simple abbreviation that matches exactly "intl"
    QString fragment = "  InTl  ";
    QString normalized = normalizeFragment(fragment);
    
    // After StringUtil::normalize, we get "intl"
    // Then the special case matches and returns "international"
    qDebug() << normalized;  // Output: "international"
    return 0;
}
```

---

## Notes

- **Underlying Normalization:**  
  The function delegates core normalization responsibilities (e.g., trimming, case folding, diacritic stripping) to `StringUtil::normalize()`. Details of that behavior depend on your project’s implementation of `StringUtil`.

- **Abbreviation Handling:**  
  We compare against `QLatin1StringView("intl")` for efficiency (avoiding temporary `QString` allocations). If there is a match, we return a static `QStringLiteral("international")`.

- **Static Function:**  
  Declared `static` to limit its linkage to the translation unit (or class) in which it is defined—typical for helper/util functions not meant to be part of the public API.

- **Extensibility:**  
  Additional abbreviations can be handled by extending the `if`/`else if` block or switching to a lookup table for better scalability.

---

*End of documentation*

# applyTransliterations

```markdown
# `applyTransliterations`

## Overview
`applyTransliterations` is a helper function that normalizes diacritic-free, case-folded Unicode fragments by applying simple transliteration rules. Specifically, it collapses common German digraphs (`ae`, `oe`, `ue`) into their base vowel characters. This makes fragments more suitable for comparison or searching in contexts where accent-insensitive matching is required.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `fragments` | `QStringList &` | A list of already normalized and case-folded string fragments which will be modified in-place to replace certain digraphs with their base vowels. Each entry in the list may be updated as the transliterations are applied. |

## Returns
- **Type:** `void`
- **Description:** This function does not return a value; it performs in-place modifications on the provided `QStringList`.

## Exceptions/Errors
- This function does not throw exceptions directly. However, callers should ensure that the supplied `QStringList` is in a state where replacements are meaningful (normalized and case-folded), as the function assumes this precondition to avoid unexpected results.

## Examples

### Example 1: Normalizing user input for a search
```cpp
QStringList fragments = { "schlaefer", "koelner", "mueller" };
StringUtil::normalize(fragments); // assumes normalization strips diacritics and case-folds
applyTransliterations(fragments);
// fragments now contains { "schlafer", "kolner", "muller" }
```

### Example 2: Preparing data for accent-insensitive comparison
```cpp
QStringList fragments;
fragments << "aachen" << "unterueber";
StringUtil::normalize(fragments);
applyTransliterations(fragments);
// After transliteration: { "aachen", "unteruber" }
```

## Notes
- The function relies on the fact that `StringUtil::normalize` was previously invoked, so diacritic markers are already removed and the strings are case-folded. This ensures that the transliterations operate on a predictable form of input, preventing double-normalization side effects.
- Transliterations are applied uniformly using `QString::replace` with `QLatin1StringView`, ensuring efficient, locale-independent replacements.
- Only the specific digraphs `"ae"`, `"oe"`, and `"ue"` are handled; other forms of accented characters will not be modified by this function unless they were normalized into these sequences prior to calling it.

# name1_string_table

# `name1_string_table`

## Overview
`name1_string_table` resolves an offset into a concatenated string table spanning two contiguous static arrays: `name1_string_table_0` and `name1_string_table_1`. It returns a pointer to the string data corresponding to the given offset, transparently handling the boundary between the two tables and compensating for the trailing null terminator of the first table.

This helper is designed for use in contexts where string literals are packed into a compact, offset-addressable table (e.g., to conserve space in embedded systems or generated parser tables).

## Parameters

| Parameter | Type     | Description |
|-----------|----------|-------------|
| `offset`  | `uint32_t` | Byte offset into the combined string table. Valid offsets range from `0` up to the total size of both tables minus one (the caller is responsible for ensuring it stays within bounds). |

## Returns
| Return Type | Description |
|-------------|-------------|
| `const char*` | Pointer to the string data starting at the requested offset. If `offset` points into the first table, the pointer is returned directly; otherwise, it points into the second table after adjusting for the size of the first table plus the trailing null terminator. |

## Exceptions/Errors
This function does not throw exceptions or emit error codes. However, passing an out-of-range `offset` results in undefined behavior (reading beyond the bounds of the underlying arrays). Callers must ensure that the offset is valid before invoking the function.

## Examples

### Example 1: Accessing a string within the first table
```cpp
uint32_t offset_in_first = 42; // assume valid within name1_string_table_0
const char* str = name1_string_table(offset_in_first);
printf("String: %s\n", str);
```
This uses an offset that falls entirely inside `name1_string_table_0`, so the function returns `name1_string_table_0 + offset_in_first`.

### Example 2: Accessing a string within the second table
```cpp
uint32_t offset_cross_table = sizeof(name1_string_table_0) + 10;
const char* str = name1_string_table(offset_cross_table);
printf("String: %s\n", str);
```
Here, the offset lies inside `name1_string_table_1`. The function subtracts `sizeof(name1_string_table_0)` and adds `1` to skip the trailing null terminator, then returns the appropriate address within the second table.

## Notes
- The function assumes the tables `name1_string_table_0` and `name1_string_table_1` are defined elsewhere and remain statically allocated.
- The extra `+1` in the second branch compensates for the trailing null byte appended at the end of `name1_string_table_0`, ensuring offsets align with string data in `name1_string_table_1`.
- There is no built-in bounds checking; callers must guarantee that `offset` lies within the valid range of the concatenated tables to avoid reading invalid memory.
- This function is designed for speed and deterministic behavior, which is why it operates purely with pointer arithmetic and constant-time checks.

# iataCodeForUniqueFragment

# `iataCodeForUniqueFragment`

## Overview
`iataCodeForUniqueFragment` searches a compacted string table for a unique name fragment and returns the corresponding IATA airport code. The function performs a binary search over `name1_string_index`, comparing the UTF-8 encoding of the provided fragment against the stored prefix strings. If an exact match is found—meaning the fragment uniquely identifies an entry in the table—the associated `IataCode` is returned. Otherwise, an empty `IataCode` is returned to indicate that the fragment is either missing or ambiguous.

This function is useful in scenarios such as lookup utilities or auto-complete systems where short, unique fragments of airport names are resolved to their standard IATA identifiers.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `s` | `const QString &` | UTF-8 convertible string fragment that is expected to uniquely identify an airport name entry within the precomputed `name1_string_table`. The fragment is compared directly against the stored prefixes. |

## Returns

| Type | Description |
|------|-------------|
| `IataCode` | The IATA code associated with the unique fragment. Returns an empty/default `IataCode` (equivalent to `{}`) if the fragment does not correspond to an exact entry or if it is not unique. |

## Exceptions/Errors
- No exceptions are thrown.
- If the fragment is absent or not unique (e.g., matches multiple entries or only a prefix), the function returns an empty `IataCode`.
- The caller must ensure that `name1_string_index` and `airport_table` remain valid for the duration of the call.

## Examples

### Example 1: Successful Lookup
```cpp
QString fragment = "Los Angeles Intl";
IataCode code = iataCodeForUniqueFragment(fragment);
if (!code.empty()) {
    qDebug() << "Resolved fragment to IATA code:" << code;
}
```
If `"Los Angeles Intl"` maps uniquely to `"LAX"` in the string table, the method returns that code.

### Example 2: Fragment Not Found
```cpp
QString unknown = "Atlantis";
IataCode code = iataCodeForUniqueFragment(unknown);
if (code.empty()) {
    qDebug() << "Fragment did not resolve to an airport.";
}
```
Since `"Atlantis"` is not in the table, the function returns an empty `IataCode`.

## Notes
- The function relies on `name1_string_index`, which stores offsets and lengths into the compacted string table accessed via `name1_string_table()`; these arrays must be sorted lexicographically for `std::lower_bound` to work properly.
- Comparison between entries uses `strncmp`, limiting comparison length to the minimum of the stored prefix length and the fragment length, so the match is only considered valid when lengths are identical and contents match exactly.
- UTF-8 conversion occurs through `QString::toUtf8()`; callers should ensure fragments can be represented in UTF-8.
- The binary search makes this lookup operation efficient (`O(log n)`), but it assumes that `s` is unique. Non-unique prefixes or partial matches will not succeed.

# iataCodeForUniqueFragment

# `iataCodeForUniqueFragment`

## Overview
`iataCodeForUniqueFragment` processes a collection of human-readable airport name fragments and resolves each to its corresponding IATA code (if the fragment uniquely identifies an airport). Resolved codes are inserted into the provided output vector in sorted order without duplicates. This helper is typically used during bulk lookups—such as resolving autocomplete selections, configuration inputs, or filters—where multiple fragments need to be converted into their canonical identifiers efficiently.

Internally, it relies on `iataCodeForUniqueFragment(const QString &)` to map a single fragment to an `IataCode` by searching the precomputed name table (which contains unique airport name prefixes). Only fragments that yield a valid, unique mapping are considered.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `fragments` | `const QStringList &` | A list of UTF-8 compatible strings, each expected to be a unique fragment of an airport name. The function attempts to resolve each entry in turn. |
| `codes` | `std::vector<IataCode> &` | Output vector that will receive the resolved `IataCode` entries. Codes are inserted in sorted order, and duplicates are avoided using `std::lower_bound`. The vector is modified in place. |

## Returns
`void` — The function does not return a value. It populates or augments the `codes` vector with unique IATA codes corresponding to fragments that were successfully resolved.

## Exceptions/Errors
- No exceptions are thrown.
- Invalid or ambiguous fragments (i.e., those that either do not exist in the name table or are not unique) are silently skipped.
- The caller must ensure that the output vector `codes` remains valid through the call (standard vector semantics apply).

## Examples

### Example 1: Resolving Multiple Fragments
```cpp
QStringList fragments{"Los Angeles Intl", "John F. Kennedy", "Dubai Intl"};
std::vector<IataCode> resolvedCodes;
iataCodeForUniqueFragment(fragments, resolvedCodes);

// resolvedCodes now contains the unique IATA codes for the provided fragments,
// e.g., {"JFK", "LAX", "DXB"} in sorted order without duplicates.
```

### Example 2: Handling Non-unique or Missing Fragments
```cpp
QStringList fragments{"Springfield", "Dubai Intl"};
std::vector<IataCode> resolvedCodes;
iataCodeForUniqueFragment(fragments, resolvedCodes);

// "Springfield" might match multiple airports, so it is skipped.
// resolvedCodes contains only the unique result for "Dubai Intl" (e.g., {"DXB"}).
```

### Example 3: Incrementally Building a Code List
```cpp
std::vector<IataCode> resolvedCodes;
iataCodeForUniqueFragment({"Chicago Midway"}, resolvedCodes);
iataCodeForUniqueFragment({"O'Hare Intl"}, resolvedCodes);

// resolvedCodes collects both "MDW" and "ORD" in sorted order without duplicates.
```

## Notes
- Each fragment resolution uses the overload `iataCodeForUniqueFragment(const QString &)`, which performs a binary search over a sorted string index of airport name fragments (`name1_string_index`). Accurate sorting and table management are prerequisites for reliable lookups.
- If `foundCode` is valid, the function uses `std::lower_bound` to maintain a sorted `codes` vector: insertion occurs only if the code is not already present, ensuring de-duplication with `O(log n)` comparisons.
- Silently ignores fragments that cannot be uniquely mapped; the final `codes` vector contains only confirmed matches.
- Fragments must be representable in UTF-8—QString conversion to UTF-8 is handled internally by the single-fragment lookup helper.
- This function is best suited for batch resolution scenarios where ordered, unique lists of IATA codes are needed from human-readable name fragments.

# iataCodeForNonUniqueFragments

# `iataCodeForNonUniqueFragments`

> Retrieves IATA airport codes that match a set of non‑unique name fragments by intersecting candidate sets for each fragment.

---

## Overview

The `iataCodeForNonUniqueFragments` function attempts to resolve airport IATA codes from a list of non‑unique name fragments (e.g., common city or airport name components). It looks up each fragment in an indexed string table, gathers all candidate IATA indices for that fragment, and then computes the intersection of those candidate sets. The resulting IATA codes are appended (in sorted order) to the output vector.

This method is typically used when a full airport name is ambiguous or not unique, but a combination of fragments (such as city and descriptor) can narrow down the possibilities.

---

## Signature

```cpp
static void iataCodeForNonUniqueFragments(
    const QStringList &fragments,
    std::vector<IataCode> &codes
);
```

---

## Parameters

| Name       | Type                        | Description                                                                                                                                                   |
|:-----------|:----------------------------|:--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `fragments`| `const QStringList &`       | A list of non‑unique name fragments to match against the airport name index (e.g., `{"New", "York"}`). Fragments are looked up in the global `nameN_string_index`. |
| `codes`    | `std::vector<IataCode> &`   | Output vector to which resolved IATA codes will be appended. **Note:** This function does **not** clear pre-existing entries in `codes`; callers should clear it if desired. |

---

## Returns

This function has a `void` return type. Its result is communicated by appending zero or more `IataCode` objects to the `codes` parameter. The resulting list is sorted in ascending order.

---

## Exceptions / Errors

- The function performs only lookups and intersections; it does **not** throw exceptions by design.
- If a fragment is not found in the `nameN_string_index`, that fragment is simply skipped.
- If no fragments can be matched successfully or the intersection becomes empty, `codes` remains (or becomes) empty.

---

## Examples

### Example 1: Simple city-name lookup

```cpp
#include <QStringList>
#include <vector>

// Suppose we are looking for IATA codes in the “Heathrow” fragment
QStringList fragments = { "Heathrow" };
std::vector<IataCode> codes;
codes.clear();

iataCodeForNonUniqueFragments(fragments, codes);

// After this call, codes should contain { "LHR" }
for (const auto &code : codes) {
    qDebug() << code; // prints "LHR"
}
```

### Example 2: Multi‑fragment intersection

```cpp
#include <QStringList>
#include <vector>

// Searching for possible airports matching both "New" and "York"
QStringList fragments = { "New", "York" };
std::vector<IataCode> codes;

// Clear any existing entries before calling
codes.clear();
iataCodeForNonUniqueFragments(fragments, codes);

// Possible output might include: "JFK", "LGA", "EWR" (if all exist in the tables)
qDebug() << "Possible IATA codes for New York:";
for (const auto &code : codes) {
    qDebug() << code;
}
```

---

## Notes

1. **Global Tables**  
   The function relies on the following global data structures (typically generated at build-time):
   - `nameN_string_table`: A raw character buffer of concatenated name fragments.
   - `nameN_string_index`: An array of `(offset, length, iataOffset, iataCount)` records sorted by fragment text.
   - `nameN_iata_table`: A flat table of IATA index entries.
   - `airport_table`: A flat table of airport records, from which `airport_table[idx].iataCode` is extracted.

2. **Search Algorithm**  
   - For each fragment, a binary search (`std::lower_bound`) over `nameN_string_index` locates the matching string.
   - If the fragment matches exactly in length and content, its associated IATA indices are collected into a `QSet<uint16_t>`.
   - The sets of candidates are intersected across fragments to narrow down to airports containing *all* fragments.

3. **Special Handling of “international”**  
   The term `"international"` is treated as a “weak” qualifier: if including it would eliminate all candidates, it is skipped rather than forcing an empty result.

4. **Output Ordering**  
   After computing the final set of unique IATA codes, the function:
   - Transforms each numeric index into its `IataCode` string.
   - Sorts the `codes` vector in ascending lexicographical order.

5. **Performance**  
   - Binary searches over the indexed string table yield **O(log N)** lookups per fragment.
   - Intersecting `QSet`s is typically **O(M)** where M is the smaller set of candidates.
   - Overall, the method is suitable for interactive use as long as the global tables remain memory-resident.

---

*End of Documentation*

# iataCodeForIataCodeFragment

```markdown
# Function: `iataCodeForIataCodeFragment`

---

## Overview

`iataCodeForIataCodeFragment` examines a list of text fragments (e.g. from a user‑supplied string split) and attempts to resolve exactly one valid IATA airport code from them. The function only considers three‑letter, all‑uppercase fragments. If exactly one such fragment matches an entry in the internal `airport_table` (via binary search) **and** it does not conflict with any airport name fragment (checked via `normalizeFragment` + `iataCodeForUniqueFragment`), that code is returned. Otherwise, an invalid/empty `IataCode` is returned to signal “no unambiguous code found.”

---

## Function Signature

```cpp
static IataCode iataCodeForIataCodeFragment(const QStringList &fragments);
```

---

## Parameters

| Name        | Type                    | Description                                                                                                              |
| :---------: | :---------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `fragments` | `const QStringList &`   | A list of string fragments (words or tokens) to scan for a valid three‑letter IATA code. Each item is checked in turn. |

---

## Return Value

| Type         | Description                                                                                                                        |
| :----------: | :--------------------------------------------------------------------------------------------------------------------------------- |
| `IataCode`   | The unique IATA code found (three uppercase letters) if exactly one valid, non‑conflicting code fragment exists.                   |
|              | Returns an empty/invalid `IataCode` (`{}`) if:                                                                                      |
|              | - No three‑letter uppercase fragment matches an IATA code in `airport_table`.                                                      |
|              | - More than one distinct valid code fragment is found.                                                                             |
|              | - A matching code fragment also corresponds to a unique airport name fragment that resolves to a **different** IATA code.        |

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- All lookups are performed safely; invalid conditions simply result in an empty `IataCode`.
- The caller must ensure that the global or static `airport_table` and related indices remain valid and sorted for binary searches.

---

## Examples

### Example 1: Single Valid Code Fragment

```cpp
#include <QStringList>
#include <QDebug>
// assume the function and IataCode are in scope

int main() {
    QStringList fragments = { "Departing", "from", "LAX", "at", "06:00" };
    IataCode code = iataCodeForIataCodeFragment(fragments);

    if (code.isValid()) {
        qDebug() << "Resolved IATA code:" << code;  // Output: "LAX"
    } else {
        qDebug() << "No unique IATA code found.";
    }
}
```

### Example 2: Conflicting Code Fragments → No Result

```cpp
#include <QStringList>
#include <QDebug>

int main() {
    // Two different valid codes in the same list →
    // this is considered ambiguous and returns empty.
    QStringList fragments = { "The", "flights", "are", "to", "LAX", "and", "NYC" };
    IataCode code = iataCodeForIataCodeFragment(fragments);

    qDebug() << "Resulting code valid?" << code.isValid();  // Output: false
}
```

### Example 3: Name‐Fragment Conflict → No Result

```cpp
#include <QStringList>
#include <QDebug>

int main() {
    // Suppose "INT" is a valid IATA fragment for airport "XYZ",
    // but normalizeFragment("INT") → "international", which uniquely
    // maps to some other IATA code via iataCodeForUniqueFragment.
    QStringList fragments = { "INT" };
    IataCode code = iataCodeForIataCodeFragment(fragments);

    // Because the same fragment also uniquely resolves to a different
    // airport name code, this is a conflict → returns invalid.
    qDebug() << "Conflict with name fragment?" << !code.isValid();  // true
}
```

---

## Notes

1. **Fragment Filtering**  
   - Only fragments of **exactly** length 3 and consisting of **all uppercase** characters (`A`–`Z`) are considered potential IATA codes.

2. **Binary Search**  
   - Uses `std::lower_bound` over a sorted `airport_table[]` to check membership in **O(log N)** time.  
   - `airport_table` must be sorted by its `.iataCode` member for correct behavior.

3. **Single‐Code Enforcement**  
   - If more than one distinct code fragment is found, the function bails out immediately with an empty result.

4. **Name‐Fragment Conflict Check**  
   - After identifying a code fragment, the same raw fragment is passed through `normalizeFragment()` and `iataCodeForUniqueFragment()`.  
   - If that normalized fragment also resolves (uniquely) to an **different** IATA code, the result is deemed ambiguous and cleared.

5. **Dependencies**  
   - **`normalizeFragment(const QString &)`**: canonicalizes a text fragment (e.g. lowercases, trims, expands “intl” → “international”).  
   - **`iataCodeForUniqueFragment(const QString &)`**: binary‐searches a name‐prefix table to map a unique airport name fragment → IATA code or empty if ambiguous.

6. **Thread Safety**  
   - Read‐only access to `airport_table` and name‐prefix indices is thread‐safe as long as no concurrent writes occur.

---

*End of `iataCodeForIataCodeFragment` documentation.*
```


# iataCodeForNameFragments

```markdown
# `iataCodeForNameFragments`

```cpp
static void iataCodeForNameFragments(
    const QStringList &fragments,
    std::vector<IataCode> &codes
);
```

## Overview

`iataCodeForNameFragments` resolves a sequence of airport name fragments into one or more IATA codes. It performs a two‑step lookup:

1. **Unique‑fragment lookup** via `iataCodeForUniqueFragment`.  
   If the combined fragments uniquely identify a single airport, that code is returned immediately.
2. **Non‑unique‑fragment intersection** via `iataCodeForNonUniqueFragments`.  
   Otherwise, each fragment is looked up individually and the resulting candidate sets are intersected to find airports containing *all* fragments.

The final set of matching IATA codes (if any) is appended to the output vector in lexicographical order.

---

## Parameters

| Name        | Type                      | Description                                                                                                                                                   |
| :---------- | :------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `fragments` | `const QStringList &`     | A list of airport name fragments (for example, `{"New", "York"}` or `{"Los", "Angeles", "Intl"}`). Fragments must exactly match entries in the precomputed name tables. |
| `codes`     | `std::vector<IataCode> &` | Output vector to which resolved IATA codes will be appended. **Note:** This function does **not** clear any existing entries in `codes`; callers should call `codes.clear()` if a fresh result set is required. |

---

## Return Value

`void` – the function appends zero or more `IataCode` entries to the `codes` parameter. An empty `codes` vector indicates that no match could be found.

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- Lookup failures (no fragments matched or ambiguous results) simply result in an empty or unchanged `codes` vector.
- Providing an empty `fragments` list yields no codes (no error).

---

## Examples

### Example 1: Unique fragment lookup

```cpp
QStringList fragments = { "LAX" };
std::vector<IataCode> codes;
codes.clear();

iataCodeForNameFragments(fragments, codes);
// codes == { "LAX" }
if (!codes.empty()) {
    qDebug() << "Resolved IATA code:" << codes[0];  // prints "LAX"
}
```

### Example 2: Multi‑fragment lookup (fallback to intersection)

```cpp
QStringList fragments = { "New", "York" };
std::vector<IataCode> codes;
codes.clear();

iataCodeForNameFragments(fragments, codes);
// Possible output: { "EWR", "JFK", "LGA" }
qDebug() << "Possible IATA codes for New York:";
for (const auto &code : codes) {
    qDebug() << code;
}
```

### Example 3: “International” as a weak qualifier

```cpp
QStringList fragments = { "Tokyo", "International" };
std::vector<IataCode> codes;
codes.clear();

iataCodeForNameFragments(fragments, codes);
// If including "International" would eliminate all matches, it is skipped internally.
// codes might still contain { "HND", "NRT" }.
for (const auto &code : codes) {
    qDebug() << code;
}
```

---

## Notes

- **Delegation**  
  - Calls `iataCodeForUniqueFragment` first.  
  - If that yields at least one code, returns immediately.  
  - Otherwise, calls `iataCodeForNonUniqueFragments`.

- **Output Vector**  
  - `codes` is *appended* to; it is not cleared by this function.  
  - Callers should `codes.clear()` before invoking if they require a fresh result set.

- **Global Index Tables**  
  Relies on build‑time generated tables:
  - `name1_string_index` / `name1_string_table` for unique‑fragment lookups.
  - `nameN_string_index` / `nameN_string_table`, `nameN_iata_table` for non‑unique lookups.
  - `airport_table` for translating numeric indices into `IataCode`.

- **Performance**  
  - Unique lookup: O(log N) via binary search.  
  - Non‑unique lookup: O(F × log N + M) where F = number of fragments and M = cost of intersecting small candidate sets.

- **Case & Exact Matching**  
  Fragments must exactly match (including case and accents) entries in the precomputed indices. Partial or non‑exact matches will not resolve in the unique‑fragment step but may still contribute to the intersection in the non‑unique step.

---
```


# splitToFragments

# `splitToFragments`

Splits an airport name into its constituent textual fragments (tokens). This utility function leverages the internal `AirportNameTokenizer` to break a string view of an airport’s name into a `QStringList` of meaningful substrings—typically words, abbreviations, or sub‑segments—for purposes such as indexing, searching, or display.

---

## Declaration

```cpp
static QStringList splitToFragments(QStringView name);
```

---

## Overview

`splitToFragments` takes a read‐only view (`QStringView`) of an airport name, feeds it into an `AirportNameTokenizer`, and returns a `QStringList` containing all extracted fragments in their original order. It is most commonly used when you need to normalize, index, or search airport names word by word (or token by token).

---

## Parameters

| Name | Type         | Description                                                        |
|:----:|:-------------|:-------------------------------------------------------------------|
| name | `QStringView`| A view of the full airport name (e.g. `"John F. Kennedy Intl."`).  |

---

## Return Value

| Type           | Description                                                                                                                                 |
|:--------------:|:--------------------------------------------------------------------------------------------------------------------------------------------|
| `QStringList`  | A list of fragments (tokens) extracted from `name`. If the input is empty or contains only separators (spaces, punctuation), an empty list is returned. |

---

## Exceptions / Error Handling

- This function does **not** throw any user‑defined exceptions.
- Internally, `AirportNameTokenizer` may allocate memory; in out‑of‑memory conditions, a `std::bad_alloc` might propagate.
- Passing an empty `QStringView` will simply yield an empty `QStringList`.

---

## Examples

### Example 1: Splitting a Standard Airport Name

```cpp
#include <QStringList>
#include <QStringView>
#include <QDebug>

// e.g. "San Francisco International Airport"
auto fragments = splitToFragments(QStringView("San Francisco International Airport"));
qDebug() << fragments;
// Output: ("San", "Francisco", "International", "Airport")
```

### Example 2: Handling Punctuation & Abbreviations

```cpp
#include <QStringList>
#include <QStringView>
#include <QDebug>

// e.g. "John F. Kennedy Intl."
auto fragments = splitToFragments(QStringView("John F. Kennedy Intl."));
qDebug() << fragments;
// Output: ("John", "F.", "Kennedy", "Intl.")
```

---

## Notes

1. **Implementation Detail**  
   Internally, this function constructs an `AirportNameTokenizer` using the provided `name`. The actual logic for determining token boundaries (whitespace, hyphens, periods, etc.) lives in that tokenizer.  

2. **Performance Considerations**  
   - Using `QStringView` for the input avoids unnecessary copies of the original string.  
   - The returned `QStringList` does allocate new `QString` instances for each fragment. If you are calling this in a performance‑critical loop, consider caching or reusing the output container where possible.

3. **Thread Safety**  
   Each call to `splitToFragments` creates its own local `AirportNameTokenizer`. There is no shared mutable state; thus, the function is thread‑safe provided that Qt’s internal Unicode handling is also thread‑safe in your build/configuration.

4. **Edge Cases**  
   - If `name` consists solely of spaces or punctuation, the result is an empty list.  
   - Any leading/trailing separators are simply ignored.  

---

*End of documentation for `splitToFragments`.*

# tokenizer

```markdown
# tokenizer

> **Signature**
> ```cpp
> AirportNameTokenizer tokenizer(const std::string& name);
> ```

## Overview
The `tokenizer` function (i.e. the `AirportNameTokenizer` constructor) initializes an airport‐name tokenizer for a given airport name string. Once constructed, the returned `AirportNameTokenizer` instance can be used to iterate over or extract the individual “tokens” (words or identifiers) that make up the airport’s official name. This is particularly useful for indexing, searching, or normalizing airport names in applications such as flight lookups, mapping services, or data parsers.

## Parameters

| Name   | Type                   | Description                                                       |
|:-------|:-----------------------|:------------------------------------------------------------------|
| `name` | `const std::string&`   | The full official name of the airport to be tokenized.            |

## Returns
- **Type:** `AirportNameTokenizer`  
- **Description:** A freshly constructed tokenizer object, pre‑loaded with the sequence of tokens derived from `name`. Use its iteration or member‐access methods to retrieve each token in order.

## Exceptions / Errors
| Exception Type        | Condition                                                                 |
|:----------------------|:--------------------------------------------------------------------------|
| `std::invalid_argument` | Thrown if `name` is empty or consists only of whitespace characters.     |
| `std::runtime_error`    | Thrown on catastrophic failures (e.g., internal memory allocation error). |

> **Note:** If you are certain your input `name` is non-empty and well-formed, you can safely assume that only standard runtime failures might occur.

## Examples

### Example 1: Basic Token Iteration
```cpp
#include <iostream>
#include "AirportNameTokenizer.h"

int main() {
    std::string airportName = "John F. Kennedy International Airport";
    AirportNameTokenizer tokenizer(airportName);

    std::cout << "Tokens for \"" << airportName << "\":" << std::endl;
    for (const auto& token : tokenizer) {
        std::cout << "  - " << token << std::endl;
    }

    return 0;
}
```
**Expected output:**
```
Tokens for "John F. Kennedy International Airport":
  - John
  - F
  - Kennedy
  - International
  - Airport
```

### Example 2: Collecting Tokens into a Vector
```cpp
#include <vector>
#include <string>
#include "AirportNameTokenizer.h"

std::vector<std::string> extractTokens(const std::string& name) {
    std::vector<std::string> result;
    AirportNameTokenizer tokenizer(name);
    while (tokenizer.hasNext()) {
        result.push_back(tokenizer.next());
    }
    return result;
}

int main() {
    auto tokens = extractTokens("St. John's–Downtown Airport");
    // tokens == { "St", "John", "s", "Downtown", "Airport" }
}
```

## Notes
- **Tokenization Rules:**  
  - Splits on whitespace, punctuation (e.g., periods, commas), and common delimiters (e.g., hyphens).  
  - Preserves alphanumeric substrings.  
  - Drops purely punctuation fragments.
- **Case Sensitivity:**  
  - By default, tokens preserve the original casing. You may normalize (e.g., to lower case) after extraction if needed.
- **Performance:**  
  - Performs a single‐pass scan in O(N) time (where N is the length of `name`), with minimal additional memory overhead for token buffers.
- **Thread Safety:**  
  - Each `AirportNameTokenizer` instance is independent and can be used concurrently in different threads. Do not share the same instance across threads without proper synchronization.
- **Locale Considerations:**  
  - The current implementation uses the classic “C” locale for character classification. If your application needs locale‐specific rules (e.g., UTF‑8 diacritics), you should preprocess the string accordingly or extend the tokenizer.

---

*End of documentation for `tokenizer` (AirportNameTokenizer constructor).*
```

# iataCodesFromName

# `iataCodesFromName`

---

## Overview

`iataCodesFromName` attempts to resolve one or more valid IATA airport codes from an (often user-provided) airport name string. It tokenizes the input name, normalizes each fragment, performs multiple lookup passes (including transliterations and heuristic trimming), and returns the best matching codes. The function is robust to localized spellings, common abbreviations (e.g., `Intl.`), terminal suffixes, and even cases where the user already supplied the IATA code as part of the name.

---

## Function Signature

```cpp
std::vector<KnowledgeDb::IataCode> KnowledgeDb::iataCodesFromName(QStringView name);
```

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `name` | `QStringView` | A view of the input airport name. This may include words, abbreviations, punctuation, or an embedded IATA code. The string is tokenized into fragments for lookup. |

---

## Returns

| Type | Description |
| --- | --- |
| `std::vector<IataCode>` | A vector of candidate IATA codes resolved from the name. It may contain zero, one, or multiple entries depending on how many airports share the provided fragments. The vector is returned in lexicographical order of the matching codes. |

---

## Exceptions / Errors

- The function does **not** throw C++ exceptions.
- Failure to resolve any code simply returns an empty vector.
- Out-of-memory situations would originate from standard Qt/STD allocations (e.g., `QStringList`, `std::vector`), but no runtime checks are performed here.
- Calling with an empty or whitespace-only `name` yields an empty list of fragments and thus no codes.

---

## Examples

### Example 1: Common Airport Name

```cpp
auto codes = knowledgeDb.iataCodesFromName(QStringView("John F. Kennedy International"));
```

- `splitToFragments` → `{"John", "F.", "Kennedy", "International"}`
- Normalization and unique/non-unique lookup resolve to `{ "JFK" }` among candidates.
- Even though “International” is a weak qualifier, it is normalized to “international” and does not obscure the match.

### Example 2: Name Containing Transliteration-affected Fragments

```cpp
auto codes = knowledgeDb.iataCodesFromName(QStringView("Muenchen Flughafen"));
```

- Initial fragments: `{"Muenchen", "Flughafen"}`
- Normalization may yield `{"muenchen", "flughafen"}`. First lookup might fail.
- `applyTransliterations` converts `muenchen` → `munchen`, improving the chances of matching `MUC`.
- The function returns `{ "MUC" }` after the transliteration-assisted lookup.

### Example 3: User Already Provides IATA Code within Name

```cpp
auto codes = knowledgeDb.iataCodesFromName(QStringView("Flight to LAX Terminal"));
```

- Tokenization yields `{"Flight", "to", "LAX", "Terminal"}`.
- `iataCodeForIataCodeFragment` detects `LAX` and confirms it matches a resolved airport (through `normalizeFragment`/`iataCodeForUniqueFragment`).
- The function returns `{ "LAX" }` even if other lookup stages produced longer candidate lists.

---

## Notes

1. **Multi-pass Lookup Strategy**
   - The function first normalizes fragments via `normalizeFragment` and queries `iataCodeForNameFragments`. This handles most straightforward name lookups.
   - It then applies `applyTransliterations` to collapse digraphs (e.g., `ae` → `a`) and runs the lookup again. If the transliterated pass yields fewer candidates (indicating a better match), those replace the original set.

2. **IATA Code Detection**
   - After name-based lookups, the raw fragments are scanned for a literal three-letter IATA code via `iataCodeForIataCodeFragment`.
   - If such a code exists in the fragment list and also matches one of the resolved candidates, the function short-circuits and returns only that code. This handles cases where the user appended the code as disambiguation.

3. **Terminal Trimming Heuristic**
   - If a fragment list contains the literal token `terminal` after normalization, everything from `terminal` onward is trimmed, and the lookup is re-run.
   - This prevents misleading suffixes (e.g., “Changi Terminal 3”) from polluting the search keys.

4. **Result Selection Policy**
   - At each lookup phase, the function keeps the smallest candidate set (measured by vector size), preferring more precise matches.
   - Empty candidate lists never override non-empty ones.

5. **Normalization Dependencies**
   - Relies on `splitToFragments`, `normalizeFragment`, `applyTransliterations`, `iataCodeForNameFragments`, and `iataCodeForIataCodeFragment`.
   - The underlying tables (`airport_table`, name indices) must be properly initialized and contain canonical entries.

6. **Thread Safety**
   - Reads from shared tables are inherently safe provided those tables are not modified concurrently. Local containers (e.g., `QStringList`, `std::vector`) are confined to the function’s stack and heap allocations.

---

*End of `iataCodesFromName` documentation.*