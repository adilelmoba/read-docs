# unpackArray

# `unpackArray`

---

## Overview

`unpackArray` is a small utility function for Qt’s JSON classes that simplifies a JSON object by “unpacking” a single-element array into its sole element. Given a `QJsonObject` and a key, this function:

1. Checks if the value at the given key is a `QJsonArray`.
2. If it is **and** the array is non-empty, replaces the array in the object with its first element.
3. Otherwise, leaves the object untouched.

This is especially useful when consuming APIs or data sources that wrap single values in an array, but you’d prefer to work directly with the primitive or object inside.

---

## Function Signature

```cpp
static void unpackArray(QJsonObject &obj, QLatin1StringView key);
```

---

## Parameters

| Name | Type                            | Description                                                                                         |
|:----:|:--------------------------------|:----------------------------------------------------------------------------------------------------|
| obj  | `QJsonObject &`                 | Reference to the JSON object to modify in-place.                                                    |
| key  | `QLatin1StringView`             | The key in the JSON object whose value will be checked and potentially unpacked from an array.      |

---

## Returns

This function has no return value (i.e., `void`). All modifications, if any, are performed directly on the passed-in `QJsonObject`.

---

## Exceptions / Errors

- **No exceptions thrown**: The function quietly returns in any of these cases:
  - The key does not exist in the object.
  - The value at `key` is not a `QJsonArray`.
  - The array is empty (`size() == 0`).
- **No error codes or assertions** are produced. The function is designed to be a no-op unless a non-empty array is found.

---

## Examples

### Example 1: Unpacking a Primitive Array

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonArray>
#include <QLatin1String>

// Prepare a JSON object with an array of integers
QJsonObject obj;
obj.insert("ids", QJsonArray{ 101, 102, 103 });

// Before: { "ids": [101, 102, 103] }
unpackArray(obj, QLatin1String("ids"));
// After:  { "ids": 101 }

qDebug() << QJsonDocument(obj).toJson(QJsonDocument::Compact);
// Output: {"ids":101}
```

### Example 2: Unpacking an Object Array

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonArray>
#include <QLatin1String>

// Prepare a JSON object with an array of nested objects
QJsonObject nested1;
nested1.insert("name", "Alice");
QJsonObject nested2;
nested2.insert("name", "Bob");

QJsonObject payload;
payload.insert("users", QJsonArray{ nested1, nested2 });

// Before: { "users": [ { "name":"Alice" }, { "name":"Bob" } ] }
unpackArray(payload, QLatin1String("users"));
// After:  { "users": { "name":"Alice" } }

qDebug() << QJsonDocument(payload).toJson(QJsonDocument::Indented);
/* Output:
{
    "users": {
        "name": "Alice"
    }
}
*/
```

### Example 3: No-Op Cases

```cpp
QJsonObject o1;
o1.insert("emptyArray", QJsonArray{});  // empty array
unpackArray(o1, QLatin1String("emptyArray"));
// o1 remains { "emptyArray": [] }

QJsonObject o2;
o2.insert("foo", 42);                  // not an array
unpackArray(o2, QLatin1String("foo"));
// o2 remains { "foo": 42 }

QJsonObject o3;                        // key not present
unpackArray(o3, QLatin1String("bar"));
// o3 remains {}
```

---

## Notes

- **In-place modification**: `unpackArray` alters the passed-in `QJsonObject` directly; no new object is returned.
- **Static linkage**: Declaring the function `static` limits its symbol visibility to the translation unit in which it is defined.
- **First-element only**: Only the **first** element of the array is preserved. All other array elements are discarded.
- **Type flexibility**: Since `QJsonValue` may hold objects, arrays, strings, numbers, booleans, or null, the unpacked element can be any JSON-supported type.
- **Performance**: The method avoids unnecessary copies by directly inserting the `QJsonValue` back into the object.
- **Use cases**:
  - Simplifying API responses where arrays are used uniformly (even for single items).
  - Normalizing JSON before further processing.
  - Cleaning up data models for UI bindings or serialization.

# migrateToAction

# `migrateToAction`

## Overview
`migrateToAction` ensures a legacy property on a JSON-LD object is preserved as a standardized `potentialAction`. When a specific property exists (e.g., `url`, `actionTarget`, etc.), this helper converts that property into an action entry with the appropriate `@type` and `target`. This makes it easier to normalize metadata in scenarios such as schema migrations or compatibility adjustments between different action representations.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `obj` | `QJsonObject &` | Reference to the JSON object being migrated. The function may modify this object in-place by inserting or removing properties. |
| `propName` | `const char *` | Null-terminated string representing the legacy property name to migrate (e.g., `"actionUrl"`). |
| `typeName` | `const char *` | Null-terminated string defining the JSON-LD `@type` to use for the migrated action (e.g., `"ViewAction"`). |
| `remove` | `bool` | Determines whether the original property should be removed after migration. If `true`, the legacy property is erased from the object; otherwise it is preserved alongside the new action entry. |

## Returns
- `void`  
This function does not return a value; it mutates `obj` directly.

## Exceptions / Errors
- No explicit exceptions are thrown by the function itself.
- Underlying Qt methods (e.g., `QJsonObject::value`, `insert`, and `remove`) are used safely; however, if `obj` contains unexpected types, the function simply ignores them (e.g., missing property or unparsable `potentialAction`).
- `JsonLd::typeName` must exist and operate correctly; if it throws, the caller should handle it (not shown here).

## Examples

### Example 1: Migrating a Legacy Action URL
```cpp
QJsonObject metadata;
metadata.insert("actionUrl", QJsonValue("https://example.com/start"));

migrateToAction(metadata, "actionUrl", "StartAction", true);
// After migration:
// {
//     "potentialAction": [
//         {
//             "@type": "StartAction",
//             "target": "https://example.com/start"
//         }
//     ]
// }
```
This example removes the old `actionUrl` property and replaces it with a `potentialAction` entry of type `StartAction`.

