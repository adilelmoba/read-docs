# startDateTime

# `SortUtil::startDateTime`

Retrieves a normalized start date/time for a variety of JSON‑LD reservation or event–related objects wrapped in a `QVariant`. This utility is used to drive sorting, filtering, or display logic by standardizing disparate start‑time representations into a single `QDateTime` value.

---

## Overview

`startDateTime` inspects the runtime type of the provided `QVariant` (using JSON‑LD type checks via `JsonLd::isA`/`JsonLd::canConvert`) and extracts the most appropriate “start” timestamp for that object. It supports reservation types (e.g., hotels, cars, taxis), underlying travel segments (flights, trains, buses, boats), general events, tickets, and program memberships. If no known type is matched, it returns an invalid (null) `QDateTime`.

---

## Function Signature

```cpp
QDateTime SortUtil::startDateTime(const QVariant &elem);
```

---

## Parameters

| Name   | Type                | Description                                                                                  |
|--------|---------------------|----------------------------------------------------------------------------------------------|
| `elem` | `const QVariant&`   | A QVariant containing a JSON‑LD object. Must represent one of the supported types (e.g., `FoodEstablishmentReservation`, `Flight`, `Event`, `Ticket`, etc.). |

---

## Returns

**Type:** `QDateTime`

Returns the “start” date/time for the object wrapped in `elem`, determined by its JSON‑LD type:

- **Reservations**  
  - `FoodEstablishmentReservation`: `startTime()`  
  - `LodgingReservation`: end of the check‑in day (23:59:59) at the lodging’s timezone  
  - `RentalCarReservation` / `TaxiReservation`: pickup time  
  - Generic `Reservation` (via `.reservationFor()`): delegates to nested object  
  - `TouristAttractionVisit`: `arrivalTime()`

- **Reservation‑For Types**  
  - `Flight`: departure time (or boarding time if departure is invalid; else end‑of‑day at departure‑airport timezone)  
  - `TrainTrip` / `BusTrip`: departure time (or end‑of‑day if time is invalid)  
  - `BoatTrip`: departure time  
  - `Event`: start date (as a full-day `QDateTime`)

- **Tickets/Passes**  
  - `Ticket` / `ProgramMembership`: `validFrom()`

If `elem` does not match any of these types, an invalid (null) `QDateTime` is returned.

---

## Exceptions / Error Handling

This function does **not** throw exceptions on its own. However, it relies on:

- `JsonLd::isA` / `JsonLd::canConvert` / `JsonLd::convert` for type checks and conversions.
- `KnowledgeDb::timezoneForAirport` to fetch an airport time zone.

Any exceptions or error states must be handled by those underlying utilities if they occur (e.g., invalid conversions, database lookups). In typical use, an unrecognized or malformed `elem` simply yields an invalid `QDateTime`.

---

## Examples

### Example 1: Sorting a List of Reservations

```cpp
#include <QVariant>
#include <QDateTime>
#include <algorithm>
#include "sortutil.h"

// Assume `reservations` is a QList<QVariant> of mixed reservation objects.
QList<QVariant> reservations = fetchReservationsFromJsonLd();

std::sort(reservations.begin(), reservations.end(),
    [](const QVariant &a, const QVariant &b) {
        return SortUtil::startDateTime(a) < SortUtil::startDateTime(b);
    });

for (const QVariant &res : reservations) {
    qDebug() << "Starts at:" << SortUtil::startDateTime(res).toString(Qt::ISODate);
}
```

### Example 2: Displaying Next Upcoming Flight

```cpp
#include <QVariant>
#include <QDateTime>
#include <QDebug>
#include "sortutil.h"

QVariant flightVariant = loadJsonLdObject("flightItem");  // Contains a Flight
QDateTime start = SortUtil::startDateTime(flightVariant);

if (start.isValid() && start > QDateTime::currentDateTime()) {
    qDebug() << "Next flight departs on" << start.toString("yyyy-MM-dd hh:mm z");
} else {
    qDebug() << "No upcoming departure time available.";
}
```

---

## Notes

- **End‑of‑Day Fallback**  
  For some types (e.g., hotel check‑in, flights/trains/buses without explicit times), the function uses `23:59:59` on the relevant date to ensure these all‑day or “unknown‑time” items sort to the end of that day.

