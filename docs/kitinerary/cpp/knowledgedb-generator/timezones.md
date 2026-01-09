# Timezones

# Timezones::Timezones() Constructor

```cpp
Timezones::Timezones();
```

---

## Overview

The `Timezones` constructor initializes the internal time‐zone database by loading and parsing the IANA `zone.tab` file (by default located at `/usr/share/zoneinfo/zone.tab`). During construction, it builds:

- **`m_zones`**: A sorted list of all valid time‐zone identifiers.
- **`m_countryZones`**: A mapping from ISO 3166 country codes (e.g., “US”, “DE”) to their respective time‐zone identifiers.
- **`m_countryForZone`**: A reverse mapping of time‐zone identifiers to a *single* country code, or an empty string if ambiguous or disputed.
- **`m_zoneOffsets`**: An index of byte‐offsets for each zone name (to facilitate compact storage or binary‐search lookup).

Additionally, the constructor applies several manual overrides to:
- Remove non‑official or patched zones (e.g., `Asia/Beijing` on openSUSE).
- Enforce de‑facto single time‑zone countries (e.g., “CN” → `Asia/Shanghai`).
- Mark certain zones (e.g., `Asia/Bangkok`, `Europe/Simferopol`) as having no unique country.

---

## Parameters

This constructor takes **no** parameters.

---

## Return Value

This is a constructor; it does **not** return a value.

---

## Errors & Exceptions

| Condition                                          | Action                                                                                 |
| -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Unable to open `/usr/share/zoneinfo/zone.tab` file | Logs a critical error via `qCritical()` and calls `exit(1)` to terminate the process. |
| Malformed lines in `zone.tab`                      | Silently ignores lines that are comments or do not split into at least 3 columns.     |

---

## Usage Examples

Below are two practical examples demonstrating how to use the `Timezones` class.  
> **Note**: The public API methods (`allZones()`, `zonesForCountry()`, `countryForZone()`) are assumed to exist for illustration purposes.

---

### Example 1: List All Available Time Zones

```cpp
#include <iostream>
#include "Timezones.h"

int main()
{
    // Constructing this object loads and parses zone.tab.
    Timezones tz;

    // Assume allZones() returns a std::vector<QByteArray> of zone names.
    const auto allZones = tz.allZones();
    std::cout << "Available Time Zones:\n";
    for (const auto &zone : allZones) {
        std::cout << "  - " << zone.constData() << "\n";
    }

    return 0;
}
```

**Expected Output (truncated)**:
```
Available Time Zones:
  - Africa/Abidjan
  - Africa/Accra
  - Africa/Addis_Ababa
  - ...
  - Europe/London
  - Europe/Paris
  - ...
```

---

### Example 2: Query Time Zones by Country and Zone-to-Country Lookup

```cpp
#include <iostream>
#include "Timezones.h"

int main()
{
    Timezones tz;

    // Get all zones for Germany (DE); manual override ensures only Europe/Berlin.
    const auto deZones = tz.zonesForCountry("DE");
    std::cout << "Germany (DE) uses:\n";
    for (const auto &zone : deZones) {
        std::cout << "  * " << zone.constData() << "\n";
    }

    // Check the unique country code for a given zone.
    const QString countryCode = tz.countryForZone("Asia/Bangkok");
    if (countryCode.isEmpty()) {
        std::cout << "Asia/Bangkok is shared or disputed.\n";
    } else {
        std::cout << "Asia/Bangkok belongs to: " << countryCode.toStdString() << "\n";
    }

    return 0;
}
```

**Possible Output**:
```
Germany (DE) uses:
  * Europe/Berlin

Asia/Bangkok is shared or disputed.
```

---

## Implementation Notes

1. **Parsing `zone.tab`**  
   - Lines beginning with `#` are skipped.  
   - Remaining lines are split on tabs (`\t`), expecting at least three columns:
     1. **Country codes** (comma-separated ISO 3166)
     2. **Coordinates** (ignored here)
     3. **Time‐zone identifier** (e.g., `America/New_York`)

2. **Populating Data Structures**  
   - **`m_zones`**: Stores every parsed time‐zone; later sorted for binary search or enumeration.  
   - **`m_countryZones`**: Maps each ISO 3166 code to a list of zones.  
   - **`m_countryForZone`**:  
     - If a zone maps to exactly one country, stores that country code.  
     - If a zone appears under multiple country codes, stores an empty string to denote ambiguity.