### Example 2: Retaining Legacy Data While Adding an Action
```cpp
QJsonObject metadata;
metadata.insert("primaryLink", QJsonValue("https://example.com/primary"));
metadata.insert("potentialAction", QJsonArray{
    QJsonObject{
        { "@type", "ViewAction" },
        { "target", "https://example.com/other" }
    }
});

migrateToAction(metadata, "primaryLink", "ViewAction", false);
// After migration:
// {
//     "primaryLink": "https://example.com/primary",
//     "potentialAction": [
//         {
//             "@type": "ViewAction",
//             "target": "https://example.com/other"
//         },
//         {
//             "@type": "ViewAction",
//             "target": "https://example.com/primary"
//         }
//     ]
// }
```
Here, the existing `potentialAction` array is preserved while adding the new action entry, and the legacy property remains in place because `remove` is `false`.

## Notes
- If the target action already exists (same `@type` on any action object), the function exits early to prevent duplicate migrations.
- The function supports `potentialAction` already being either an array or a single object; it normalizes both into a `QJsonArray`.
- `typeName` comparison is performed via `JsonLd::typeName`, ensuring compatibility with localized type names.
- Using `QStringLiteral` and `QLatin1StringView` improves performance by avoiding unnecessary allocations.
- Always ensure `obj` is mutable and represents a valid JSON object before calling this helper to avoid undefined behavior.

# filterPlace

# `unpackArray`

---

## Overview

`unpackArray` is a small utility function for Qt’s JSON classes that simplifies a JSON object by “unpacking” a single‑element array into its sole element. When consuming APIs or other data sources, it is common to encounter fields that wrap single values in a JSON array—even though only one element is ever present. This helper:

1. Checks if the value at the specified key is a non‑empty `QJsonArray`.
2. If so, replaces the array in the object with its first element.
3. Otherwise, leaves the object untouched.

By calling `unpackArray`, you can normalize your JSON structure and work directly with primitives or nested objects without having to manually peel off array wrappers.

---

## Function Signature

```cpp
static void unpackArray(QJsonObject &obj, QLatin1StringView key);
```

---

## Parameters

| Name | Type                    | Description                                                                 |
|:----:|:------------------------|:----------------------------------------------------------------------------|
| obj  | `QJsonObject &`         | Reference to the JSON object to modify in-place.                            |
| key  | `QLatin1StringView`     | The key in the JSON object whose value will be checked and potentially unpacked. |

---

## Returns

This function returns **void**.  
All modifications, if any, are applied directly to the passed‑in `QJsonObject`.

---

## Exceptions / Errors

`unpackArray` is designed as a safe, no‑op utility and does **not** throw exceptions or report errors. It simply returns without modifying `obj` in the following cases:

- The specified `key` does not exist in `obj`.  
- The value at `key` is **not** a `QJsonArray`.  
- The array is empty (`size() == 0`).  

No assertions or error codes are produced.

---

## Examples

### Example 1: Unpacking a Primitive Array

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonArray>
#include <QLatin1String>

// Prepare a JSON object with an array of integers
QJsonObject obj;
obj.insert("ids", QJsonArray{ 101, 102, 103 });

// Before: { "ids": [101, 102, 103] }
unpackArray(obj, QLatin1String("ids"));
// After:  { "ids": 101 }

qDebug() << QJsonDocument(obj).toJson(QJsonDocument::Compact);
// Output: {"ids":101}
```

### Example 2: Unpacking an Object Array

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonArray>
#include <QLatin1String>

// Prepare a JSON object with an array of nested objects
QJsonObject nested1; nested1.insert("name", "Alice");
QJsonObject nested2; nested2.insert("name", "Bob");

QJsonObject payload;
payload.insert("users", QJsonArray{ nested1, nested2 });

// Before: { "users": [ { "name":"Alice" }, { "name":"Bob" } ] }
unpackArray(payload, QLatin1String("users"));
// After:  { "users": { "name":"Alice" } }

qDebug() << QJsonDocument(payload).toJson(QJsonDocument::Indented);
/*
{
    "users": {
        "name": "Alice"
    }
}
*/
```

### Example 3: No‑Op Behavior

```cpp
QJsonObject o1;
o1.insert("emptyArray", QJsonArray{});  // empty array
unpackArray(o1, QLatin1String("emptyArray"));
// o1 remains { "emptyArray": [] }

QJsonObject o2;
o2.insert("foo", 42);                  // not an array
unpackArray(o2, QLatin1String("foo"));
// o2 remains { "foo": 42 }

QJsonObject o3;                        // key not present
unpackArray(o3, QLatin1String("bar"));
// o3 remains {}
```

---

## Notes

- **In‑place modification**: The JSON object passed to `unpackArray` is altered directly; no copy is returned.
- **Static linkage**: Declaring the function `static` restricts its visibility to the defining translation unit.
- **First‑element only**: Only the **first** element of the array is kept; any additional elements are discarded.
- **Type flexibility**: Since `QJsonValue` can represent objects, arrays, strings, numbers, booleans, or null, the unpacked element may be of any JSON-supported type.
- **Performance**: Avoids unnecessary deep copies by re‑inserting the extracted `QJsonValue` back into the object.
- **Use cases**:
  - Simplifying API responses that uniformly wrap items in arrays.
  - Normalizing JSON before further processing or binding to UI models.
  - Cleaning up data structures for easier downstream consumption.

# filterFlight

# `filterFlight`

**Namespace:** (private / internal use)  
**Header:** (wherever this function is declared, e.g. `FlightFilter.h`)  

---

## Overview

The `filterFlight` function is a small, in-place JSON‐object filter designed to normalize flight departure information.  Specifically, it migrates a date‐only `departureTime` field (ISO format `"YYYY-MM-DD"`) into a new property named `departureDay`.  This is useful in contexts where a full time component is expected (e.g. `"YYYY-MM-DDThh:mm:ssZ"`), and purely date‐based values should be treated separately.

---

## Function Signature

```cpp
static void filterFlight(QJsonObject &res);
```

---

## Parameters

| Name | Type            | Description |
|------|-----------------|-------------|
| `res` | `QJsonObject &` | A reference to a `QJsonObject` representing a flight resource.  On input, it may contain a `departureTime` property.  On output, if `departureTime` was date‐only (10 characters long), that property will be renamed to `departureDay`. |

---

## Return Type

```cpp
void
```

This function does **not** return a value.  Instead, it mutates the provided `QJsonObject` in-place.

---

## Exceptions / Errors

`filterFlight` does **not** explicitly throw any exceptions. However, be aware of the following potential issues:

