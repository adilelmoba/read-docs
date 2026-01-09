# parse

# IataBcbpParser::parse

```cpp
QList<QVariant> IataBcbpParser::parse(const QString &message,
                                      const QDateTime &externalIssueDate);
```

## Overview
Parses a raw IATA Bar Coded Boarding Pass (BCBP) string into a list of generic values (`QVariant`).  
1. Validates the provided message using the `IataBcbp` helper class.  
2. If valid, delegates to the overload that consumes an `IataBcbp` object along with an issue date.  
3. If the provided `externalIssueDate` is invalid, uses the UNIX epoch (1970‑01‑01) as a fallback.

This function is typically used to extract standard boarding‑pass fields (passenger name, flight number, departure date, etc.) into a generic container for further processing or UI display.

---

## Parameters

| Name                 | Type           | Description                                                                                                                                                                            |
| -------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `message`            | `QString const&`  | The raw 1‑ or 2‑dimensional BCBP data as a single string. This must conform to the IATA BCBP specification (fixed‑length fields, separators, etc.).                                     |
| `externalIssueDate`  | `QDateTime const&` | The date/time when the boarding pass was issued (e.g., off‑line printing date or web check‑in timestamp). If this value is invalid (`!externalIssueDate.isValid()`), the parser falls back to the UNIX epoch (1970‑01‑01 00:00:00). |

---

## Returns

| Type                   | Description                                                                                                                                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `QList<QVariant>`      | A list of parsed boarding‑pass fields, each wrapped in a `QVariant` (e.g., flight number, passenger name, seat, etc.).<br>Returns an **empty list** if the input message is not valid per the IATA BCBP rules. |

---

## Exceptions / Errors

- **No exceptions thrown.**  
- If the raw `message` is not a valid BCBP (as determined by `IataBcbp::isValid()`), the function returns an empty list immediately.  
- Invalid or empty `externalIssueDate` does **not** cause an error; instead, it is silently replaced by the epoch date (1970‑01‑01T00:00:00).

---

## Examples

### Example 1: Parsing a Valid Boarding Pass with a Known Issue Date

```cpp
QString rawBcbp = "M1DOE/JOHN           E1234567890XYZ0001Y1C019A0020...";
QDateTime issueDate = QDateTime::currentDateTime();

IataBcbpParser parser;
QList<QVariant> fields = parser.parse(rawBcbp, issueDate);

if (!fields.isEmpty()) {
    QString passengerName = fields.at(0).toString();
    QString flightNumber   = fields.at(2).toString();
    qDebug() << "Passenger:" << passengerName
             << "Flight:"    << flightNumber
             << "Issued on:" << issueDate.toString(Qt::ISODate);
} else {
    qWarning() << "Failed to parse BCBP message.";
}
```

### Example 2: Handling an Invalid Message

```cpp
QString badBcbp = "INVALID‑DATA‑STRING";
QDateTime ignoredDate;  // invalid by default

IataBcbpParser parser;
QList<QVariant> fields = parser.parse(badBcbp, ignoredDate);

// Expect an empty result if the BCBP is malformed
if (fields.isEmpty()) {
    qWarning() << "Malformed boarding‑pass data; no fields extracted.";
}
```

### Example 3: Falling Back to UNIX Epoch as Issue Date

```cpp
QString rawBcbp = /* valid BCBP string */;
QDateTime noDate;  // intentionally left invalid

IataBcbpParser parser;
QList<QVariant> fields = parser.parse(rawBcbp, noDate);

// Inside the implementation, the date is forced to 1970‑01‑01T00:00:00
```

---

## Notes

- **Delegation**: After validating the raw message, this method calls the overload  
  `parse(const IataBcbp &bcbpObject, const QDateTime &issueDate)` to perform the actual field extraction.
- **Epoch Fallback**: The hard‑coded fallback date `QDateTime({1970, 1, 1}, {})` uses the default time spec (typically UTC) with no zone offset.
- **No Side Effects**: The function does not modify any global state or throw exceptions; all results are conveyed via the returned list.
- **Field Ordering**: Consumers should refer to the downstream documentation (or enum) for the exact index‐to‐field mapping in the returned `QList<QVariant>`.
- **Thread Safety**: Assuming `IataBcbp` and the downstream parser are reentrant, this method is safe to call concurrently on separate parser instances.