- **Time Zone Preservation**  
  - If the source object’s `QDateTime` has a `Qt::TimeZone` spec, that time zone is preserved.  
  - For flights, if departure time is unavailable but departure airport IATA code is known, it queries `KnowledgeDb::timezoneForAirport` to assign a zone to the fallback end‑of‑day timestamp.

- **Chaining via `reservationFor()`**  
  Generic `Reservation` instances are unwrapped to their underlying “for” object (e.g., a `Flight` or `Event`) and re‑processed to derive a meaningful start date/time.

- **Invalid Return**  
  An invalid `QDateTime` (`QDateTime{}`) indicates an unrecognized type or missing data. Callers should always check `.isValid()` before using the returned value.

---

*Documentation generated on demand. Last reviewed: [Date]*

# endDateTime

# `endDateTime`

Returns a normalized end date/time for a wide variety of reservation, transportation, event, and ticket/pass types wrapped in a `QVariant`. This function is primarily used for sorting or comparing items by their effective “end” timestamp.

---

## Overview

`SortUtil::endDateTime(const QVariant &elem)` inspects the dynamic type of the supplied `QVariant` (using JSON-LD type checks) and extracts or computes a `QDateTime` representing when that item ends. Supported types include:

- **Reservations** (food, car rental, lodging, attractions, general)
- **Events** (sports, concerts, etc.)
- **Transportation** (flights, trains, buses, boats)
- **Tickets/Passes** (general tickets, program memberships)

If the element’s end‑time field is missing or invalid, sensible defaults are applied (e.g. end-of-day at 23:59:59 or start-of-day at 00:00:00). If the type is unrecognized, an invalid `QDateTime` is returned.

---

## Function Signature

```cpp
QDateTime SortUtil::endDateTime(
    const QVariant &elem
);
```

---

## Parameters

| Name   | Type                | Description                                                                 |
|:-------|:--------------------|:----------------------------------------------------------------------------|
| `elem` | `const QVariant&`   | A JSON-LD–wrapped object (reservation, event, trip, ticket, etc.). The function uses `JsonLd::isA`, `JsonLd::canConvert`, and `elem.value<T>()` or `JsonLd::convert<T>()` to identify and extract the underlying data type. |

---

## Returns

**Type:** `QDateTime`  
**Description:**  
- A valid `QDateTime` marking the end or departure of the element.  
- If the element type is unsupported or no end-time information can be determined, an invalid `QDateTime` (`!isValid()`) is returned.

---

## Exceptions / Errors

This function does **not** throw C++ exceptions. Any JSON-LD type mismatches or missing fields are handled implicitly by returning fallback times or an invalid `QDateTime`.  
However, you should ensure:

- The passed `QVariant` actually contains a JSON-LD object of a supported type.
- Your application checks `QDateTime::isValid()` on the result when in doubt.

---

## Usage Examples

### Example 1: Sorting Reservations by End Time

```cpp
#include <QList>
#include <QVariant>
#include <QDateTime>
#include "SortUtil.h"

void sortReservationsByEndTime(QList<QVariant> &reservations)
{
    std::sort(reservations.begin(), reservations.end(),
              [](const QVariant &lhs, const QVariant &rhs) {
                  return SortUtil::endDateTime(lhs) < SortUtil::endDateTime(rhs);
              });
}

// ...

// Suppose you have a QList<QVariant> of various reservation types:
QList<QVariant> myReservations = /* populated from JSON-LD source */;
sortReservationsByEndTime(myReservations);

// Now `myReservations` is ordered by their computed endDateTime.
```

### Example 2: Displaying the End Time of a Flight or Default End-of-Day

```cpp
#include <QVariant>
#include <QDateTime>
#include <QDebug>
#include "SortUtil.h"

void printFlightEndTime(const QVariant &flightVariant)
{
    QDateTime dtEnd = SortUtil::endDateTime(flightVariant);
    if (!dtEnd.isValid()) {
        qWarning() << "Unable to determine end time for flight.";
    } else {
        qDebug() << "Flight ends on:"
                 << dtEnd.toString(Qt::ISODateWithMs);
    }
}

// ...

// flightVariant is a QVariant wrapping a Flight JSON-LD object
printFlightEndTime(flightVariant);
```

---

## Notes & Implementation Details