- If `res` does not contain a `departureTime` key, the function is a no-op.
- If `res["departureTime"]` is not a string, it will be converted to one via `toString()`, and the length check may give unexpected results (though no exception is thrown).
- Under the hood, `JsonLd::renameProperty` may assert or raise an error if the internal JSON‐LD context is misconfigured, but this is context-dependent on your JSON‐LD utility implementation.

---

## Detailed Behavior

1. **Check for date-only `departureTime`:**  
   The function retrieves the value of `departureTime`, converts it to a `QString`, and checks if its length is exactly 10 characters (the length of an ISO date string, e.g. `"2023-07-21"`).

2. **Rename property if needed:**  
   If the length is 10, it calls `JsonLd::renameProperty(res, "departureTime", "departureDay")`, effectively moving the date‐only value out of the “time” field into a separate “day” field.

3. **Otherwise, leave untouched:**  
   Any `departureTime` values with a length other than 10 (e.g. full timestamps or empty strings) remain unchanged.

---

## Examples

### Example 1: Migrating a date-only departureTime

```cpp
#include <QJsonObject>
#include <QJsonDocument>
#include "JsonLd.h"
#include "FlightFilter.h"

int main() {
    // Original flight object with date-only departureTime
    QJsonObject flight {
        { "flightNumber", "AB123" },
        { "departureTime", "2023-07-21" }
    };

    // Apply filter
    filterFlight(flight);

    // Resulting JSON:
    // {
    //     "flightNumber": "AB123",
    //     "departureDay": "2023-07-21"
    // }
    QJsonDocument doc(flight);
    qDebug() << doc.toJson(QJsonDocument::Compact);

    return 0;
}
```

### Example 2: Preserving a full timestamp

```cpp
#include <QJsonObject>
#include <QJsonDocument>
#include "JsonLd.h"
#include "FlightFilter.h"

int main() {
    // Original flight object with full-timestamp departureTime
    QJsonObject flight {
        { "flightNumber", "CD456" },
        { "departureTime", "2023-07-21T13:45:00Z" }
    };

    // Apply filter
    filterFlight(flight);

    // departureTime remains unchanged because it contains a time component
    // {
    //     "flightNumber": "CD456",
    //     "departureTime": "2023-07-21T13:45:00Z"
    // }
    QJsonDocument doc(flight);
    qDebug() << doc.toJson(QJsonDocument::Compact);

    return 0;
}
```

---

## Notes and Considerations

- **String-length heuristic:**  
  The implementation relies solely on checking `QString::size() == 10`. If your date format changes (e.g. includes milliseconds or time zone offsets), you must update this logic accordingly.

- **JSON‑LD integration:**  
  The renaming is delegated to `JsonLd::renameProperty`, which ensures that any JSON‑LD context or indexing requirements are preserved. Be sure that your JSON‑LD utilities are properly configured in your project.

- **Idempotency:**  
  Calling `filterFlight` multiple times on the same object has no additional effect after the first successful renaming. Once `departureTime` is renamed to `departureDay`, the length check for `"departureTime"` will fail (as it no longer exists), so no further action is taken.

- **Thread safety:**  
  This function operates on the passed-in `QJsonObject` by non-const reference, so it is **not** thread-safe if the same object is accessed concurrently from multiple threads.

---

*End of documentation.*

# filterReservation

# `filterReservation`

Normalize and migrate reservation data within a JSON-LD object to ensure compatibility between Google‑style and schema.org conventions. This function moves deprecated or legacy properties into their modern equivalents (e.g. migrating ticket tokens/numbers into a `reservedTicket` object, renaming properties, normalizing enums, and converting URL fields into `potentialAction` entries).

---

## Overview

The `filterReservation` function processes a `QJsonObject` representing a reservation and applies the following transformations:

1. **Ticket Migration**  
   Moves `ticketToken` and `ticketNumber` from the root of the reservation into a `reservedTicket` object (adding an `@type: "Ticket"` if missing).

2. **Reservation Status Normalization**  
   Ensures the `reservationStatus` property points to a schema.org `Reservation` URL, removing stray `s` in `https:` and inserting the proper path if omitted.

3. **Legacy Property Renames**  
   - `programMembership` → `programMembershipUsed`  
   - `price` → `totalPrice`  
   - `action` → `potentialAction`  
   - `reservationId` → `reservationNumber`  

4. **Action URL Migration**  
   Converts Google‑style URL fields (`cancelReservationUrl`, `checkinUrl`, `modifyReservationUrl`, `ticketDownloadUrl`, and generic `url`) into standard `potentialAction` entries via `migrateToAction`.

5. **Typo Correction**  
   Renames property `Url` to `url`.

After running `filterReservation`, the `QJsonObject` is in a schema.org–friendly form, ready for serialization or further processing.

---

## Function Signature

```cpp
static void filterReservation(QJsonObject &res);
```

### Parameters

| Name | Type             | Description |
|------|------------------|-------------|
| `res` | `QJsonObject &` | Reference to the JSON-LD object representing a reservation. This object is modified in-place. |

### Returns

`void`  
This function does not return a value; all changes are applied directly to the `res` parameter.

### Exceptions / Errors

- **No explicit exceptions** are thrown by `filterReservation` itself.
- Underlying Qt APIs (`QJsonObject::value`, `insert`, `remove`, etc.) are used safely; missing or mismatched JSON types are simply ignored.
- If dependent helpers (e.g., `JsonLd::renameProperty`, `migrateToAction`) throw, those must be handled by the caller.

---

## Examples

### Example 1: Migrating Ticket Data and Legacy Properties

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QDebug>

// Assume filterReservation is declared in your JSON-LD utilities header.
static void filterReservation(QJsonObject &res);

int main() {
    // Original reservation JSON (Google style + legacy properties)
    QByteArray rawJson = R"({
        "ticketToken": "ABC123",
        "ticketNumber": "TICK-789",
        "reservationStatus": "https://schema.org/ReservationPending",
        "programMembership": { "membershipNumber": "XYZ001" },
        "price": "100.00 USD"
    })";

    QJsonObject reservation = QJsonDocument::fromJson(rawJson).object();
    filterReservation(reservation);

    qDebug() << QJsonDocument(reservation).toJson(QJsonDocument::Indented);
    return 0;
}
```

**Resulting JSON**:
```jsonc
{
  "reservedTicket": {
    "@type": "Ticket",
    "ticketToken": "ABC123",
    "ticketNumber": "TICK-789"
  },
  "reservationStatus": "http://schema.org/ReservationPending",
  "programMembershipUsed": {
    "membershipNumber": "XYZ001"
  },
  "totalPrice": "100.00 USD"
}
```

---

### Example 2: Converting URL Fields into `potentialAction`

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QDebug>

int main() {
    QJsonObject reservation{
        { "cancelReservationUrl", "https://example.com/cancel" },
        { "checkinUrl",             "https://example.com/checkin" },
        { "Url",                    "https://example.com/view" },
        { "reservationId",          "RES-1001" }
    };

    filterReservation(reservation);

    qDebug() << QJsonDocument(reservation).toJson(QJsonDocument::Indented);
    return 0;
}
```