# bcbp

```markdown
# Function: `bcbp`

```cpp
IataBcbp bcbp(message);
```

---

## Overview

The `bcbp` invocation constructs an **IataBcbp** object that parses and validates a raw Bar Coded Boarding Pass (BCBP) message string according to the IATA Resolution 792 specification. Once created, the `IataBcbp` instance exposes all the standard BCBP fields (passenger name, flight details, document number, etc.) in a strongly‑typed manner.

---

## Parameters

| Name      | Type                   | Description                                                                                     |
|-----------|------------------------|-------------------------------------------------------------------------------------------------|
| `message` | `const std::string&`   | A contiguous ASCII string containing the raw BCBP data read from the boarding‑pass barcode.    |
|           |                        | Must conform exactly to the length and field‑layout rules defined in the IATA BCBP specification.|

---

## Returns

| Return Type   | Description                                                                                                              |
|---------------|--------------------------------------------------------------------------------------------------------------------------|
| `IataBcbp`    | A fully initialized BCBP parser object. All BCBP fields are validated and decoded—any semantic or format errors stop during construction. |

---

## Exceptions / Errors

| Exception Type         | Condition                                                                                                                                           |
|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `std::length_error`    | Thrown if the `message` length is shorter or longer than the mandatory fixed‑length defined by the IATA spec (e.g. 60 or 88 characters, depending on version). |
| `std::invalid_argument`| Thrown when any of the mandatory fields fail basic format checks (invalid characters, unsupported encoding, wrong version identifier, etc.).        |
| `std::runtime_error`   | Thrown on internal parsing failures (e.g. numeric conversion errors for flight number or date).                                                     |

---

## Examples

### Example 1: Basic Parsing

```cpp
#include <iostream>
#include "IataBcbp.h"

int main() {
    // A sample raw BCBP string (fields truncated for brevity):
    std::string rawBcbp =
        "M1SMITH/JOHN           E1ABC123ǂDL0010 240A   0001  000      0"; 

    try {
        // Construct parser object
        IataBcbp bcbp(rawBcbp);

        // Access parsed fields
        std::cout << "Passenger:     " << bcbp.getPassengerName()      << '\n';
        std::cout << "Airline Code:  " << bcbp.getAirlineDesignator()  << '\n';
        std::cout << "Flight Number: " << bcbp.getFlightNumber()       << '\n';
        std::cout << "Date (Julian): " << bcbp.getJulianDate()         << '\n';
        std::cout << "Seat:          " << bcbp.getSeatNumber()         << '\n';
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to parse BCBP: " << ex.what() << std::endl;
        return 1;
    }

    return 0;
}
```

---

### Example 2: Error Handling for Malformed Input

```cpp
#include <iostream>
#include "IataBcbp.h"

int main() {
    // Intentionally malformed / too short
    std::string badBcbp = "M1JOHN/DOE  E1123";

    try {
        IataBcbp bcbp(badBcbp);
    }
    catch (const std::length_error& le) {
        std::cerr << "Length error: " << le.what() << std::endl;
    }
    catch (const std::invalid_argument& ia) {
        std::cerr << "Invalid BCBP format: " << ia.what() << std::endl;
    }
    catch (const std::exception& ex) {
        std::cerr << "Unexpected error: " << ex.what() << std::endl;
    }

    return 0;
}
```

---

## Notes

- **IATA Specification**: This constructor implements the field layout and validation rules defined in IATA Resolution 792 (BCBP version 1 and 2).  
- **Field Lengths**: Typical BCBP records are fixed‑width (60, 88, or 129 characters, depending on optional data elements).  
- **Performance**: Internally, parsing uses `std::string_view` slices to avoid extra string copies.  
- **Thread Safety**: Each `IataBcbp` instance is independent; parsing in one instance does not affect another.  
- **Future Extensions**: Support for optional elements (frequent‑flyer data, ticket issuer info, etc.) is gated behind overloads or flags in newer spec versions.  

---

*End of documentation for the `bcbp` (IataBcbp constructor) invocation.*
```

# ticketNumber

# `ticketNumber`

```cpp
[[nodiscard]] static QString ticketNumber(QStringView airlineNumericCode,
                                         QStringView documentNumber);
```

