# readDepartureStation

# `readDepartureStation`

---

## Overview

The `readDepartureStation` function is a lightweight, inline helper that populates a given `TrainStation` object with departure‐station details extracted from a raw data record. It performs three primary steps:

1. **Name extraction** – Reads the UTF‑8 station name from the input record.  
2. **Identifier resolution** – Derives a standardized station identifier via `FcbUtil::fromStationIdentifier`.  
3. **Code sanitization** – Invokes `fixStationCode` to strip unreliable German UIC codes and enforce a “DE” country code when appropriate.

By centralizing these steps, callers can consistently ingest departure‐station information across different record types (`T`) without duplicating boilerplate logic.

---

## Function Signature

```cpp
template <typename T>
static inline void readDepartureStation(
    const T &data,
    StationCodeTable codeTab,
    TrainStation &station
);
```

---

## Parameters

| Name      | Type                       | Description                                                                                          |
|-----------|----------------------------|------------------------------------------------------------------------------------------------------|
| `data`    | `const T &`                | A source record containing at least:  
|           |                            | ­ • `data.fromStationNameUTF8` (station name, UTF‑8 encoded)  
|           |                            | ­ • Any fields required by `FcbUtil::fromStationIdentifier(codeTab, data)`                           |
| `codeTab` | `StationCodeTable`         | Lookup table or mapping structure used by `FcbUtil` to resolve a station identifier from the record. |
| `station` | `TrainStation &`           | Reference to an existing `TrainStation` object that will be updated in-place with departure info.    |

---

## Returns

```cpp
void
```

This function does **not** return a value; it mutates the provided `station` object directly.

---

## Exceptions / Error Handling

- **No explicit exceptions** are thrown by `readDepartureStation` itself.
- It assumes:
  - `data.fromStationNameUTF8` conversion to `QString` (or equivalent) is exception-safe.
  - `FcbUtil::fromStationIdentifier` and `fixStationCode` do not perform error‑throwing operations internally (or will propagate any thrown exceptions naturally).
- If your string or lookup utilities can throw (e.g., out‑of‑memory), such exceptions will bubble up to the caller.

---

## Examples

### Example 1: Basic Usage with a Plain Data Struct

```cpp
#include "FcbExtractor.h"       // for fixStationCode & readDepartureStation
#include "TrainStation.h"
#include "StationCodeTable.h"

struct RawRecord {
    QString fromStationNameUTF8;
    QString stationCodeField;   // e.g. numeric or UIC–style code
    // ... other fields ...
};

int main() {
    // Prepare a lookup table (populated elsewhere)
    StationCodeTable codeTab = loadStationCodeTable();

    // Simulate an incoming record
    RawRecord data;
    data.fromStationNameUTF8 = "München Hbf";
    data.stationCodeField    = "008025518";  // example UIC code

    // Create an empty TrainStation object
    TrainStation station;

    // Populate the station details
    readDepartureStation(data, codeTab, station);

    // After call:
    //   station.name()       == "München Hbf"
    //   station.identifier() == (resolved via FcbUtil::fromStationIdentifier)
    //   station.address().country() == "DE"      (if the identifier began with "uic:80")
    
    return 0;
}
```

---

### Example 2: Handling a Non‑UIC or Foreign Identifier

```cpp
#include "FcbExtractor.h"
#include "TrainStation.h"
#include "StationCodeTable.h"

struct ApiRecord {
    QByteArray fromStationNameUTF8;
    QString    customId;         // e.g. "RAD123"
};

int main() {
    StationCodeTable codeTab = /* ... initialize ... */;

    ApiRecord rec;
    rec.fromStationNameUTF8 = "Paris Gare du Nord";
    rec.customId            = "RAD123";

    TrainStation station;
    readDepartureStation(rec, codeTab, station);

    // After call:
    //   station.name()       == "Paris Gare du Nord"
    //   station.identifier() == "RAD123"
    //   station.address().country() remains unchanged (foreign station)
    return 0;
}
```

---

## Notes

- **Template Flexibility**  
  The function is a **template** over `T`, so any record type with the required fields (`fromStationNameUTF8` and whatever `FcbUtil` needs) may be used.
  