1. **Reservation Types**  
   - **FoodEstablishmentReservation**: Uses `endTime()`.  
     - If `endTime` is invalid, assumes the reservation ends at `23:59:59` on the same day as `startTime().date()`.  
   - **RentalCarReservation**: Uses `dropoffTime()`.  
   - **LodgingReservation**:  
     - Always treats check-out as the first moment of the day: `00:00:00` on `checkoutTime().date()`.  
     - Preserves the time zone if `hotel.checkoutTime().timeSpec() == Qt::TimeZone`.  
   - **Generic Reservation**: If `elem` can convert to `Reservation`, fetches `.reservationFor()` and recurses.

2. **Attraction Visits**  
   - **TouristAttractionVisit**: Uses `departureTime()`.

3. **Events & Transportation**  
   - **Event**: Uses `endDate()`.  
   - **Flight**:  
     - If `arrivalTime()` is valid, returns it.  
     - Otherwise defaults to end-of-day (`23:59:59`) on `departureDay()` using the time zone of the arrival airport (via `KnowledgeDb::timezoneForAirport(...)`).  
   - **TrainTrip**: Similar to flights but without time‑zone adjustments (defaults to `23:59:59` on `departureDay()`).  
   - **BusTrip** / **BoatTrip**: Use `arrivalTime()`.

4. **Tickets & Passes**  
   - **Ticket** / **ProgramMembership**: Use `validUntil()`.

5. **Fallback**  
   - If none of the `JsonLd::isA<…>` or `JsonLd::canConvert<…>` checks match, the function returns a default-constructed (invalid) `QDateTime`.

6. **Time Zone Handling**  
   - Lodging check-outs and flight fallbacks carefully preserve or assign appropriate time zones to ensure correct sorting across different locales.

---

_By centralizing all end‑time logic in one utility, `SortUtil::endDateTime` simplifies maintenance, ensures consistent defaults, and makes sorting or filtering by “when something ends” straightforward across diverse domain objects._

# isBefore

# `SortUtil::isBefore`

Compares two JSON‑LD objects (wrapped in `QVariant`) and determines if the first should sort before the second. It implements a multi‑stage comparison that yields a deterministic, user‑friendly ordering of reservations, events, tickets, etc.

---

## Overview

`SortUtil::isBefore` is a rich comparator that primarily orders items by their **start date/time**. When two items share the same start date/time **and** are of the same reservation type, it applies a cascade of tie‑breakers:

1. **Lodging reservations**: Compare end date/time so that shorter stays come first.  
2. **Multi‑traveler reservations** for the same trip/event (`reservationFor`):  
   - First sort by traveler name (`underName`).  
   - If the traveler is the same, sort by ticket name (`reservedTicket.name`) for a stable order.  

If none of these special cases apply, it simply falls back to comparing start date/times.

---

## Function Signature

```cpp
bool SortUtil::isBefore(
    const QVariant &lhs,
    const QVariant &rhs
);
```

---

## Parameters

| Name  | Type               | Description                                                                                             |
|:------|:-------------------|:--------------------------------------------------------------------------------------------------------|
| `lhs` | `const QVariant&`  | Left‑hand side JSON‑LD object (e.g. a reservation, event, ticket).                                      |
| `rhs` | `const QVariant&`  | Right‑hand side JSON‑LD object (e.g. a reservation, event, ticket).                                     |

*Both `lhs` and `rhs` should contain types supported by `SortUtil::startDateTime` / `SortUtil::endDateTime` (e.g. `Reservation`, `Event`, `Ticket`, etc.).*

---

## Returns

**Type:** `bool`  
**Description:**  
- Returns `true` if `lhs` should appear before `rhs` in sorted order.  
- Returns `false` otherwise.

---

## Exceptions / Error Handling

- **No exceptions thrown.** All JSON‑LD type checks (`JsonLd::isA`, `JsonLd::canConvert`) and conversions (`JsonLd::convert`) are safe and do not throw.
- **Fallback behavior:**  
  - If either variant does not contain a recognized type, or if none of the tie‑breaker conditions apply, `isBefore` simply compares the start date/time of each object via `SortUtil::startDateTime(lhs) < SortUtil::startDateTime(rhs)`.

---

## Usage Examples

### Example 1: Sorting a Mixed List of Reservations

