# trainToBus

# `ReservationConverter::trainToBus`

Converts a JSON‑LD representation of a train reservation into an equivalent bus reservation by applying predefined type and property mappings. The conversion is performed recursively across the entire JSON structure using the `JsonLdFilterEngine`.

---

## Synopsis

```cpp
QJsonObject ReservationConverter::trainToBus(const QJsonObject &trainRes);
```

---

## Overview

`trainToBus` takes a Qt `QJsonObject` that describes a train reservation in JSON‑LD form and returns a new `QJsonObject` representing the same reservation “translated” to a bus reservation. Internally, it:

1. Copies the input JSON into a local object.
2. Instantiates a `JsonLdFilterEngine`.
3. Configures the engine with **type** and **property** mappings (`train_to_bus_type_map` and `train_to_bus_property_map`).
4. Applies `filterRecursive()` to rename, filter, or drop keys as specified.
5. Returns the filtered JSON object.

---

## Parameters

| Name        | Type                   | Description                                                  |
|:------------|:-----------------------|:-------------------------------------------------------------|
| `trainRes`  | `const QJsonObject &`  | Source JSON‑LD object representing a **TrainReservation**.   |

---

## Returns

**Type:** `QJsonObject`  
**Description:**  
A **new** `QJsonObject` containing the bus reservation. All supported keys and types from the original train reservation are mapped according to the configured mappings. Unmapped keys are dropped by default.

---

## Exceptions / Errors

This function itself does **not** throw, but the underlying `JsonLdFilterEngine` may emit exceptions if mappings or JSON structure are invalid:

| Exception Type             | Cause                                                                 |
|:---------------------------|:----------------------------------------------------------------------|
| `std::runtime_error`       | Generic failure in the filter engine (e.g. malformed JSON-LD).         |
| `MappingNotFoundException` | Encountered a type/property not present in the mapping configuration. |
| `QJsonParseError`          | Invalid JSON content inside `trainRes` (rare once it’s already a valid `QJsonObject`). |

---

## Examples

### Example 1: Simple Reservation Conversion

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QDebug>
#include "ReservationConverter.h"

// Assume train_to_bus_type_map and train_to_bus_property_map
// are populated at program initialization.

int main()
{
    // 1) Build a minimal train reservation JSON-LD
    QJsonObject trainReservation{
        {"@type",         "TrainReservation"},
        {"reservationNumber", "TR12345"},
        {"trainNumber",      "EXP200"},
        {"departureStation", "Central"},
        {"arrivalStation",   "Northville"},
        {"departureTime",    "2023-08-15T09:30:00"},
        {"arrivalTime",      "2023-08-15T12:45:00"}
    };

    // 2) Convert to bus reservation
    ReservationConverter converter;
    QJsonObject busReservation = converter.trainToBus(trainReservation);

    // 3) Print result
    qDebug() << QJsonDocument(busReservation)
                    .toJson(QJsonDocument::Indented);
    return 0;
}
```

**Expected Output** (pretty‑printed JSON):
```json
{
  "@type": "BusReservation",
  "reservationNumber": "TR12345",
  "busNumber": "EXP200",
  "departureStop": "Central",
  "arrivalStop": "Northville",
  "departureTime": "2023-08-15T09:30:00",
  "arrivalTime": "2023-08-15T12:45:00"
}
```

---

### Example 2: Nested Passenger Details

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QDebug>
#include "ReservationConverter.h"

int main()
{
    QJsonObject trainReservation{
        {"@type",           "TrainReservation"},
        {"reservationNumber","TR67890"},
        {"trainNumber",     "IC945"},
        {"departureStation","Gare du Nord"},
        {"arrivalStation",  "Lyon Part-Dieu"},
        {"departureTime",   "2023-09-01T14:00:00"},
        {"arrivalTime",     "2023-09-01T18:30:00"},
        {"passenger", QJsonObject{
            {"@type", "Person"},
            {"name",  "Alice Dupont"},
            {"age",    28}
        }}
    };

    ReservationConverter converter;
    QJsonObject busReservation = converter.trainToBus(trainReservation);

    qDebug() << QJsonDocument(busReservation)
                    .toJson(QJsonDocument::Indented);
    return 0;
}
```

**Expected Output**:
```jsonc
{
  "@type": "BusReservation",
  "reservationNumber": "TR67890",
  "busNumber": "IC945",
  "departureStop": "Gare du Nord",
  "arrivalStop": "Lyon Part-Dieu",
  "departureTime": "2023-09-01T14:00:00",
  "arrivalTime": "2023-09-01T18:30:00",
  // The nested Person object is untouched because 'Person' is not remapped:
  "passenger": {
    "@type": "Person",
    "name": "Alice Dupont",
    "age": 28
  }
}
```