**Resulting JSON**:
```jsonc
{
  "potentialAction": [
    {
      "@type": "CancelAction",
      "target": "https://example.com/cancel"
    },
    {
      "@type": "CheckInAction",
      "target": "https://example.com/checkin"
    },
    {
      "@type": "ViewAction",
      "target": "https://example.com/view"
    }
  ],
  "reservationNumber": "RES-1001"
}
```

---

## Notes

- **Ticket Object Creation**: If the reservation already has a `reservedTicket` object, `ticketToken`/`ticketNumber` will only be moved if not present in that object.
- **Enum Normalization**: Strips the extra “s” in `"https:"` (making it `"http:"`) before ensuring the path ends with `/Reservation`.
- **Legacy Renames**: Uses `JsonLd::renameProperty` to handle simple key renames (preserving values and proper removal).
- **Action Migration**: Internally calls `migrateToAction(...)` for each URL field. See [migrateToAction documentation](#) for details on how URL → `potentialAction` entries are formed.
- **Property Ordering**: The order of renames and migrations is significant to avoid overwriting recently added or renamed properties.
- **Idempotence**: Re-running `filterReservation` on an already-normalized object has no adverse effect (no duplicate `potentialAction` entries or double renames).

---

*End of documentation for `filterReservation`.*

# filterFoodEstablishment

# `filterFoodEstablishment`

Normalize and filter a JSON‑LD **FoodEstablishment** object by handling its `acceptsReservations` property (converting “Yes”/“No” strings to booleans or migrating other strings into a `ReserveAction`) and then applying generic place filtering rules.

---

## Overview

`filterFoodEstablishment` inspects the `acceptsReservations` field of a `FoodEstablishment`-style `QJsonObject` (for example, a restaurant). If the value is a string:

- `"Yes"` → converted to boolean `true`
- `"No"`  → converted to boolean `false`
- *anything else* (e.g. a URL) → migrated into a `ReserveAction` entry under `potentialAction` (using `migrateToAction`) and removed from the top‐level property

After normalizing reservations, it invokes the generic `filterPlace` helper to enforce common place rules (e.g. dropping entries with empty names).

---

## Syntax

```cpp
static void filterFoodEstablishment(QJsonObject &restaurant);
```

---

## Parameters

| Name        | Type           | Description                                                                                   |
|-------------|----------------|-----------------------------------------------------------------------------------------------|
| `restaurant`| `QJsonObject&` | Reference to a JSON-LD object representing a `FoodEstablishment`. Modified in-place.           |

---

## Returns

`void`  
: This function mutates the supplied `QJsonObject` directly and does not return a value.

---

## Exceptions / Errors

- The function itself does **not** throw.
- Underlying Qt methods (`QJsonObject::value`, `insert`, `remove`) are used in a non-throwing manner.
- If `migrateToAction` or `filterPlace` throw (due to their internal logic), exceptions will propagate to the caller.
- If `acceptsReservations` is missing or not a string, it is left unmodified.

---

## Examples

### Example 1: Convert `"Yes"` / `"No"` to boolean

```cpp
QJsonObject restaurant;
restaurant.insert("name", QJsonValue("Bistro Cafe"));
restaurant.insert("acceptsReservations", QJsonValue("Yes"));

filterFoodEstablishment(restaurant);

// Resulting `restaurant`:
// {
//     "name": "Bistro Cafe",
//     "acceptsReservations": true
// }
```

---

### Example 2: Migrate a reservation URL into a `ReserveAction`

```cpp
QJsonObject restaurant;
restaurant.insert("name", QJsonValue("Downtown Grill"));
restaurant.insert("acceptsReservations",
                  QJsonValue("https://reservations.example.com/book?id=123"));

filterFoodEstablishment(restaurant);

// Resulting `restaurant` (formatted):
// {
//     "name": "Downtown Grill",
//     "potentialAction": [
//         {
//             "@type": "ReserveAction",
//             "target": "https://reservations.example.com/book?id=123"
//         }
//     ]
// }
```

---

### Example 3: Leave an existing boolean untouched

```cpp
QJsonObject restaurant;
restaurant.insert("name", QJsonValue("Neighborhood Eatery"));
restaurant.insert("acceptsReservations", QJsonValue(false));

filterFoodEstablishment(restaurant);

// `restaurant` remains:
// {
//     "name": "Neighborhood Eatery",
//     "acceptsReservations": false
// }
```

---

## Notes

- **String check only** – Only string values for `acceptsReservations` are processed. Other JSON types (booleans, objects, arrays) are unchanged.
- **Performance** – Uses `QLatin1StringView` and `QString` comparisons without extra allocations.
- **Action migration** – Non‑“Yes”/“No” strings (typically URLs) are migrated into `potentialAction` as `ReserveAction` entries. The original property is removed (`remove == true`).
- **Place filtering** – After normalizing reservations, `filterPlace(…)` is called to apply generic place-level rules (e.g. dropping unnamed entries).
- **Thread safety** – Stateless and safe to call concurrently, provided no other code mutates the same `QJsonObject`.
- **Usage scenario** – Intended as part of a JSON‑LD schema normalization pipeline for `FoodEstablishment` (e.g. restaurants, cafes, bars).

---

## See Also

- **`migrateToAction(QJsonObject &obj, const char *propName, const char *typeName, bool remove)`**  
  Migrate a legacy property into a JSON‑LD `potentialAction` array.
- **`filterPlace<T>(const T &place)`**  
  Templated predicate to exclude place-like objects with empty `name()` values.

# filterActionTarget

```markdown
# `filterActionTarget`

## Overview
`filterActionTarget` inspects and normalizes the `target` entry inside an action JSON object. It traverses the declared targets, identifies the best suitable URL based on the platform preferences, and rewrites the action so it always exposes a single (preferably desktop) URL string under the `target` key. If no valid URL can be resolved, it falls back to renaming the original `target` data to `url`, preventing loss of information.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `action` | `QJsonObject &` | Mutable reference to the action JSON object whose `target` field needs to be filtered and simplified. The function updates this object in-place. |

## Returns
This function does not return a value. It mutates the provided `action` object directly.

## Exceptions/Errors
No exceptions are thrown directly by this function. However, it relies on `QJsonValue` and `QUrl` validation logic; invalid data simply causes the function to skip those entries without modifying the action.

## Examples

### Example 1: Resolved desktop URL
```cpp
QJsonObject action{
    {"target", QJsonArray{
        QJsonObject{
            {"urlTemplate", "https://example.com/primary"},
            {"actionPlatform", QJsonArray{"http://schema.org/DesktopWebPlatform"}}
        },
        QJsonObject{
            {"urlTemplate", "https://example.com/secondary"},
            {"actionPlatform", QJsonArray{"http://schema.org/AndroidPlatform"}}
        }
    }}
};
filterActionTarget(action);
// Resulting action: { "target": "https://example.com/primary" }
```
The function selects the desktop URL because it prefers the current platform and assigns it directly as a string.

### Example 2: No valid URL, fallback rename
```cpp
QJsonObject action{
    {"target", QJsonArray{
        QJsonObject{
            {"urlTemplate", "invalid-url"},
            {"actionPlatform", QJsonArray{"http://schema.org/DesktopWebPlatform"}}
        }
    }}
};
filterActionTarget(action);
// Resulting action: { "url": [ { "urlTemplate": "invalid-url", "actionPlatform": [...] } ] }
```
Since the provided template could not be converted into a valid `QUrl`, the function renames the original `target` array to `url` to keep the raw data accessible.

## Notes
- The function prefers a platform URL that matches `http://schema.org/DesktopWebPlatform` but will accept the first valid URL if no such platform preference is met yet.
- `target` can originally be a single object or an array; the method uniformly processes both forms by working with a normalized array of targets.
- Each target is expected to define `urlTemplate`; only valid URLs (as determined by `QUrl::isValid`) are considered.
- The method guarantees that the resulting `action` either has a string `target` pointing to a resolved URL or retains the original target structure under a renamed key (`url`), ensuring no data is silently discarded.
- Currently the platform preference logic has a placeholder comment (`// FIXME android`), indicating future expansion for Android platform targeting is anticipated.
```

# filterActions

```markdown
# `filterActions`

## Overview
`filterActions` normalizes a JSON representation of one or more user actions by ensuring each entry is a fully filtered action object with a resolved `target`. It accepts either a single action or an array of actions and returns a `QJsonArray` where every element has passed through `filterActionTarget`, guaranteeing consistent structure for downstream processing.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `v` | `const QJsonValue &` | Input JSON value that can represent either a single action object or an array of action objects. The function inspects this value, coerces it into an array if necessary, and processes each action in place.

## Returns
`QJsonArray` – An array of action objects that have been normalized by `filterActionTarget`. Each element corresponds to one action, and `target` fields have been resolved to canonical URLs (or preserved under renamed keys when resolution fails).

## Exceptions/Errors
This function does not throw exceptions. Invalid or malformed entries are passed through to `filterActionTarget`, which handles validation internally and leaves unresolved data untouched. The method itself simply copies values between `QJsonArray` and `QJsonObject`.

## Examples

### Example 1: Normalizing an array of actions
```cpp
QJsonArray actions{
    QJsonObject{
        {"target", QJsonObject{
            {"urlTemplate", "https://example.com/first"},
            {"actionPlatform", QJsonArray{"http://schema.org/DesktopWebPlatform"}}
        }},
        {"name", "PrimaryAction"}
    },
    QJsonObject{
        {"target", QJsonObject{
            {"urlTemplate", "https://example.com/second"},
            {"actionPlatform", QJsonArray{"http://schema.org/MobilePlatform"}}
        }},
        {"name", "SecondaryAction"}
    }
};

QJsonArray filtered = filterActions(actions);
// Each action inside `filtered` now has `target` simplified to a valid URL string.
```

### Example 2: Handling a single action object
```cpp
QJsonObject singleAction{
    {"target", QJsonObject{
        {"urlTemplate", "https://example.com/single"},
        {"actionPlatform", QJsonArray{"http://schema.org/DesktopWebPlatform"}}
    }},
    {"name", "SoloAction"}
};

QJsonArray filtered = filterActions(singleAction);
// `filtered` contains one element with the canonical target URL resolved.
```

## Notes
- The function first checks whether the input is already an array; otherwise, it wraps the single value in a `QJsonArray` to unify processing.
- Each action object in the array is passed by reference to `filterActionTarget`, which resolves platform-preferred URLs (like desktop) and rewrites the `target` field accordingly.
- If `filterActionTarget` cannot resolve a valid URL, it renames the original `target` data to `url`, preserving raw target information without discarding it.
- The returned array always mirrors the input order but with the `target` fields filtered and canonicalized.
- Because `filterActionTarget` operates in-place, the same `QJsonObject` instances returned in the array reflect the updated target normalization.
```

# filterEvent

## Overview
`filterEvent` normalizes a JSON representation of an event by simplifying its location field and ensuring any end date specified as a plain date string includes the end-of-day time. It is typically run before further processing or serialization to guarantee consistent structures: arrays containing single objects are flattened, and date-only end timestamps are expanded to cover the full final day.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `obj` | `QJsonObject &` | The JSON object representing the event. The function mutates this object in place, unpacking certain arrays and possibly rewriting the `endDate` entry.

## Returns
- `void` – All changes are applied directly to the `obj` argument.

## Exceptions / Errors
- This function does not throw exceptions.
- It performs defensive checks (e.g., verifying that `endDate` is in the expected ISO format and that the date is valid) before making any modifications.
- Invalid dates, missing keys, or unexpected value types simply result in no change rather than an error.

## Examples

### Example 1: Simplifying the `location` array
```cpp
QJsonObject event;
event.insert("location", QJsonArray{ QJsonObject{{"name", "Conference Hall"}} });

// Before: { "location": [ { "name": "Conference Hall" } ] }
filterEvent(event);
// After:  { "location": { "name": "Conference Hall" } }
```
By calling `filterEvent`, the single-element location array is unpacked so downstream code can work directly with the nested object.

### Example 2: Expanding a date-only `endDate`
```cpp
QJsonObject event;
event.insert("endDate", QStringLiteral("2024-06-30"));

// Before: { "endDate": "2024-06-30" }
filterEvent(event);
// After:  { "endDate": "2024-06-30T23:59:59" } // exact end-of-day string may vary slightly depending on Qt version
```
The helper detects that the string has only a date portion (length 10) and rewrites it to the ISO timestamp corresponding to the last moment of that day.

### Example 3: Combined usage
```cpp
QJsonObject location;
location.insert("name", "Main Stage");

QJsonObject event;
event.insert("location", QJsonArray{ location });
event.insert("endDate", QStringLiteral("2024-11-01"));

filterEvent(event);
// Result:
// {
//     "location": { "name": "Main Stage" },
//     "endDate": "2024-11-01T23:59:59"
// }
```
This demonstrates how `filterEvent` simultaneously unpacks the `location` array and normalizes the `endDate`.

## Notes
- The helper relies on `unpackArray` to collapse any single-element `QJsonArray` tied to the `location` key, so only the first element is preserved; any additional items are discarded.
- It assumes dates are stored in ISO format (`YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SS`) and only adjusts values that are exactly ten characters long, indicating a date without a time component.
- If `endDate` is invalid or not present, the function leaves it unchanged.
- `filterEvent` is declared `static`, implying internal linkage within its translation unit and suitability for use in utility/source files without exposing it publicly.
- Since the function mutates the provided `QJsonObject`, callers should pass a reference to a mutable object.
- No additional dependencies (beyond Qt’s JSON and date utilities) are required, and no error codes are emitted—unexpected input simply results in a no-op.

# filterPostalAddress

# `filterPostalAddress`

A utility function that normalizes the `"addressCountry"` field of a `QJsonObject`.  
If `"addressCountry"` is itself a JSON object (e.g. containing `{ "name": "...", "code": "..." }`), this function replaces it in-place with its `"name"` value. Otherwise, the object is left untouched.

---

## Overview

Many JSON-based address schemas represent the country as a nested object (with name, ISO code, etc.). This helper function “flattens” that nested object down to a single string (the country name) so that downstream consumers only see a simple country string rather than a sub-object.

---

## Function Signature

```cpp
static void filterPostalAddress(QJsonObject &obj);
```

---

## Parameters

| Name | Type              | Description                                                                                  |
|:-----|:------------------|:---------------------------------------------------------------------------------------------|
| `obj`| `QJsonObject &`   | The JSON object to process. On entry, it may contain an `"addressCountry"` field that is either a string or an object. On exit, if that field was an object, it is replaced with the object’s `"name"` value. |

---

## Returns

```cpp
void
```

This function does not return a value. It mutates the input `QJsonObject` in place.

---

## Exceptions / Errors

- This function **does not throw**.
- If `obj` **does not** contain an `"addressCountry"` key, or if the value is **not** an object, **no changes** are made.
- If the nested `"addressCountry"` object **lacks** a `"name"` key, the field is replaced with a JSON `null` value.

---

## Examples

### Example 1: Flattening a nested country object

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QDebug>

// Suppose this is the utility function from your codebase:
static void filterPostalAddress(QJsonObject &obj)
{
    auto country = obj.value(QLatin1StringView("addressCountry"));
    if (country.isObject()) {
        obj.insert(QLatin1StringView("addressCountry"),
                   country.toObject().value(QLatin1StringView("name")));
    }
}

int main() {
    // Original JSON with a nested "addressCountry" object
    QByteArray rawJson = R"({
        "street": "123 Main St",
        "addressCountry": {
            "name": "United States",
            "iso2": "US"
        }
    })";

    // Parse into QJsonObject
    QJsonDocument doc = QJsonDocument::fromJson(rawJson);
    QJsonObject obj = doc.object();

    // Apply filter
    filterPostalAddress(obj);

    // Resulting JSON
    qDebug().noquote() << QJsonDocument(obj).toJson(QJsonDocument::Indented);
    return 0;
}
```

**Output:**
```jsonc
{
    "street": "123 Main St",
    "addressCountry": "United States"
}
```

---

### Example 2: No-op when country is already a string

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QDebug>

int main() {
    QJsonObject obj;
    obj.insert("street", "456 Oak Ave");
    obj.insert("addressCountry", "Canada");

    // addressCountry is already a string, so nothing changes:
    filterPostalAddress(obj);

    qDebug().noquote() << QJsonDocument(obj).toJson(QJsonDocument::Indented);
    return 0;
}
```

**Output (unchanged):**
```jsonc
{
    "street": "456 Oak Ave",
    "addressCountry": "Canada"
}
```

---

## Notes

- **In-place mutation**: The function updates the provided `QJsonObject` directly; it does **not** create or return a new object.
- **Key lookup performance**: Uses `QLatin1StringView` for the `"addressCountry"` and `"name"` keys to avoid heap allocations for literal strings (requires Qt 6.2+).
- **Graceful handling**:  
  - If the `"addressCountry"` field is missing or not an object, it is **left untouched**.  
  - If the nested object has no `"name"` key, the field is replaced with JSON `null`.
- **Thread safety**: As a simple static helper, thread safety follows the same rules as `QJsonObject` itself—no internal global state is modified.
- **Extensibility**: You can extend this concept to other nested address fields (e.g. `"addressRegion"`, `"addressLocality"`) by applying similar logic.

---

*End of documentation*

# graphExpand

```markdown
# `graphExpand`

## Overview
`graphExpand` is a helper function that expands a JSON‑LD graph representation embedded within a JSON object. Given an object that conforms to the JSON-LD structure (with an `@graph` entry), it traverses every node in the graph, applies the `JsonLdImportFilter` transformation, and aggregates all filtered nodes into a single flat `QJsonArray`. This is useful when you want to normalize or prepare JSON-LD data for further processing by collapsing nested graph entries into a single array of filtered nodes.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `obj` | `const QJsonObject &` | The input JSON object that is expected to contain an `@graph` array. Each entry inside `@graph` will be filtered and appended to the result. |

## Returns

| Type | Description |
| ---- | ----------- |
| `QJsonArray` | A flat array containing the filtered nodes originally present under the `@graph` key of the input object. If the graph is empty or missing, the returned array will be empty. |

## Exceptions/Errors
This function does not throw exceptions directly. However, callers should be aware that:
- If the `@graph` key is missing or the value is not an array, `value(...).toArray()` returns an empty array, resulting in an empty `result`.
- The behavior and potential runtime failures depend on the implementation of `JsonLdImportFilter::filterObject`. Any exceptions or errors thrown there will propagate unless handled externally.

## Examples

### Example 1: Expanding a graph with a single node
```cpp
QJsonObject node{
    {"@graph", QJsonArray{ QJsonObject{{"id", "node1"}, {"value", 42}} }}
};

QJsonArray expanded = graphExpand(node);
// expanded now contains the filtered version of {"id": "node1", "value": 42}
```

### Example 2: Handling multiple nodes
```cpp
QJsonArray graph = {
    QJsonObject{{"id", "a"}, {"type", "Person"}},
    QJsonObject{{"id", "b"}, {"type", "Place"}}
};
QJsonObject data{{"@graph", graph}};

QJsonArray expanded = graphExpand(data);
// expanded contains the filtered versions of both nodes "a" and "b"
```

## Notes
- The function relies on `JsonLdImportFilter::filterObject` to determine how each graph node is transformed. The filter may remove or augment properties, so be sure to understand its behavior when using `graphExpand`.
- The function performs a deep copy through `JsonLdImportFilter::filterObject`, followed by `std::copy`. This means the resulting array is a flattened snapshot and does not maintain a reference to the original objects.
- Because `QJsonArray` and `QJsonObject` are implicitly shared, no unnecessary deep copies are made beyond what is required by the filter and array concatenation.
- Minor performance impact may occur if the graph contains a large number of nodes; consider streaming or chunked processing if performance becomes an issue.
```

# filterObject

# `JsonLdImportFilter::filterObject`

## Overview

`filterObject` is the core entry point for normalizing and filtering a single JSON‑LD node (or graph) into one or more flat JSON objects ready for downstream processing. Given an input `QJsonObject`, it:

1. **Extracts and splits by `@type`** – if the node declares multiple types, each type yields its own filtered result.
2. **Delegates to graph expansion** – if no `@type` is found, the object is treated as a JSON‑LD graph container (`@graph`) and expanded via `graphExpand`.
3. **Applies recursive type/property filters** – using an internal `JsonLdFilterEngine` configured with type‑ and property‑mappings/filters.
4. **Merges auxiliary structures** – folds `mainEntityOfPage` fields into the root, normalizes `potentialAction`, unwraps `image` arrays (and extracts `url` from `ImageObject`), and splits multi‑entry `reservationFor` lists into separate reservation results.
5. **Handles reservation‑specific logic** – invokes `filterReservation` for any type ending in “Reservation”.

By the end of this pipeline, you get a flat `QJsonArray` of fully filtered, type‑specific JSON objects.

```cpp
QJsonArray JsonLdImportFilter::filterObject(const QJsonObject &obj);
```

---

## Parameters

| Name | Type                | Description                                                                                    |
|:----:|:--------------------|:-----------------------------------------------------------------------------------------------|
| obj  | `const QJsonObject &` | The JSON‑LD node to filter. May contain an `@type` (string or array), nested properties (e.g. `mainEntityOfPage`, `potentialAction`, `reservationFor`), or even an entire graph (`@graph`). |

---

## Returns

| Type         | Description                                                                                                                                 |
|:-------------|:--------------------------------------------------------------------------------------------------------------------------------------------|
| `QJsonArray` | A flat array of filtered JSON objects. Each entry corresponds to one `@type` (and one `reservationFor` entry, if present). If no `@type` is detected, returns the result of `graphExpand(obj)`. |

---

## Exceptions / Errors

- **No exceptions thrown directly.**  
- Underlying helper calls (`graphExpand`, `JsonLdFilterEngine::filterRecursive`, `filterReservation`, `filterActions`, etc.) handle invalid or unsupported elements by filtering them out or leaving them untouched.  
- If neither `@type` nor a valid `@graph` array is present, the returned array may be empty.

---

## Examples

### Example 1: Single‑type object with image and actions

```cpp
#include <QJsonArray>
#include <QJsonObject>
#include <QDebug>

// Prepare a sample Person node
QJsonObject person;
person.insert("@type", "Person");
person.insert("name", "Alice");
person.insert("mainEntityOfPage", QJsonObject{
    { "url", QJsonValue("https://example.com/alice") },
    { "description", QJsonValue("Profile page of Alice") }
});
person.insert("potentialAction", QJsonArray{
    QJsonObject{
        { "target", QJsonObject{
            { "urlTemplate", "https://example.com/message/{id}" },
            { "actionPlatform", QJsonArray{"http://schema.org/DesktopWebPlatform"} }
        }},
        { "name", "SendMessage" }
    }
});
person.insert("image", QJsonArray{
    QJsonObject{
        { "@type", "ImageObject" },
        { "url", "https://example.com/alice.jpg" }
    }
});

JsonLdImportFilter importer(/*configured type/property mappings*/);
QJsonArray filtered = importer.filterObject(person);

// Resulting object will have:
// - A single entry with "@type":"Person"
// - mainEntityOfPage fields folded into root (url & description at top level)
// - potentialAction normalized to an array of simple action objects
// - image field simplified to just the URL string
qDebug().noquote() << QJsonDocument(filtered).toJson(QJsonDocument::Indented);
```

### Example 2: Multi‑type node and reservation splitting

```cpp
#include <QJsonArray>
#include <QJsonObject>
#include <QDebug>

// A node declaring two types
QJsonObject multiType;
multiType.insert("@type", QJsonArray{"Event", "Reservation"});
multiType.insert("name", "Sample Event");
multiType.insert("reservationFor", QJsonArray{
    QJsonObject{{"name", "Session A"}},
    QJsonObject{{"name", "Session B"}}
});
multiType.insert("reservationNumber", "R-001");
multiType.insert("reservationStatus", "ReservationConfirmed");
multiType.insert("modifiedTime", "2023-06-15T10:00:00Z");

JsonLdImportFilter importer;
QJsonArray results = importer.filterObject(multiType);

// `results` will contain three entries:
// 1. A filtered Event object (type = "Event")
// 2. Two separate Reservation objects (type = "Reservation"), one per each reservationFor entry
qDebug().noquote() << QJsonDocument(results).toJson(QJsonDocument::Indented);
```

### Example 3: Graph expansion when no `@type` is present

```cpp
#include <QJsonArray>
#include <QJsonObject>
#include <QDebug>

QJsonArray graph = {
    QJsonObject{{"@type", "Person"}, {"name", "Bob"}},
    QJsonObject{{"@type", "Place"},  {"name", "Paris"}}
};
QJsonObject container;
container.insert("@graph", graph);

JsonLdImportFilter importer;
QJsonArray expanded = importer.filterObject(container);

// Since no top‑level @type exists, filterObject delegates to graphExpand()
// and returns one entry per graph node.
qDebug().noquote() << QJsonDocument(expanded).toJson(QJsonDocument::Indented);
```

---

## Notes

- **In‑place copy semantics**: The original `obj` is never modified. Each iteration works on a private copy (`res`) that is mutated and then appended to the result array.
- **Type splitting**: If `@type` is an array, each string‑typed entry results in a separate filtered object. Other array elements (non‑strings) are ignored.
- **Graph fallback**: An object without any valid `@type` is assumed to be a graph container and is expanded with `graphExpand`.
- **Filtering engine**: A fresh `JsonLdFilterEngine` is configured per call using the instance’s `type_mapping`, `type_filters`, and `property_mappings`. This controls which types/properties pass through.
- **mainEntityOfPage folding**: Any nested object under `mainEntityOfPage` is merged into the root—except keys beginning with `@` or those already present in the root.
- **Reservation handling**: Types whose name ends with `"Reservation"` are post‑processed by `filterReservation(res)`, enforcing reservation‑specific validation rules.
- **Action normalization**: `potentialAction` values (object or array) are converted into an array of filtered actions via `filterActions`.
- **Image unpacking**: Single‑element arrays under `"image"` are unwrapped; if the resulting object is an `ImageObject`, its `"url"` property replaces the entire `"image"` field.
- **ReservationFor splitting**: If `"reservationFor"` is an array of entries, the method replicates the parent object for each entry—yielding multiple reservation records.
- **Silent filtering**: Unsupported or invalid graph nodes, types, properties, or actions are removed rather than causing errors, resulting in an empty array entry if nothing remains valid.

# res

# `res`

Constructs and returns a new `QJsonObject` by copying an existing one.

---

## Overview

The `res` function is a simple utility that creates and returns a copy of a given `QJsonObject`. Internally, it invokes the `QJsonObject` copy constructor, which uses Qt’s implicit data sharing (copy-on-write) mechanism. This makes the operation efficient: no deep copy of the JSON data occurs until a write operation is performed on the returned object.

---

## Function Signature

```cpp
#include <QJsonObject>

/**
 * @brief Creates and returns a copy of a QJsonObject.
 *
 * @param obj The source QJsonObject to copy.
 * @return A new QJsonObject containing the same data as @a obj.
 */
QJsonObject res(const QJsonObject &obj);
```

---

## Parameters

| Name | Type                     | Description                                 |
| ---- | ------------------------ | ------------------------------------------- |
| obj  | `const QJsonObject &`    | The source JSON object to be copied.        |

---

## Returns

| Type           | Description                                                                       |
| -------------- | --------------------------------------------------------------------------------- |
| `QJsonObject`  | A new JSON object that is an (initially shallow) copy of the provided `obj`.      |

---

## Exceptions / Error Handling

- This function does **not** explicitly throw any Qt exceptions.
- However, as it returns by value, a memory allocation failure might result in a standard C++ exception (e.g., `std::bad_alloc`), depending on compiler/Qt configuration.
- No validation or transformation is performed; the returned object will always contain the exact same key/value pairs as the input.

---

## Implementation Details

```cpp
QJsonObject res(const QJsonObject &obj)
{
    // Use QJsonObject's copy constructor.
    // This is efficient due to Qt's implicit data sharing.
    QJsonObject res(obj);
    return res;
}
```

- **Implicit Sharing**: Qt’s `QJsonObject` is implicit‑sharing (copy-on-write). Up to the first modification of the returned object, no deep copy of the JSON data is performed.
- **Shallow vs. Deep Copy**: Although the function returns a “copy,” until you modify either the original or the returned object, they share the same internal data. Modifications trigger a deep copy at the point of change.
- **Thread Safety**: Implicit sharing is thread‑safe for read-only access. Do **not** modify the same `QJsonObject` instance from multiple threads concurrently without external synchronization.

---

## Examples

### Example 1: Basic Copy

```cpp
#include <QJsonObject>
#include <QDebug>

int main()
{
    // Original JSON object
    QJsonObject original;
    original.insert("name", "Alice");
    original.insert("age", 30);

    // Create a copy
    QJsonObject copyObj = res(original);

    // Both objects contain the same keys/values
    qDebug() << "Original:" << original;
    qDebug() << "Copy:"     << copyObj;

    return 0;
}
```

### Example 2: Modifying the Copy (Copy-On-Write)

```cpp
#include <QJsonObject>
#include <QVariant>
#include <QDebug>

int main()
{
    QJsonObject person;
    person.insert("firstName", "Bob");
    person.insert("lastName", "Smith");

    // Copy via res()
    QJsonObject modified = res(person);

    // Modify only the copy; triggers a deep copy at this point
    modified.insert("age", 45);

    qDebug() << "Original:"  << person;    // No "age" field
    qDebug() << "Modified:"  << modified;  // Contains "age": 45

    return 0;
}
```

---

## Notes

- **Performance**: Calling `res()` is effectively a constant-time operation (until a write occurs) because of Qt’s implicit sharing.
- **Use Cases**:
  - When you want to expose a “snapshot” of a JSON object without risking unintended modifications to the original.
  - In threaded scenarios where each thread should work on its own copy.
- **Alternatives**: You can directly use the copy constructor (`QJsonObject copy(obj);`) or assignment operator (`copy = obj;`). This function simply wraps that pattern in a named utility.
- **Style**: Naming a function `res` is terse; consider a more descriptive name (e.g., `copyJsonObject`) in larger codebases for clarity.