## Overview

Generates a standardized ticket number string by combining a three‑digit airline numeric code with a ten‑digit document (ticket) number. The function enforces strict validation rules:

- **Airline code** must be exactly 3 characters long and contain only digits (`0–9`).
- **Document number** must be exactly 10 characters long, contain only digits (`0–9`), and **must not** be all zeros (`"0000000000"`).

If any validation step fails, the function returns an empty `QString`.

---

## Parameters

| Name                  | Type            | Description                                                                                   |
|:----------------------|:---------------:|:----------------------------------------------------------------------------------------------|
| `airlineNumericCode`  | `QStringView`   | Three‑digit IATA airline numeric code. Must consist of exactly three ASCII digits (`0–9`).   |
| `documentNumber`      | `QStringView`   | Ten‑digit document (ticket) number. Must consist of exactly ten ASCII digits and not all zeros. |

---

## Return Value

**Type:** `QString`

| Condition                  | Return Value                                          |
|:---------------------------|:------------------------------------------------------|
| Valid inputs               | `"<airlineNumericCode> <documentNumber>"` (e.g. `"001 1234567890"`) |
| Invalid length or content  | Empty `QString` (`""`)                                |

---

## Error Handling

- This function does **not** throw custom exceptions on invalid input; it simply returns an empty string.
- Underlying Qt operations (e.g. memory allocation) may still throw (e.g. `std::bad_alloc`), but no additional exception logic is present.

---

## Examples

```cpp
#include <QString>
#include <QStringView>

// Example 1: Valid inputs
QString ticket1 = YourClass::ticketNumber("001", "1234567890");
// ticket1 == "001 1234567890"

// Example 2: Invalid airline code (non-digit character)
QString ticket2 = YourClass::ticketNumber("01A", "1234567890");
// ticket2.isEmpty() == true

// Example 3: Invalid document number length
QString ticket3 = YourClass::ticketNumber("123", "12345");
// ticket3.isEmpty() == true

// Example 4: Document number is all zeros
QString ticket4 = YourClass::ticketNumber("123", "0000000000");
// ticket4.isEmpty() == true
```

---

## Notes & Implementation Details

- **`[[nodiscard]]`**  
  Marks the function so that compilers warn if the return value is discarded.
  
- **Validation**  
  - Uses `std::any_of` to check for non-digit characters in both inputs (`QChar::isDigit()`).
  - Uses `std::all_of` to detect the special case where `documentNumber == "0000000000"`.
  
- **String Literals**  
  - The literal suffix `_L1` (e.g. `' '_L1`, `'0'_L1`) produces a `QLatin1Char`/`QChar` suited for performant Qt string operations.
  
- **Complexity**  
  - Runs in O(N) time, where N = max length of the two input views (constant upper bound of 10).
  
- **Dependencies**  
  ```cpp
  #include <QString>
  #include <QStringView>
  #include <QChar>
  #include <algorithm>
  ```

- **Pitfalls**  
  - Leading zeros in the document number are acceptable (e.g. `"0012345678"`), but a document number consisting solely of zeros is considered invalid.
  - Both inputs must be strictly ASCII digits; localized or Unicode digits outside `'0'–'9'` will fail validation.

# checkModeOfTransport