```cpp
#include <QVariant>
#include <QList>
#include <algorithm>
#include <QDebug>
#include "SortUtil.h"

int main()
{
    // A collection of hotel, flight, car, and event reservations (as QVariant JSON‑LD objects)
    QList<QVariant> items = fetchReservationsFromJsonLd();

    // Sort by start time (primary) and apply tie‑breakers for equality
    std::sort(items.begin(), items.end(),
              [](const QVariant &a, const QVariant &b) {
                  return SortUtil::isBefore(a, b);
              });

    // Print sorted results
    for (const auto &item : items) {
        qDebug() << SortUtil::startDateTime(item).toString(Qt::ISODate)
                 << item.userTypeName();
    }

    return 0;
}
```

### Example 2: Ensuring Stable Order for a Multi‑Traveler Reservation

```cpp
#include <QVariant>
#include <QList>
#include <algorithm>
#include <QDebug>
#include "SortUtil.h"

int main()
{
    // Load multiple ticket reservations under different travelers but same flight
    QList<QVariant> multiTraveler = loadMultiTravelerReservations();

    // All start times are identical -> isBefore uses traveler name and then ticket name
    std::sort(multiTraveler.begin(), multiTraveler.end(),
              [](const QVariant &lhs, const QVariant &rhs) {
                  return SortUtil::isBefore(lhs, rhs);
              });

    // Display the sorted traveler & ticket names
    for (const auto &var : multiTraveler) {
        auto res    = JsonLd::convert<Reservation>(var);
        auto person = res.underName().value<Person>();
        auto ticket = res.reservedTicket().value<Ticket>();
        qDebug() << person.name() << ":" << ticket.name();
    }

    return 0;
}
```

---

## Notes & Implementation Details

- **Primary Sort Key**  
  `startDateTime(lhs) < startDateTime(rhs)`  
  (`SortUtil::startDateTime` extracts a normalized start timestamp for various JSON‑LD types.)

- **Tie‑Breaker Preconditions**  
  The following secondary rules apply **only if** all three conditions are met:
  1. `startDateTime(lhs) == startDateTime(rhs)`  
  2. `lhs.userType() == rhs.userType()`  
  3. Both `lhs` and `rhs` can convert to a `Reservation` (`JsonLd::canConvert<Reservation>`).

- **Tier 1: Lodging Reservations**  
  If both are `LodgingReservation` and have valid end date/times:
  ```cpp
  return endDateTime(lhs) < endDateTime(rhs);
  ```
  (`SortUtil::endDateTime` yields a normalized checkout timestamp.)

- **Tier 2: Multi‑Traveler Reservations**  
  When two reservations share the same underlying booking (`reservationFor`):
  1. Compare traveler names (`underName().value<Person>().name()`).
  2. If traveler names match, compare ticket names (`reservedTicket().value<Ticket>().name()`).

- **Stability Guarantee**  
  Exhausting all tie‑breakers ensures a deterministic ordering—even when start and end times coincide.

- **Fallback**  
  If none of the above tie‑breakers apply, or if either object is not a convertible `Reservation`, `isBefore` reverts to comparing only start times.

- **Dependencies**  
  - `SortUtil::startDateTime(const QVariant&)`  
  - `SortUtil::endDateTime(const QVariant&)`  
  - JSON‑LD helpers: `JsonLd::isA`, `JsonLd::canConvert`, `JsonLd::convert`  
  - `MergeUtil::isSame` for checking identical `reservationFor` objects  

---

*Documentation generated on demand. Last reviewed: [Date]*

# hasStartTime

# `SortUtil::hasStartTime`

Determines whether a given JSON‑LD element (wrapped in a `QVariant`) carries a valid start or departure time. This is typically used to filter or sort heterogeneous reservation/trip objects by their scheduled beginning.

---

## Overview

`SortUtil::hasStartTime` inspects the provided `QVariant` and checks for a valid start/departure time according to its schema type. It handles:

- **FoodEstablishmentReservation** (`startTime`)
- **Reservation** (delegates to the `reservationFor` sub‑object)
- **TrainTrip**, **BusTrip**, **Flight** (`departureTime`)
- Any other JSON‑LD type via a generic `startDateTime` lookup

By returning `true` only if a valid `QDateTime` is present, this utility lets you quickly identify elements you can meaningfully sort or filter by time.

---

## Parameters

| Name   | Type            | Description                                                                                                                                      |
|:-------|:----------------|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| `elem` | `const QVariant&` | A JSON‑LD entity wrapped in a `QVariant`. Supported types (checked via `JsonLd::isA`/`JsonLd::canConvert`) include reservations and trip objects. |