- **Inline & Static**  
  Declared `static inline` for potential performance benefits (in-header inclusion, reduced call‑overhead).

- **Dependency on `fixStationCode`**  
  After setting the raw identifier, `fixStationCode(station)` is called to:
  1. Strip UIC codes prefixed with `"uic:80"`, as they are known to be unreliable in Germany.  
  2. Force the station’s country to `"DE"` if such a UIC code was removed.  
  See [fixStationCode documentation](#) for full details.

- **Thread Safety**  
  The function itself does not introduce any static state; however, if multiple threads mutate the **same** `TrainStation` instance concurrently, external synchronization is required.

- **Extensibility**  
  - If additional unreliable prefixes (e.g. `"uic:81"`) or alternate country‐overrides are identified, update **only** the `fixStationCode` logic—`readDepartureStation` will pick up the changes automatically.  
  - To customize identifier lookup rules, extend or replace `FcbUtil::fromStationIdentifier`.

---

*End of documentation for `readDepartureStation`.*


# readDepartureStation

# FcbExtractor::readDepartureStation (template convenience overload)

```cpp
template <typename T>
static inline void FcbExtractor::readDepartureStation(
    const T &data,
    TrainStation &station
);
```

---

## Overview

This template overload is a thin convenience wrapper that extracts departure‐station information from any data type `T` which embeds its own station‐code lookup table (`data.stationCodeTable`).  It simply forwards to the more specific overload that takes an explicit `StationCodeTable` parameter.  By using this overload, callers do **not** need to pull out `stationCodeTable` themselves—`readDepartureStation` does it for you.

---

## Parameters

| Name      | Type         | Description                                                                                     |
|:----------|:-------------|:------------------------------------------------------------------------------------------------|
| `data`    | `const T&`   | Input object (e.g. `ReservationData`, `OpenTicketData`, etc.) that **must** contain a member named `stationCodeTable`. |
| `station` | `TrainStation&` | Output reference. On return, holds the populated departure‐station information (code, name, etc.). |

---

## Returns

**Type:** `void`  
**Description:**  
No return value. The parsed departure‐station details are written directly into the `station` argument.

---

## Exceptions / Error Handling

| Exception Type                  | Condition                                                                                                            |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------|
| `std::runtime_error`            | Thrown if required fields are missing in `data` or if a station‐code lookup in `data.stationCodeTable` fails.        |
| Implementation‑specific errors  | Any exceptions thrown by the underlying overload:  
```cpp
static inline void readDepartureStation(
    const T &data,
    const StationCodeTable &stationCodeTable,
    TrainStation &station
);
```  
| 
| (e.g. validation failures, parsing errors, etc.) | 

---

## Examples

### Example 1: Extracting from a `ReservationDataV1` Instance

```cpp
#include "FcbExtractor.h"
#include "ReservationDataV1.h"  // e.g. FCB_VERSIONED(ReservationData)
#include "TrainStation.h"
#include <iostream>

int main() {
    // 1) Prepare a versioned ReservationData object
    ReservationDataV1 reservation{};
    reservation.departureStation.code = "MUC";
    reservation.departureStation.name = "Munich Hbf";
    // …populate reservation.stationCodeTable and other required fields…

    // 2) Extract departure station via the template overload
    TrainStation departureStation;
    try {
        FcbExtractor::readDepartureStation(reservation, departureStation);
        std::cout << "Departure code: "
                  << departureStation.code.toStdString()
                  << ", name: "
                  << departureStation.name.toStdString()
                  << std::endl;
    }
    catch (const std::exception &ex) {
        std::cerr << "Error reading departure station: " << ex.what() << std::endl;
        return 1;
    }

    return 0;
}
```

### Example 2: Extracting from an `OpenTicketDataV2` Instance

```cpp
#include "FcbExtractor.h"
#include "OpenTicketDataV2.h"   // e.g. FCB_VERSIONED(OpenTicketData)
#include "TrainStation.h"
#include <QDebug>

void processOpenTicket(const OpenTicketDataV2 &openTicket) {
    // Wrap-up not needed—this overload reads directly from the struct
    TrainStation departureStation;

    // Extract departure-station information
    FcbExtractor::readDepartureStation(openTicket, departureStation);

    // Use the extracted data
    qDebug() << "Departing from:"
             << departureStation.code
             << "(" + departureStation.name + ")";
}
```

---

## Notes

- **Automatic lookup‑table forwarding**  
  This overload requires that `T` exposes a member named `stationCodeTable` (of type `StationCodeTable` or equivalent).  It forwards both `data` and `data.stationCodeTable` to the lower‑level overload which does the real parsing.
- **Header‐only, inline**  
  Being `static inline`, this function is defined in a header and optimized away at compile time—there is no runtime dispatch overhead.
- **Concept requirements on `T`**  
  - Must have a member `stationCodeTable` supporting necessary lookup operations.  
  - Must be compatible with the typed overload:
    ```cpp
    static inline void readDepartureStation(
        const T &data,
        const StationCodeTable &stationCodeTable,
        TrainStation &station
    );
    ```
- **Non‑thread‑safe lookups**  
  If multiple threads share a mutable `stationCodeTable` inside `data`, external synchronization is required.
- **Default‐constructed `TrainStation`**  
  Any fields in `station` not explicitly set by the extractor will remain in their default‐constructed state. Always start with a fresh `TrainStation` instance.

---

## See Also

- **Variant‐based overload:**  
  `void FcbExtractor::readDepartureStation(const QVariant &doc, TrainStation &station);`
- **Typed overloads with explicit table:**  
  ```cpp
  static inline void readDepartureStation(
      const ReservationData &data,
      const StationCodeTable &stationCodeTable,
      TrainStation &station
  );
  static inline void readDepartureStation(
      const OpenTicketData  &data,
      const StationCodeTable &stationCodeTable,
      TrainStation &station
  );
  ```
- `FcbExtractor::readArrivalStation(...)`  
- `FcbExtractor::readPassengerInfo(...)`  
- `VariantVisitor` utility in the FCB extraction framework.

# readArrivalStation

```markdown
# `readArrivalStation`

---

## Overview

`readArrivalStation` is a small, in‑header utility function that populates a `TrainStation` object with arrival‐station information extracted from a generic data record. It performs three steps in order:

1. **Set the human‑readable station name** from the UTF‑8 field in the record.  
2. **Compute and assign the station identifier** via `FcbUtil::toStationIdentifier` using a lookup table (`StationCodeTable`).  
3. **Sanitize the identifier** (if needed) by calling `fixStationCode`, which strips unreliable German UIC codes (prefix `"uic:80"`) and forces the country to `"DE"`.

This function is typically used when parsing FCB (Fahrplanauskunft‑based) data feeds to read the arrival station of a train service.

---

## Signature

```cpp
template <typename T>
static inline void readArrivalStation(
    const T &data,
    StationCodeTable codeTab,
    TrainStation   &station
);
```

---

## Parameters

| Name      | Type                     | Description                                                                                                                                    |
| --------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`    | `const T &`              | A reference to a record of type `T` (e.g. a parsed FCB line struct). The record **must** provide at least:  
|           |                          | - `QString toStationNameUTF8;`  
|           |                          | - Any other fields used by `FcbUtil::toStationIdentifier(codeTab, data)`.                                                                     |
| `codeTab` | `StationCodeTable`       | A lookup table that maps raw station codes (in `data`) to canonical station identifiers.                                                         |
| `station` | `TrainStation &`         | The destination `TrainStation` object to be populated. On return, its name, identifier, and (potentially) country will be set or normalized.   |

---

## Returns

```cpp
void
```
This function does **not** return a value. It mutates the `station` instance in place.

---

## Exceptions / Error Handling

- **No explicit exceptions** are thrown by `readArrivalStation` itself.
- Underlying Qt operations (e.g. `QString` assignments, `startsWith`) or custom string wrappers **may** throw (e.g. out‑of‑memory), and those will propagate naturally.
- It is the caller’s responsibility to ensure `data` contains valid fields for name and identifier lookup.

---

## Examples

### Example 1: Basic Arrival‑Station Parsing

```cpp
#include "FcbUtil.h"
#include "TrainStation.h"
#include "FcbExtractor.h"      // for fixStationCode
#include "StationCodeTable.h"

// Example record type from an FCB feed:
struct FcbArrivalRecord {
    QString toStationNameUTF8;
    QString arrivalStationCode;
    // ... other fields ...
};

int main() {
    // 1) Prepare the data record
    FcbArrivalRecord rec;
    rec.toStationNameUTF8   = QString::fromUtf8("Berlin Hbf");
    rec.arrivalStationCode  = "8002549";  // raw UIC code

    // 2) Load or build your station‐code mapping table
    StationCodeTable codeTab = StationCodeTable::loadDefault();

    // 3) Create an empty TrainStation
    TrainStation station;

    // 4) Populate with readArrivalStation
    readArrivalStation(rec, codeTab, station);

    // 5) Inspect results
    qDebug() << "Name:       " << station.name();        // "Berlin Hbf"
    qDebug() << "Identifier: " << station.identifier();  // "" (stripped by fixStationCode)
    qDebug() << "Country:    " << station.address().country(); // "DE"

    return 0;
}
```

---

### Example 2: Non‑UIC Code (No Stripping)

```cpp
#include "FcbUtil.h"
#include "TrainStation.h"
#include "FcbExtractor.h"
#include "StationCodeTable.h"

struct FcbArrivalRecord {
    QString toStationNameUTF8;
    QString arrivalStationCode;
};

int main() {
    FcbArrivalRecord rec;
    rec.toStationNameUTF8   = QString::fromUtf8("Zurich HB");
    rec.arrivalStationCode  = "ZRH";  // Swiss station code

    StationCodeTable codeTab = StationCodeTable::loadDefault();
    TrainStation station;

    // Pre‑set a foreign country to show it remains untouched:
    PostalAddress addr;
    addr.setAddressCountry("CH");
    station.setAddress(addr);

    readArrivalStation(rec, codeTab, station);

    // Since "ZRH" is not a German UIC "uic:80xxxxx", fixStationCode leaves it alone:
    qDebug() << station.name();        // "Zurich HB"
    qDebug() << station.identifier();  // e.g. "ZRH"
    qDebug() << station.address().country(); // "CH"
    return 0;
}
```

---

## Notes

- **Template Requirements**  
  The type `T` must expose at least `toStationNameUTF8` and any fields consumed by `FcbUtil::toStationIdentifier`. If you extend or change your feed format, update both `FcbUtil` and this function accordingly.

- **In‑Place Mutation**  
  The `station` parameter is modified directly. No new `TrainStation` is created or returned.

- **Dependency on `fixStationCode`**  
  After setting the raw identifier, `fixStationCode` is invoked to enforce German UIC‑code stripping (`"uic:80…"` prefixes) and to set the country to `"DE"` when stripping occurs. See [fixStationCode documentation](#) for full details.

- **Thread Safety**  
  Neither this function nor `TrainStation` is guaranteed thread‑safe. Concurrent updates to the same `TrainStation` object must be externally synchronized.

- **Performance**  
  Being `static inline`, the compiler will (in most cases) optimize out the function call overhead. However, `StationCodeTable` is passed by value—ensure your `StationCodeTable` is cheaply copyable or consider passing it by reference if performance profiling deems it necessary.

- **Future Extensibility**  
  - To support additional unreliable code prefixes for other countries, extend the logic in `fixStationCode`.  
  - If station‑name transformations (e.g. normalization, diacritics) become necessary, consider adding those steps here or in a separate helper before setting `station.name()`.

---
```

# readArrivalStation

```markdown
# FcbExtractor::readArrivalStation<T>

```cpp
namespace FcbExtractor {
    /**
     * @brief Templated convenience overload that extracts arrival‑station information
     *        from any FCB data type exposing a stationCodeTable.
     *
     * Internally forwards to the more detailed overload:
     *   readArrivalStation(const T& data,
     *                      const StationCodeTable& table,
     *                      TrainStation& station);
     *
     * @tparam T    Any FCB data structure (e.g. ReservationData or OpenTicketData)
     *              that contains both an arrival‐station descriptor and a
     *              stationCodeTable lookup member.
     * @param data   Reference to the FCB data instance.
     * @param station Reference to a TrainStation struct to be populated.
     */
    template <typename T>
    static inline void readArrivalStation(const T &data, TrainStation &station)
    {
        readArrivalStation(data, data.stationCodeTable, station);
    }
}
```

---

## Overview

`FcbExtractor::readArrivalStation<T>` is a header‑only, templated helper function that reads and populates arrival‑station details from an FCB reservation or open‑ticket data object. By forwarding to the underlying overload that accepts an explicit station‑code lookup table, it relieves client code from having to pass the table manually.

---

## Parameters

| Name      | Type         | Description                                                                                  |
| :-------- | :----------- | :------------------------------------------------------------------------------------------- |
| `data`    | `const T&`   | An FCB data object (e.g. `ReservationData` or `OpenTicketData`) that must provide:         |
|           |              | • An arrival‐station field/structure                                                          |
|           |              | • A `stationCodeTable` member containing the code‑to‑station lookup table                     |
| `station` | `TrainStation&` | Output parameter. On return, this struct is populated with the arrival‐station code, name, and location. |

---

## Return Value

```cpp
void
```

No return value. Upon successful completion, the `station` parameter is fully populated. All errors are reported via exceptions.

---

## Exceptions / Error Handling

| Exception Type           | Condition                                                                                        |
| :----------------------- | :----------------------------------------------------------------------------------------------- |
| `std::invalid_argument`  | The underlying overload determines that required arrival‑station fields are missing or invalid. |
| `std::runtime_error`     | An error occurred during field parsing or station‑code lookup fail (e.g. code not found).       |
| `Q_ASSERT` (debug only)  | Internal invariant violated (e.g. stationCodeTable member missing or incorrect type).           |

---

## Examples

### Example 1: Reading from a ReservationData Object

```cpp
#include "FcbExtractor.h"
#include "TrainStation.h"
#include "ReservationData.h"

void handleReservation(const ReservationData &res)
{
    TrainStation arrival;
    try {
        // The templated overload picks up res.stationCodeTable automatically
        FcbExtractor::readArrivalStation(res, arrival);

        qDebug() << "Reservation arrives at:"
                 << arrival.name()
                 << "(" << arrival.code() << ")"
                 << "located at" << arrival.location();
    }
    catch (const std::exception &ex) {
        qWarning() << "Failed to extract arrival station:" << ex.what();
        // Error handling…
    }
}
```

### Example 2: Reading from an OpenTicketData Object

```cpp
#include "FcbExtractor.h"
#include "TrainStation.h"
#include "OpenTicketData.h"

void handleOpenTicket(const OpenTicketData &ticket)
{
    TrainStation arrival;
    // No try/catch here – let caller handle exceptions if needed
    FcbExtractor::readArrivalStation(ticket, arrival);

    if (!arrival.code().isEmpty()) {
        // Display or process arrival station info
        displayArrivalInfo(arrival);
    }
    else {
        qWarning() << "Open ticket has no arrival station!";
    }
}
```

---

## Notes

- **Forwarding Logic**  
  This templated overload simply extracts the embedded `stationCodeTable` from `data` and calls the core implementation:
  ```cpp
  readArrivalStation(data, data.stationCodeTable, station);
  ```
- **Type Requirements**  
  The template parameter `T` **must** expose:
  1. An arrival‐station descriptor (field/structure) for parsing.  
  2. A `stationCodeTable` member providing code→station lookups.
- **Versioned Support**  
  The actual parsing is handled by the version‑specific overloads of `readArrivalStation`, which deal with differences in FCB data schema.
- **Header‑Only & Inline**  
  Defined as `static inline` in the header; no additional linkage or translation‑unit dependencies.
- **Thread Safety**  
  Safe to call concurrently on distinct `TrainStation` instances; no shared mutable state is used.
- **Error Propagation**  
  Any parsing or lookup failure throws an exception. In debug builds, `Q_ASSERT` may trigger if an internal invariant is broken.

---

## See Also

- `FcbExtractor::readArrivalStation(const QVariant&, TrainStation&)`  
- `FcbExtractor::readDepartureStation<T>(const T&, TrainStation&)`  
- `FcbExtractor::readTrainNumber(const QVariant&, QString&)`  
- **TrainStation** (data structure)  
- Qt Documentation: [QVariant](https://doc.qt.io/qt-5/qvariant.html)

---

*Document generated on:* 2023‑08‑XX  
*Author:* FCB Integration Team / Internal SDK Docs  
```