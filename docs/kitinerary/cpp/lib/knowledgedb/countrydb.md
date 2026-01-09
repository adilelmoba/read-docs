# countryForId

# `countryForId`

Retrieve a `Country` record by its unique identifier (`CountryId`). Uses a binary search over a sorted internal country table to provide fast lookup.

---

## Overview

The `countryForId` method searches the internal, sorted `country_table` for an entry whose `id` matches the supplied `CountryId`. If a match is found, the corresponding `Country` object is returned; otherwise, a sentinel “unknown” `Country` is returned.

---

## Function Signature

```cpp
Country KnowledgeDb::countryForId(CountryId id);
```

---

## Parameters

| Name | Type        | Description                                                 |
|:----:|:-----------:|:------------------------------------------------------------|
| `id` | `CountryId` | The unique identifier of the country to look up.            |

---

## Returns

**Type:** `Country`

- Returns the `Country` object whose `id` equals the input `CountryId`.
- If no matching entry is found, returns a sentinel `Country` with:
  ```cpp
  Country{
    CountryId{},        // default/invalid country ID
    DrivingSide::Unknown,
    Unknown             // e.g., Unknown region or name placeholder
  }
  ```

---

## Exceptions / Errors

- **No exceptions thrown**.  
- **Precondition**: The internal `country_table` **must** be sorted in ascending order by `Country::id`. Violation of this precondition leads to undefined behavior when using `std::lower_bound`.

---

## Complexity

- **Time Complexity**: O(log N), where N is the number of entries in `country_table`.
- **Space Complexity**: O(1) extra space.

---

## Examples

Below are two practical usage examples. They assume that `KnowledgeDb` is instantiated or its method is available in a static context.

### Example 1: Lookup of a Known Country

```cpp
#include <iostream>
// Assume the necessary headers for KnowledgeDb, Country, CountryId, DrivingSide, etc.

int main() {
    KnowledgeDb db;
    CountryId usaId = /* e.g. */ 840; // ISO-3166 numeric code for United States

    Country usa = db.countryForId(usaId);
    if (usa.id == usaId) {
        std::cout << "Found country: " << usa.name
                  << " (Driving side: " << to_string(usa.drivingSide) << ")\n";
    } else {
        std::cout << "Country with ID " << usaId << " not found.\n";
    }
    return 0;
}
```

**Expected Output**:
```
Found country: United States of America (Driving side: Right)
```

### Example 2: Lookup of an Unknown / Missing Country

```cpp
#include <iostream>

int main() {
    KnowledgeDb db;
    CountryId invalidId = 9999; // Assume this ID is not in the table

    Country result = db.countryForId(invalidId);
    if (result.id == CountryId{}) {
        std::cout << "No country matches ID " << invalidId << ".\n";
    } else {
        std::cout << "Country: " << result.name << "\n";
    }
    return 0;
}
```

**Expected Output**:
```
No country matches ID 9999.
```

---

## Notes

- **Sentinel Value**: Returning a default-constructed `Country` (with `CountryId{}`, `DrivingSide::Unknown`, and `Unknown` region/name) allows callers to detect “not found” cases without throwing exceptions.
- **Sorted Table Requirement**: Since `std::lower_bound` is used, it is critical that `country_table` remains sorted by `Country::id`. Any insertion or removal must preserve sorting.
- **Thread Safety**: If `country_table` is modified concurrently, external synchronization is required.
- **Extension Point**: You may customize the “unknown” sentinel (e.g., change the `name` or add logging) to better fit application needs.
- **Alternative Designs**:  
  - Returning an `std::optional<Country>` instead of a sentinel object.  
  - Throwing an exception on lookup failure if “not found” is considered an error.

---

*End of documentation.*

# incompatiblePowerPlugs