3. **Manual Overrides**  
   - **Removal**: `removeZone("Asia/Beijing")` to eliminate non‑official entries.  
   - **Single‑zone countries**: Forces China, Argentina, Cyprus, Germany, Malaysia to their main zones.  
   - **Disputed/shared zones**: Clears the country assignment for `Asia/Bangkok` and `Europe/Simferopol`.

4. **Offset Index (`m_zoneOffsets`)**  
   - After sorting `m_zones`, each zone’s byte-offset within a contiguous buffer (including trailing null) is recorded in `m_zoneOffsets`.  
   - This design supports compact storage (e.g., embedding all zone names in a C‑string table) and fast lookup.

5. **Error Handling**  
   - Failing to open the `zone.tab` file is considered a fatal condition: the process logs an error and aborts via `exit(1)`.  
   - For library contexts, consider refactoring to throw an exception rather than calling `exit()`.

---

*End of documentation for `Timezones::Timezones()`*

# offset

# `offset`

## Overview
Retrieves the stored offset for a given timezone identifier by performing a binary search on the internally maintained list of zone names. If the timezone exists, the associated offset value is returned; otherwise, a sentinel value indicating “not found” is provided.

## Parameters
- `const QByteArray& tz`  
  A UTF-8 encoded timezone identifier to look up. This should match one of the entries stored in the `m_zones` container.

## Returns
- `uint16_t`  
  Returns the offset value corresponding to the requested timezone. If the timezone is not found, `std::numeric_limits<uint16_t>::max()` is returned as a sentinel value to indicate “not found.”

## Exceptions/Errors
- The method does not throw exceptions on its own.  
- It assumes that `m_zones` is sorted in ascending order. If this invariant is violated, the result may be incorrect.

## Examples

```cpp
Timezones tz;
// Assume m_zones contains ["America/New_York", "Europe/London"] etc.
uint16_t nyOffset = tz.offset("America/New_York");
if (nyOffset != std::numeric_limits<uint16_t>::max()) {
    qDebug() << "Offset for New York:" << nyOffset;
}
```

```cpp
Timezones tz;
uint16_t unknown = tz.offset("Mars/Phobos");
if (unknown == std::numeric_limits<uint16_t>::max()) {
    qWarning() << "Timezone not found";
}
```

## Notes
- The method uses `std::lower_bound` to perform an efficient binary search, so the `m_zones` vector must remain sorted at all times.
- Lookups are case-sensitive and must match exactly the stored `QByteArray` values.
- The returned `uint16_t` value may represent minutes, seconds, or another unit depending on how offsets are represented elsewhere in the class; consult the broader `Timezones` class for full semantics.
- A sentinel maximum value is used instead of exceptions to keep the interface lightweight for high-performance or embedded contexts.

# setCountryForZone

# `Timezones::setCountryForZone`

---

## Overview

The `setCountryForZone` method updates the country code associated with an existing time‐zone entry in the `Timezones` manager. If the specified time‐zone key is found in the internal mapping (`m_countryForZone`), its associated country string is replaced with the new value. Otherwise, the method exits silently without modifying the map.

---

## Declaration

```cpp
void Timezones::setCountryForZone(const QByteArray &tz, const QString &country);
```

---

## Parameters

| Name     | Type               | Description                                                                                       |
|:---------|:-------------------|:--------------------------------------------------------------------------------------------------|
| `tz`     | `QByteArray const&` | The identifier for the time‐zone (e.g., `"Europe/London"`). Must match an existing key in `m_countryForZone`. |
| `country`| `QString const&`    | The new country code or name to associate with the given time‐zone (e.g., `"GB"` or `"United Kingdom"`).       |

---

## Returns

| Return Type | Description                                                                                                         |
|:------------|:--------------------------------------------------------------------------------------------------------------------|
| `void`      | This function does not return a value. If the time‐zone key is not found, the function simply returns without action. |

---

## Exceptions / Errors

- This method does **not** throw exceptions.
- If `tz` is not present in the `m_countryForZone` map, the method silently returns and **does not** insert a new entry.

---

## Examples

### Example 1: Updating an existing time‐zone entry

```cpp
#include <QByteArray>
#include <QString>
#include <QMap>

// (Imagine Timezones wraps this QMap internally)
QMap<QByteArray, QString> m_countryForZone;
m_countryForZone.insert("Europe/London", "GB");

// Update the country code for "Europe/London"
Timezones tzMgr;
tzMgr.m_countryForZone = m_countryForZone;  // assume direct access for illustration
tzMgr.setCountryForZone("Europe/London", "United Kingdom");

// Verify the update
Q_ASSERT(tzMgr.m_countryForZone.value("Europe/London") == "United Kingdom");
```

### Example 2: Attempting to set a country on a non‐existent time‐zone