```markdown
# `checkModeOfTransport`

## Overview
`checkModeOfTransport` inspects a `FlightReservation` and determines whether the referenced airports are fully mapped with geographic coordinates. If both the departure and arrival airports have valid coordinates, the function simply returns the original reservation unchanged. If either airport lacks coordinate data but corresponds to a known station (e.g., a train station) that does have coordinates, the function converts the flight reservation into an equivalent `TrainReservation`, updates the departure and arrival station names to the original IATA codes, and returns the train-based reservation instead. This utility helps ensure there is always a valid transport mode with geographic metadata for downstream processing.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `res` | `FlightReservation &&` | A rvalue reference to a flight reservation that should be validated for transport mode suitability. The function may mutate and return this reservation directly or perform a conversion to a train reservation if necessary. |

## Returns
| Type | Description |
| ---- | ----------- |
| `QVariant` | Returns the original `FlightReservation` if both departure and arrival airports have valid geographic coordinates. If either airport lacks coordinates but corresponds to a known train station, returns a new `TrainReservation` (as `QVariant`) with the station names replaced by the original IATA codes for consistency. |

## Exceptions / Errors
This function does not explicitly throw exceptions. However, the following implicit conditions should be considered:
- If the conversion from flight to train reservation fails (e.g., `ReservationConverter::flightToTrain` returns invalid JSON), downstream handling expecting a valid `TrainReservation` may encounter runtime issues. The caller should ensure the converter is reliable or check for invalid variants.
- Accessing invalid `QVariant` values (e.g., `value<Flight>()`, `value<TrainReservation>()`) assumes that the variant actually contains the expected type; misuse may lead to undefined behavior if incorrect types are supplied.

## Examples

### Example 1: Returning original flight reservation when coordinates exist
```cpp
FlightReservation flightRes = ...; // constructed flight reservation with valid airport coordinates
auto result = checkModeOfTransport(std::move(flightRes));

if (result.canConvert<FlightReservation>()) {
    auto confirmedFlight = result.value<FlightReservation>();
    // Proceed with flight reservation processing
}
```

### Example 2: Converting to train reservation when airport coordinates are missing
```cpp
FlightReservation flightRes = ...; // constructed flight reservation where one airport lacks coordinates but has a station
auto result = checkModeOfTransport(std::move(flightRes));

if (result.canConvert<TrainReservation>()) {
    auto trainRes = result.value<TrainReservation>();
    // Use the train reservation, knowing station names reflect the original IATA codes
}
```

## Notes
- The function relies heavily on `KnowledgeDb` utilities to determine the availability of coordinates and station information. The behavior depends on the accuracy of the database.
- Conversion happens lazily: only when at least one airport lacks coordinate metadata but has a station entry. Otherwise, no conversion occurs, preserving the original flight reservation.
- Station names in the converted `TrainTrip` are set to the string representations of the original departure and arrival IATA codes for traceability.
- The transformation uses `JsonLdDocument::fromJsonSingular` and `ReservationConverter::flightToTrain`, so the JSON serialization/deserialization pipeline must support the expected schema for both flight and train reservations.
- Since the function returns `QVariant`, callers should always check the contained type before use to avoid mismatched conversions.
```

# parse

# IataBcbpParser::parse

```cpp
[[nodiscard]]
QList<QVariant> IataBcbpParser::parse(const IataBcbp &bcbp,
                                      const QDateTime &contextDate);
```

---

## Overview

Parses an IATA BCBP (Bar Coded Boarding Pass) structure into a list of reservations—one per flight leg. For each leg, this method builds a richly typed reservation object (e.g. `FlightReservation` or, if converted via `checkModeOfTransport`, a `TrainReservation`), populated with passenger details, flight metadata, ticket information, and optional frequent‑flyer membership. The return value is a `QList<QVariant>` so that downstream callers can extract the appropriate reservation type, depending on whether a flight or train reservation was ultimately chosen.

---

## Parameters

| Name          | Type                 | Description                                                                                              |
|:--------------|:--------------------:|:---------------------------------------------------------------------------------------------------------|
| `bcbp`        | `const IataBcbp&`    | The parsed boarding‑pass barcode object. Provides access to mandatory and conditional sections, including passenger name, flight legs, operator codes, seat numbers, etc. |
| `contextDate` | `const QDateTime&`   | Fallback date used when the boarding pass issue‑date cannot be determined from the BCBP data.            |

---

## Returns

**Type:** `QList<QVariant>`

A list of length *N* (where *N* = number of legs in the boarding pass). Each entry is a `QVariant` that holds either:

- **`FlightReservation`** — if both departure and arrival airports have valid geographic coordinates, or  
- **`TrainReservation`** — if one or both airports lack coordinates but can be mapped to a known train station (conversion performed via `checkModeOfTransport`).

Callers should inspect each `QVariant` (e.g. via `canConvert<FlightReservation>()` / `canConvert<TrainReservation>()`) before extracting the concrete reservation type.

---

## Exceptions / Errors