---

## Returns

| Return Type | Description                                                                                         |
|:------------|:----------------------------------------------------------------------------------------------------|
| `bool`      | `true` if `elem` contains a valid start or departure `QDateTime`; otherwise `false`.               |

---

## Exceptions / Errors

- This function **does not throw**.  
- All conversions (`JsonLd::convert`) are guarded by `JsonLd::canConvert` checks.
- If `startDateTime(elem)` fails to find or parse a date/time, it returns an invalid `QDateTime`, causing this function to return `false`.

---

## Examples

### Example 1: Checking a FoodEstablishmentReservation

```cpp
#include <QVariant>
#include <QDateTime>
#include "SortUtil.h"
#include "FoodEstablishmentReservation.h"

QVariant reservationVar = /* JSON‑LD payload parsed into QVariant */;
if (SortUtil::hasStartTime(reservationVar)) {
    auto foodRes = reservationVar.value<FoodEstablishmentReservation>();
    qDebug() << "Restaurant reservation at:"
             << foodRes.startTime().toString(Qt::ISODate);
} else {
    qDebug() << "No valid restaurant reservation start time found.";
}
```

### Example 2: Handling a Nested Reservation (e.g., Trip Reservation)

```cpp
#include <QVariant>
#include "SortUtil.h"
#include "Reservation.h"
#include "TrainTrip.h"

QVariant tripReservationVar = /* QVariant wrapping a Reservation whose reservationFor is a TrainTrip */;
if (SortUtil::hasStartTime(tripReservationVar)) {
    // The call below will internally inspect the TrainTrip.departureTime()
    qDebug() << "This reservation has a valid departure time.";
} else {
    qDebug() << "No departure/start time available for this reservation.";
}
```

### Example 3: Fallback to Generic startDateTime

```cpp
#include <QVariant>
#include "SortUtil.h"

// Some custom JSON‑LD type that exposes "startDateTime"
QVariant customElem = /* QVariant of a generic thing with a startDateTime property */;
bool hasTime = SortUtil::hasStartTime(customElem);
qDebug() << "Custom element has startDateTime?" << hasTime;
```

---

## Notes

- **Type Precedence**: The function checks specific schema types in a fixed order (reservations & trips before the generic fallback).
- **Recursive Reservation Handling**: For a `Reservation`, it delegates to the `.reservationFor()` object, allowing nested reservations (e.g., flight bookings, restaurant bookings) to be normalized under one call.
- **Extension**: To support additional JSON‑LD types (e.g., `MovieEvent`, `Concert`), insert an `if (JsonLd::isA<YourType>(elem))` block before the generic fallback.
- **No Side‑Effects**: This checker does not modify `elem`; it only reads and validates date/time properties.
- **Invalid Times**: It relies on `QDateTime::isValid()`; any malformed or missing date/time will cause a `false` result without throwing an error.

---

*End of documentation for `SortUtil::hasStartTime`.*

# hasEndTime

# `SortUtil::hasEndTime`

Determines whether a given JSON‑LD element (wrapped in a `QVariant`) carries a valid “end time” (or equivalent) based on its schema type. The method handles various reservation and trip types and falls back to a generic end‑time lookup if no specialized mapping applies.

---

## Table of Contents