---

## Notes

- **Input Immutability**: The original `trainRes` remains unchanged. All transformations apply to a copy.
- **Mapping Configuration**:  
  - **Type Map (`train_to_bus_type_map`)**  
    e.g. `{ "TrainReservation" → "BusReservation" }`  
  - **Property Map (`train_to_bus_property_map`)**  
    e.g.  
    ```cpp
    {
      {"trainNumber",      "busNumber"},
      {"departureStation", "departureStop"},
      {"arrivalStation",   "arrivalStop"},
      // …additional mappings…
    }
    ```
- **Recursive Behavior**: `filterRecursive()` traverses arrays and nested objects, enforcing mappings at every level.
- **Unmapped Keys**: By default, keys not listed in `train_to_bus_property_map` are removed. Adjust engine settings if you need to preserve extra fields.
- **Thread Safety**: Each call creates its own `JsonLdFilterEngine`; concurrent calls are safe so long as shared mapping tables are not modified on the fly.
- **Performance**: Operates in _O(n)_ time relative to the count of keys in the JSON payload—ideal for typical reservation messages.

# busToTrain

```markdown
# `busToTrain`

## Overview
`busToTrain` transforms a JSON-LD representation of a bus reservation into the corresponding train reservation format. It does so by leveraging a `JsonLdFilterEngine` with predefined type and property mappings (`bus_to_train_type_map` and `bus_to_train_property_map`). The method filters the incoming JSON recursively, applying the mappings to convert ontology terms and property names that are specific to bus reservations into their train-equivalent representations. This is useful when ingesting client data in a unified format or forwarding reservations to a train-related subsystem that expects a different schema.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `busRes` | `const QJsonObject &` | The JSON object representing a bus reservation, potentially containing nested structures. This object is copied internally and then transformed according to the bus-to-train mappings. |

## Returns
`QJsonObject` – A new JSON object where types and properties from the original bus reservation have been mapped to their train equivalents. The returned object reflects the structure after recursive filtering, and the original `busRes` remains unchanged.

## Exceptions/Errors
- No explicit exceptions are thrown by this function.
- Errors originating from the `JsonLdFilterEngine` (e.g., invalid mappings) would depend on the implementation of `filterRecursive`. Ensure the engine’s configuration is valid before calling this method to avoid undefined behavior.

## Examples

### Example 1: Converting a Simple Bus Reservation
```cpp
QJsonObject busReservation{
    {"@type", "BusReservation"},
    {"name", "Morning Express"},
    {"departureStation", "City A"},
    {"arrivalStation", "City B"}
};

QJsonObject trainReservation = converter.busToTrain(busReservation);
// trainReservation now contains the mapped train-oriented properties/types.
```

### Example 2: Handling Nested Structures
```cpp
QJsonObject busReservation{
    {"@type", "BusReservation"},
    {"ticket", QJsonObject{
        {"@type", "BusTicket"},
        {"seat", "12A"}
    }},
    {"passenger", QJsonObject{
        {"@type", "Person"},
        {"givenName", "Alex"}
    }}
};

QJsonObject trainReservation = converter.busToTrain(busReservation);
// The nested ticket and passenger objects are recursively filtered to train equivalents.
```

## Notes
- The method relies entirely on two mapping tables (`bus_to_train_type_map` and `bus_to_train_property_map`). Ensure these mappings are populated with every required bus-to-train translation before invocation.
- `JsonLdFilterEngine::filterRecursive` performs in-place transformations on the copied object; the original `busRes` remains unchanged.
- This conversion preserves any additional metadata not explicitly mapped, allowing pass-through data that is common between bus and train schemas.
- The `JsonLdFilterEngine` must be properly configured with the desired type/property mappings to avoid unexpected results (e.g., missing expected fields).

# addIataIdentifierPrefix

```markdown
# `addIataIdentifierPrefix`

## Overview
`addIataIdentifierPrefix` ensures that a given JSON object entry contains an IATA-prefixed identifier. It inspects the nested object stored under the provided key, locates the `identifier` field, and prefixes it with `iata:` if it already exists and is non-empty. This is useful in contexts where identifiers must explicitly denote their IATA origin before further processing or serialization.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `obj` | `QJsonObject &` | The JSON object whose entry will be updated. The function modifies this object in place. |
| `key` | `QLatin1StringView` | The key under which the target nested object is stored. The function only operates if this key exists and contains an object with an `identifier` field. |

## Returns
- **Type:** `void`  
- **Description:** This function does not return a value; it mutates the provided `QJsonObject` when an applicable `identifier` is found.

## Exceptions/Errors
- No exceptions are thrown explicitly.
- If `obj.value(key)` is not an object or the `identifier` field is missing/empty, the function safely performs no action.
- Since the method assumes valid JSON types, a mismatch will simply result in `o` being an empty `QJsonObject`, causing no update.