- **No explicit exceptions** are thrown by this method itself.  
- Invalid or malformed BCBP data may lead to incomplete or missing fields (e.g. empty passenger name, zero‑leg sections), but the method will still return a `QList<QVariant>` (which may be empty).  
- Underlying Qt container operations (e.g. memory allocations) may throw `std::bad_alloc`.
- If `ticketNumber(...)` (see dependency) returns an empty string due to invalid airline/document codes, the ticket field on the reservation will contain an empty ticket number but the reservation object is still returned.

---

## Examples

### Example 1: Single‑Leg Flight Reservation

```cpp
#include <QDateTime>
#include <QVariant>
#include "IataBcbpParser.h"
#include "FlightReservation.h"

void processSingleLeg(const IataBcbp &bcbp)
{
    IataBcbpParser parser;
    QList<QVariant> reservations = parser.parse(bcbp, QDateTime::currentDateTime());

    if (reservations.size() == 1 && reservations[0].canConvert<FlightReservation>()) {
        FlightReservation res = reservations[0].value<FlightReservation>();
        qDebug() << "Passenger:" << res.underName().name();
        qDebug() << "Flight:"   << res.reservationFor().airline().iataCode()
                             << res.reservationFor().flightNumber();
        qDebug() << "Seat:"     << res.airplaneSeat();
    } else {
        qWarning() << "Expected exactly one flight reservation.";
    }
}
```

### Example 2: Multi‑Leg Parsing with Transport‑Mode Fallback

```cpp
#include <QVariant>
#include "IataBcbpParser.h"
#include "TrainReservation.h"

void processAllLegs(const IataBcbp &bcbp, const QDateTime &ctxDate)
{
    IataBcbpParser parser;
    auto variants = parser.parse(bcbp, ctxDate);

    for (const QVariant &var : variants) {
        if (var.canConvert<FlightReservation>()) {
            auto flight = var.value<FlightReservation>();
            qInfo() << "Flight from"
                    << flight.reservationFor().departureAirport().iataCode()
                    << "to"
                    << flight.reservationFor().arrivalAirport().iataCode()
                    << "on" << flight.reservationFor().departureDay().date();
        }
        else if (var.canConvert<TrainReservation>()) {
            auto train = var.value<TrainReservation>();
            qInfo() << "Train conversion: from"
                    << train.reservationFor().departureStation().name()
                    << "to"
                    << train.reservationFor().arrivalStation().name();
        }
        else {
            qWarning() << "Unknown reservation type encountered.";
        }
    }
}
```

---

## Notes

1. **Passenger Name Parsing**  
   - Splits the raw `passengerName()` on the slash (`'/'`) character.  
   - If both family and given names are present, fills them separately; otherwise stores the entire string in `Person::name()`.

2. **Issue Date vs. Context Date**  
   - Attempts to read the actual issue date via `uniqueConditionalSection().dateOfIssue()`.  
   - Falls back to `contextDate` if the issue date is invalid or unset.

3. **Ticket Number Generation**  
   - Uses the helper function `ticketNumber(airlineNumericCode, documentNumber)` (see dependency documentation).  
   - Invalid or all‑zero document numbers yield an empty ticket string.

4. **Frequent‑Flyer Membership**  
   - Only attaches a `ProgramMembership` when `frequenFlyerNumber()` is non‑empty.  
   - Stores both the membership number and the airline designator in the membership record.

5. **Mode‑of‑Transport Check**  
   - After constructing each `FlightReservation`, calls `checkModeOfTransport(std::move(res))`.  
   - If one of the airports lacks geocoordinates but a train station mapping exists, the reservation is converted into a `TrainReservation`.  
   - See the **`checkModeOfTransport`** documentation for full details.

6. **Performance**  
   - Reserves the result list to the exact number of legs (`reserve(count)`).  
   - Inline `_L1` literals (`QLatin1Char`/`QStringView`) are used for efficient Qt string operations.

7. **Dependencies**  
   ```cpp
   #include "StringUtil.h"              // stripLeadingZeros()
   #include "IataBcbpParser.h"
   #include "IataBcbp.h"
   #include "FlightReservation.h"
   #include "TrainReservation.h"
   #include "Ticket.h"
   #include "ProgramMembership.h"
   #include "checkModeOfTransport.h"
   #include <QDateTime>
   #include <QVariant>
   #include <QList>
   ```
---

*End of documentation for `IataBcbpParser::parse`.*