1. [Overview](#overview)  
2. [Signature](#signature)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`hasEndTime` inspects the runtime type of the JSON‑LD object contained in a `QVariant` and checks whether it has a valid “end time” or equivalent property:

| Schema Type                       | Time Property Checked    |
|-----------------------------------|--------------------------|
| `FoodEstablishmentReservation`    | `endTime()`              |
| `LodgingReservation`              | `checkoutTime()`         |
| `Reservation` (generic)           | Recurses on `reservationFor()` |
| `TrainTrip`                       | `arrivalTime()`          |
| `Flight`                          | `arrivalTime()`          |
| **Fallback**                      | `SortUtil::endDateTime(elem)` |

By centralizing this logic, consumers of heterogeneous reservation/trip objects can uniformly determine whether an “end” or “checkout/arrival” time is present and valid.

---

## Signature

```cpp
bool SortUtil::hasEndTime(const QVariant &elem);
```

---

## Parameters

| Name   | Type            | Description                                                                                                       |
|--------|-----------------|-------------------------------------------------------------------------------------------------------------------|
| `elem` | `const QVariant&` | A QVariant that wraps a JSON‑LD model object. The object may be any of the supported reservation/trip schema types, or another object for which a generic end date/time lookup applies. |

---

## Returns

| Type    | Description |
|---------|-------------|
| `bool`  | Returns `true` if the inspected object provides a valid end (or equivalent) time property; otherwise returns `false`. |

---

## Exceptions / Error Handling

- **Type‑conversion failures**:  
  - If `elem.value<T>()` or `JsonLd::convert<T>(elem)` is invoked on a mismatched type, `QVariant` may produce a default-constructed object (with invalid times).  
  - No exceptions are explicitly thrown by `hasEndTime`; conversion failures or missing properties simply yield `false`.
- **Invalid JSON‑LD content**:  
  - If the wrapped object is not recognized as one of the specialized types and `SortUtil::endDateTime(elem)` returns an invalid `QDateTime`, `hasEndTime` will return `false`.

---

## Examples

### Example 1: FoodEstablishmentReservation

```cpp
#include <QVariant>
#include <QDateTime>
#include "SortUtil.h"
#include "FoodEstablishmentReservation.h"

// Create a FoodEstablishmentReservation with a valid endTime
FoodEstablishmentReservation dinner;
dinner.setEndTime(QDateTime::fromString("2023-08-01T18:00:00Z", Qt::ISODate));

// Wrap in QVariant
QVariant dinnerVar = QVariant::fromValue(dinner);

// Check for an end time
bool hasDinnerEnd = SortUtil::hasEndTime(dinnerVar);
qDebug() << "Dinner reservation has endTime?" << hasDinnerEnd;  // prints: true
```

### Example 2: LodgingReservation vs. Generic Reservation

```cpp
#include <QVariant>
#include <QDateTime>
#include "SortUtil.h"
#include "LodgingReservation.h"
#include "Reservation.h"
#include "Hotel.h"

// 1) LodgingReservation with checkoutTime
LodgingReservation stay;
stay.setCheckoutTime(QDateTime::currentDateTime().addDays(3));
QVariant stayVar = QVariant::fromValue(stay);
qDebug() << "Lodging has checkoutTime?" << SortUtil::hasEndTime(stayVar);  // prints: true

// 2) Generic Reservation that wraps another service (e.g., a Hotel stay)
Reservation genericRes;
Hotel hotel;
hotel.setCheckoutTime(QDateTime::currentDateTime().addDays(2));
genericRes.setReservationFor(hotel);
QVariant genericVar = QVariant::fromValue(genericRes);
qDebug() << "Generic reservation (Hotel) has endTime?" << SortUtil::hasEndTime(genericVar);  // prints: true
```

### Example 3: Flight Without Arrival Time

```cpp
#include <QVariant>
#include "SortUtil.h"
#include "Flight.h"

Flight flight;
// Intentionally leave arrivalTime invalid (default-constructed)
QVariant flightVar = QVariant::fromValue(flight);

qDebug() << "Flight has arrivalTime?" << SortUtil::hasEndTime(flightVar);  // prints: false
```

---

## Notes

- **Type dispatch order matters**:  
  The function checks for `FoodEstablishmentReservation` and `LodgingReservation` first, then a generic `Reservation` (recursing into its `reservationFor()`), and finally other trip types (`TrainTrip`, `Flight`). Any new specialized schema types with end‑time semantics should be inserted in the appropriate sequence.
- **Recursion for `Reservation`**:  
  A generic `Reservation` object may wrap any other reservation/trip schema in its `reservationFor()` property. This recursion allows `hasEndTime` to delegate the “end time” check to the wrapped object.
- **Fallback behavior**:  
  If none of the specialized `isA<T>` checks succeed, `hasEndTime` falls back to `SortUtil::endDateTime(elem)` (another helper that extracts a generic end date/time from the element).  
- **Validity check**:  
  All time properties are tested with `QDateTime::isValid()`, so any default-constructed or improperly parsed date/time will yield `false`.
- **Dependencies**:  
  - Qt Core (`QVariant`, `QDateTime`)  
  - JSON‑LD type helpers (`JsonLd::isA<T>`, `JsonLd::canConvert<T>`, `JsonLd::convert<T>`)  
  - The `SortUtil::endDateTime()` helper for fallback cases

---

*Document generated by the SortUtil team — ensuring consistent end‐time detection across all reservation and trip models.*