```markdown
# `incompatiblePowerPlugs`

## Overview
The `incompatiblePowerPlugs` function determines which plugs within a provided set cannot be safely inserted into any of the available sockets. It consults the internal `power_plug_compat_map`, which defines compatibility relationships between plug types and socket types, and returns the subset of plugs that lack a matching socket.

This is useful in configuration or validation routines that need to ensure every planned connection is supported by the target power infrastructure before deployment.

## Parameters

| Name      | Type            | Description |
|-----------|-----------------|-------------|
| `plugs`   | `PowerPlugTypes` | Bitmask representing one or more plug types that need to be checked for compatibility. Each bit corresponds to a specific plug type as defined by the `PowerPlugTypes` enumeration or bitfield. |
| `sockets` | `PowerPlugTypes` | Bitmask of available socket types. Each bit represents a socket type that a plug might be inserted into. |

## Returns

| Type | Description |
|------|-------------|
| `PowerPlugTypes` | Returns a bitmask containing every plug from `plugs` that does **not** have a compatible socket in `sockets`. If all plugs are compatible, the result will be an empty bitmask (no bits set). |

## Exceptions/Errors

- This function does not throw exceptions and assumes that `power_plug_compat_map` is properly initialized.
- Any invalid plug or socket values rely on the caller’s validation; the function only performs bitwise checks based on the map.

## Examples

### Example 1: Validating a Single Plug Against Multiple Sockets
```cpp
PowerPlugTypes requestedPlugs = PowerPlugTypes::TypeA;
PowerPlugTypes availableSockets = PowerPlugTypes::TypeC | PowerPlugTypes::TypeD;
PowerPlugTypes incompatible = knowledgeDb.incompatiblePowerPlugs(requestedPlugs, availableSockets);
// If TypeA is compatible only with TypeB and TypeC, then incompatible == 0 (TypeA compatible via TypeC)
```

### Example 2: Detecting Multiple Incompatible Plugs
```cpp
PowerPlugTypes requestedPlugs = PowerPlugTypes::TypeA | PowerPlugTypes::TypeE;
PowerPlugTypes availableSockets = PowerPlugTypes::TypeB;
PowerPlugTypes incompatible = knowledgeDb.incompatiblePowerPlugs(requestedPlugs, availableSockets);
// Assume TypeA requires TypeB/TypeC and TypeE requires TypeD.
// Result: incompatible == PowerPlugTypes::TypeE (only TypeE lacks a compatible socket)
```

## Notes
- The function iterates over `power_plug_compat_map`, which should contain records linking specific plug types (`map.plug`) to allowed socket types (`map.sockets`).
- Bitwise AND (`&`) operations ensure only relevant bits are inspected (the plug types requested and the sockets provided).
- If a plug type is present in `plugs` but none of its compatible sockets are present in `sockets`, that plug type’s bit is added to the returned `failPlugs` bitmask using a bitwise OR (`|=`).
- The function assumes non-zero bit masks and ignores plug types that are not in the compatibility map.
- This method is deterministic and does not mutate the provided inputs; it only inspects the map and the input bitmasks.
```

# incompatiblePowerSockets

# `incompatiblePowerSockets`

## Overview
`incompatiblePowerSockets` analyzes the set of available plug types against a candidate collection of sockets and returns which sockets cannot be fed by any of the provided plugs. The compatibility rules for each plug type are defined in the `power_plug_compat_map`. This helper is useful for determining, before attempting a connection, which sockets in an environment will always remain unusable given the available plug types.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `plugs` | `PowerPlugTypes` | Bitmask representing the plug types that are physically available to connect (e.g., `TypeA | TypeB`). |
| `sockets` | `PowerPlugTypes` | Bitmask representing the sockets that are present in the target environment (e.g., `TypeC | TypeD`). |

## Returns
- **Type**: `PowerPlugTypes`
- **Description**: Bitmask of sockets from the `sockets` input that cannot be satisfied by any of the plug types in `plugs`, according to `power_plug_compat_map`. The returned bitmask never contains plug bits—it only covers sockets.