## Examples

### Example 1: Prefixing an existing identifier
```cpp
QJsonObject obj;
obj["flight"] = QJsonObject{
    {"identifier", "ABC123"},
    {"status", "scheduled"}
};

addIataIdentifierPrefix(obj, "flight");

// Result:
// obj["flight"] -> {"identifier": "iata:ABC123", "status": "scheduled"}
```

### Example 2: No change when identifier is missing
```cpp
QJsonObject obj;
obj["airport"] = QJsonObject{
    {"name", "Some Airport"}
};

addIataIdentifierPrefix(obj, "airport");

// Result:
// obj["airport"] remains {"name": "Some Airport"}
```

## Notes
- The function is declared `static`, indicating internal linkage; it is intended for use within the translation unit where it's defined.
- The helper uses `QLatin1String` literals (`"identifier"_L1`, `"iata:"_L1`) to avoid unnecessary Unicode conversions when handling ASCII strings.
- This method preserves unrelated fields inside the nested object and only mutates `identifier` when it is non-empty.
- Because it accesses `obj[key]` after modifying `o`, the key is reassigned to ensure the updated object replaces the previous entry inside `obj`.
```

# flightToTrain

```markdown
# `flightToTrain`

## Overview
`flightToTrain` converts a flight reservation JSON object into the shape expected for a train reservation by applying a set of type and property mappings and ensuring that key station/provider identifiers carry the appropriate IATA prefix. It operates through a `JsonLdFilterEngine` that rewrites the structure, followed by post-processing of nested station/provider identifiers.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `flightRes` | `const QJsonObject &` | The original flight reservation JSON object that should be transformed into a train reservation representation. The object is not modified directly; a copy is used for filtering and mutation before being returned. |

## Returns
- **Type:** `QJsonObject`  
- **Description:** A new JSON object representing the transformed reservation where flight-specific terms have been mapped to their train equivalents and key nested identifiers are ensured to be IATA-prefixed.

## Exceptions/Errors
- No exceptions are thrown explicitly by this function.
- Any failures (e.g., missing expected fields) result in partial output without throwing; the method assumes the provided JSON has the fields needed for the mappings. Missing nested objects simply remain unmodified.

## Examples

### Example 1: Basic conversion
```cpp
QJsonObject flightRes{
    {"@type", "FlightReservation"},
    {"reservationFor", QJsonObject{
        {"@type", "Flight"},
        {"provider", QJsonObject{{"name", "Airline"}, {"identifier", "XYZ"}}},
        {"departureStation", QJsonObject{{"name", "First Field"}, {"identifier", "AAA"}}},
        {"arrivalStation", QJsonObject{{"name", "Second Field"}, {"identifier", "BBB"}}}
    }}
};

QJsonObject trainLike = ReservationConverter::flightToTrain(flightRes);
```
Result: `trainLike` now uses the train-specific schema defined in `flight_to_train_type_map`/`property_map`, and all identifiers under `provider`, `departureStation`, and `arrivalStation` are prefixed with `iata:` (e.g., `"identifier": "iata:AAA"`).

### Example 2: No nested identifier
```cpp
QJsonObject flightRes{
    {"@type", "FlightReservation"},
    {"reservationFor", QJsonObject{
        {"@type", "Flight"},
        {"provider", QJsonObject{{"name", "Regional Carrier"}}},
        {"departureStation", QJsonObject{{"name", "Rural Airport"}}},
        {"arrivalStation", QJsonObject{{"name", "City Station"}}}
    }}
};

QJsonObject trainLike = ReservationConverter::flightToTrain(flightRes);
```
Result: The JSON structure is still mapped to a train reservation format. Because none of the nested objects had an `identifier`, no IATA prefixing occurs.

## Notes
- The function relies on `JsonLdFilterEngine` with externally defined mappings (`flight_to_train_type_map` and `flight_to_train_property_map`) to rewrite both `@type` and property names from flight semantics to train semantics.
- After filtering, the nested `reservationFor` object is retrieved to ensure that the `provider`, `departureStation`, and `arrivalStation` entries receive `iata:`-prefixed identifiers (using `addIataIdentifierPrefix`), safeguarding consistency for systems that expect an IATA-qualified identifier.
- The function works on a copy of the input object (`obj = flightRes`); modifications are performed on this copy before returning it, leaving the input unchanged.
- The helper `addIataIdentifierPrefix` is idempotent and safely skips entries that lack an `identifier` field or already have an empty value.
- Because the function mutates nested objects before reassigning them (`obj["reservationFor"_L1] = flight;`), it ensures the final object contains the updated nested data.
```