```cpp
Timezones tzMgr;
// The internal map does NOT contain "Asia/Tokyo"
tzMgr.setCountryForZone("Asia/Tokyo", "JP");

// Since "Asia/Tokyo" isn’t present, nothing happens, and no new entry is created:
Q_ASSERT(!tzMgr.m_countryForZone.contains("Asia/Tokyo"));
```

---

## Notes

- **Internal Storage**:  
  `m_countryForZone` is typically a `QMap<QByteArray, QString>` (or similar associative container) mapping time‐zone IDs (as raw byte arrays) to country identifiers.
  
- **Complexity**:  
  Lookup and update run in _O(log n)_ time for a `QMap`, or _O(1)_ average time for a hash‑based container (e.g., `QHash`).

- **Thread Safety**:  
  This method is **not** thread‑safe on its own. Concurrent access to `m_countryForZone` should be protected by appropriate synchronization (e.g., a `QMutex`) if used in a multi‑threaded context.

- **Silent Failure**:  
  No exception or error code is produced when the key is absent. This design prevents accidental insertions and enforces that callers must ensure the zone exists before attempting an update.

- **Unicode & Encoding**:  
  `QByteArray` is used for the zone key to allow exact‐match comparisons (e.g., UTF‑8 or ASCII). Ensure your zone identifiers are encoded correctly before passing them to this function.

# removeZone

```markdown
# `Timezones::removeZone`

```cpp
void Timezones::removeZone(const QByteArray &tz);
```

---

## Overview

`removeZone` unregisters a given time‑zone identifier from the `Timezones` manager. In addition to removing the zone from the master list, it also cleans up any related mappings:

- Erases the zone from the internal vector of zones (`m_zones`).
- Removes the zone‑to‑country lookup entry (`m_countryForZone`).
- Removes the zone from each country’s zone list in the mapping (`m_countryZones`).

This ensures that once a zone is removed, there are no lingering references in any of the internal data structures.

---

## Parameters

| Name | Type                     | Description                                                  |
|:----:|:-------------------------|:-------------------------------------------------------------|
| tz   | `const QByteArray &`     | The time‑zone identifier to remove (e.g. `"Europe/London"`). |

---

## Returns

**Return Type:** `void`

This function does not return a value.

---

## Exceptions / Errors

- **Exception Safety:** This method is exception‑safe and does not throw under normal operation.
- **Non‑existent Zones:** If `tz` is not present in the internal lists/maps, the call becomes a no‑op (no change, no error).

---

## Examples

### Example 1: Removing an Existing Zone

```cpp
#include "Timezones.h"

// Suppose we have a Timezones manager and we have already added some zones:
Timezones tzMgr;
tzMgr.addZone("Europe/London");
tzMgr.addZone("America/New_York");

// Verify presence
assert(std::find(tzMgr.zones().begin(), tzMgr.zones().end(),
                 QByteArray("Europe/London")) != tzMgr.zones().end());

// Remove the zone and confirm cleanup
tzMgr.removeZone("Europe/London");

// "Europe/London" no longer appears in the master list
assert(std::find(tzMgr.zones().begin(), tzMgr.zones().end(),
                 QByteArray("Europe/London")) == tzMgr.zones().end());
// Also, any country–zone mappings for "Europe/London" have been erased.
```

### Example 2: Attempting to Remove a Non‑existent Zone

```cpp
#include "Timezones.h"

Timezones tzMgr;
tzMgr.addZone("Asia/Tokyo");

// Attempt to remove a zone not in the manager — this is simply a no‑op
tzMgr.removeZone("America/Los_Angeles");

// The existing "Asia/Tokyo" entry remains unaffected
assert(tzMgr.zones().size() == 1);
assert(tzMgr.zones().front() == QByteArray("Asia/Tokyo"));
```

---

## Notes

- **Remove‑Erase Idiom:** Internally, the function uses the standard remove‑erase pattern on `m_zones` and on each country’s zone vector to efficiently delete matching entries.
- **Data Structures:**
  - `m_zones` — `std::vector<QByteArray>`: master list of all registered zones.
  - `m_countryForZone` — map from `QByteArray` (zone) to `QByteArray` (country).
  - `m_countryZones` — map from `QByteArray` (country) to `std::vector<QByteArray>` (zones).
- **Time Complexity:** \(O(n + m)\), where
  - \(n\) = total number of zones in `m_zones`,
  - \(m\) = sum of sizes of all per‑country zone lists in `m_countryZones`.
- **Thread Safety:** Not inherently thread‑safe. If used concurrently from multiple threads, external synchronization is required.

---
```