## Exceptions/Errors
This function does not throw exceptions and does not report errors. It is assumed that the compatibility map and the `PowerPlugTypes` values are valid and are interpreted through bitwise operations.

## Examples

```cpp
// Example compatibility map (conceptual):
// TypeA → TypeA, TypeB
// TypeC → TypeC, TypeD
// TypeE → TypeE

PowerPlugTypes plugs = PowerPlugTypes::TypeA | PowerPlugTypes::TypeC;
PowerPlugTypes sockets = PowerPlugTypes::TypeB | PowerPlugTypes::TypeD | PowerPlugTypes::TypeE;

PowerPlugTypes incompatible = knowledgeDb.incompatiblePowerSockets(plugs, sockets);
// incompatible == PowerPlugTypes::TypeE
// TypeE socket is incompatible because no provided plug has TypeE listed in the compatibility map.
```

```cpp
// A scenario where every socket is covered:

PowerPlugTypes plugs = PowerPlugTypes::TypeA | PowerPlugTypes::TypeB;
PowerPlugTypes sockets = PowerPlugTypes::TypeA | PowerPlugTypes::TypeB;

PowerPlugTypes incompatible = knowledgeDb.incompatiblePowerSockets(plugs, sockets);
// incompatible == PowerPlugTypes::None
// Both sockets are compatible with at least one of the provided plugs.
```

## Notes
- The function inspects `power_plug_compat_map`, which pairs each plug type with the sockets it supports, by iterating over all entries and checking whether the plug is present in `plugs`.
- If a plug requires some sockets (`map.sockets`) that are not present in the provided `sockets` bitmask, it flags compatibility issues for those sockets that are present but not supported.
- The final result masks out any plug bits (`return failSockets & ~plugs`) to ensure that only socket types are reported as incompatible.
- `PowerPlugTypes` is assumed to be a bitmask-friendly enumeration (e.g., scoped enum with bitwise operators defined) so that masks can be combined/queried using `&`, `|`, and `^`.
- Because of the bitmask approach, multiple sockets or plugs can be represented and checked simultaneously without looping over every individual type.

# countryIdForUicCode

```markdown
## `countryIdForUicCode`

### Overview
`countryIdForUicCode` retrieves the ISO country identifier corresponding to a UIC (International Union of Railways) country code by performing a binary search over a sorted lookup table. It is used to map the compact UIC numeric identifiers used in railway systems to the internal `CountryId` enumeration used throughout the knowledge database.

### Parameters
| Name             | Type      | Description |
|------------------|-----------|-------------|
| `uicCountryCode` | `uint16_t` | The numeric UIC country code to resolve. |

### Returns
`KnowledgeDb::CountryId` – The ISO country identifier associated with the provided UIC code. If the UIC code is not found in the table, a default-constructed `CountryId` (typically representing an invalid or unknown country) is returned.

### Exceptions/Errors
This function does not throw exceptions. It performs a safe lookup and always returns either a valid `CountryId` or a default value when the code is not found.

### Examples
```cpp
#include "KnowledgeDb/CountryId.h"

// Example 1: Valid lookup
uint16_t germanyUicCode = 80;
auto germany = KnowledgeDb::countryIdForUicCode(germanyUicCode);
assert(germany == KnowledgeDb::CountryId::Germany);

// Example 2: Unknown code
uint16_t unknownUicCode = 999;
auto unknown = KnowledgeDb::countryIdForUicCode(unknownUicCode);
assert(unknown == KnowledgeDb::CountryId{}); // Default-constructed sentinel value
```

### Notes
- The function uses `std::lower_bound` on a statically sorted array (`uic_country_code_table`), ensuring logarithmic lookup complexity.
- Equality is determined by comparing the `uicCode` field in the table entries against the provided value.
- Returning a default-constructed `CountryId` enables callers to distinguish between valid lookups and missing entries without throwing exceptions.
- The function assumes that `uic_country_code_table` is sorted by `uicCode` and contains unique values.
```