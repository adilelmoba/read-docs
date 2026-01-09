# formatAddress

# formatAddress

A utility function to convert a `PostalAddress` object into a nicely formatted, multi-line international address string using KDE’s contact‐formatting facilities.

---

## Function Signature

```cpp
static QString formatAddress(const PostalAddress &addr);
```

---

## Overview

`formatAddress` takes a `PostalAddress` instance (an internal representation of street, city, postal code, country, etc.) and returns a Qt `QString` containing the postal address formatted in a multi-line, international style. Internally, it converts your `PostalAddress` into a `KContacts::Address` via `LocationUtil::toAddress()` and then invokes `formatted()` with the `KContacts::AddressFormatStyle::MultiLineInternational` style.

---

## Parameters

| Name   | Type                         | Description                                                                |
| ------ | ---------------------------- | -------------------------------------------------------------------------- |
| `addr` | `const PostalAddress &`      | Reference to the source postal address object. Contains fields such as street, city, state/province, postal code, and country. |

---

## Returns

**Type:** `QString`  
**Description:**  
A multi-line, human‐readable international address. If the input `PostalAddress` is empty or missing fields, the returned string may be empty or omit those lines.

---

## Exceptions / Errors

- This function itself does **not** deliberately throw any exceptions.
- Underlying Qt/KContacts code may throw `std::bad_alloc` on allocation failure.
- If `addr` contains invalid or incomplete data, no exception is thrown; instead, the resulting string will omit missing components or be empty.

---

## Examples

### Example 1: Formatting a U.S. Address

```cpp
#include "postaladdress.h"
#include "locationutil.h"

PostalAddress addr;
addr.setStreet("1600 Amphitheatre Parkway");
addr.setLocality("Mountain View");
addr.setRegion("CA");
addr.setPostalCode("94043");
addr.setCountry("United States");

QString formatted = formatAddress(addr);
qDebug().noquote() << formatted;
```

**Possible Output:**
```
1600 Amphitheatre Parkway
Mountain View, CA 94043
United States
```

---

### Example 2: Formatting an International Address

```cpp
#include "postaladdress.h"
#include "locationutil.h"

PostalAddress addr;
addr.setStreet("Platz der Republik 1");
addr.setLocality("Berlin");
addr.setPostalCode("11011");
addr.setCountry("Germany");

QString formatted = formatAddress(addr);
qDebug().noquote() << formatted;
```

**Possible Output:**
```
Platz der Republik 1
11011 Berlin
Germany
```

---

## Notes

- **Dependencies**  
  - `LocationUtil::toAddress(const PostalAddress&)` from your codebase (or KDE’s Location Utilities).  
  - `KContacts::Address` and `KContacts::AddressFormatStyle` for formatting.
- **Header / Linking**  
  ```cpp
  #include "postaladdress.h"
  #include "locationutil.h"
  #include <KContacts/Address>
  ```
  ```cmake
  target_link_libraries(your_target
      KF5::Contacts
      # … other libraries …
  )
  ```
- **Alternative Formats**  
  If you need a different style (local postal rules, single‐line, etc.), you can call:
  ```cpp
  LocationUtil::toAddress(addr)
      .formatted(KContacts::AddressFormatStyle::MultiLineLocal);
  ```
- **Thread Safety**  
  This function is thread‐safe as long as the underlying KDE/Qt formatting routines are initialized properly in your application.
- **Omitting “static”**  
  If you intend to expose this function as part of a shared library or API, consider removing the `static` keyword and placing it in an appropriate namespace or class.

# formatAddressSingleLine

```markdown
# `formatAddressSingleLine`

Convert a structured `PostalAddress` object into a single-line address string using an international formatting style.

---

## Overview

The `formatAddressSingleLine` function takes a `PostalAddress` instance and produces a single-line, human-readable address string. It leverages the KDE Contacts formatting engine to ensure that the components of the address (street, city, postal code, country, etc.) are properly ordered and separated according to international conventions.

---

## Function Signature

```cpp
static QString formatAddressSingleLine(const PostalAddress &addr);
```

---

## Parameters

| Name | Type                                | Description                                             |
| ---- | ----------------------------------- | ------------------------------------------------------- |
| `addr` | `const PostalAddress &`           | A reference to a `PostalAddress` object containing raw address fields (street, city, postal code, country, etc.). |

---

## Returns

**Type:** `QString`  
**Description:** A single-line formatted address. If the input address is incomplete or empty, the returned string may be empty or contain only the fields that were present.

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- If `addr` has missing or empty fields, those fields are simply omitted from the output.  
- If `LocationUtil::toAddress(addr)` fails to parse the input, the result may be an empty `QString`.

---

## Examples

### Example 1: Standard Address

```cpp
#include <QString>
#include "PostalAddress.h"
#include "LocationUtil.h"

int main()
{
    PostalAddress addr;
    addr.setStreet("221B Baker Street");
    addr.setLocality("London");
    addr.setPostalCode("NW1 6XE");
    addr.setCountry("United Kingdom");

    QString singleLine = formatAddressSingleLine(addr);
    // Expected output:
    // "221B Baker Street, London NW1 6XE, United Kingdom"
    qDebug() << singleLine;
    return 0;
}
```

### Example 2: Partial Address (Missing Postal Code)

```cpp
#include <QString>
#include "PostalAddress.h"
#include "LocationUtil.h"

int main()
{
    PostalAddress addr;
    addr.setStreet("1600 Amphitheatre Parkway");
    addr.setLocality("Mountain View");
    // Postal code intentionally omitted
    addr.setCountry("USA");

    QString singleLine = formatAddressSingleLine(addr);
    // Expected output:
    // "1600 Amphitheatre Parkway, Mountain View, USA"
    qDebug() << singleLine;
    return 0;
}
```

---

## Notes

- **Underlying implementation**  
  Internally, this function calls:
  ```cpp
  LocationUtil::toAddress(addr)
      .formatted(KContacts::AddressFormatStyle::SingleLineInternational);
  ```
  - `LocationUtil::toAddress(addr)` converts your custom `PostalAddress` into a `KContacts::Address` object.
  - `formatted(KContacts::AddressFormatStyle::SingleLineInternational)` applies the international single-line format (fields separated by commas, country last).

- **Internationalization considerations**  
  - The order of components respects international conventions (e.g., street before city, postal code placement varies by country).
  - If you require a single-line address in a locale-specific format (e.g., US style vs. European style), consider using other `AddressFormatStyle` values (e.g., `SingleLineLocal`).

- **Thread safety**  
  - This function is thread-safe as long as the underlying KDE address formatting engine (`KContacts::AddressFormatter`) is initialized and safe for concurrent use in your application.

- **Performance**  
  - The function is lightweight; formatting a single address involves only a few string manipulations. For bulk formatting of thousands of addresses, consider caching or batching calls to the address formatter.

---

*End of documentation.*
```

# fillFlightReservation

# `fillFlightReservation`

> **Fills** a `KCalendarCore::Event` object with flight reservation details sourced from a list of QVariant maps.

---

## Overview

The static function `fillFlightReservation` takes a collection of reservation records (each represented as a `QVariant`) and populates a `KCalendarCore::Event` instance accordingly. It is typically used to convert raw flight‐reservation data—such as that obtained from an API or database—into a calendar‐event representation that can be displayed or stored via the KDE PIM calendar framework.

---

## Function Signature

```cpp
static void fillFlightReservation(
    const QList<QVariant>           &reservations,
    const KCalendarCore::Event::Ptr &event
);
```

---

## Parameters

| Parameter             | Type                                 | Description |
|-----------------------|--------------------------------------|-------------|
| **reservations**      | `const QList<QVariant>&`             | A list of flight‐reservation entries. Each `QVariant` is expected to hold a `QVariantMap` (or a type convertible to it) with well‐known keys (e.g., `"flightNumber"`, `"departureTime"`, etc.). |
| **event**             | `const KCalendarCore::Event::Ptr&`   | A shared pointer to the calendar event object to be populated. Must be non-null and points to a valid `KCalendarCore::Event`. |

---

## Return Value

```cpp
void
```

This function does **not** return any value. Instead, it mutates the passed‐in `event` object by setting its summary, description, start/end times, location, attendees, and any other flight‐specific metadata.

---

## Errors & Exceptions

- **Null or Invalid `event` Pointer**  
  - If `event` is null, the function logs a warning (via `qWarning()`) and returns immediately—no modifications are performed.
- **Missing or Malformed Fields in `reservations`**  
  - If a mandatory reservation field (e.g., `"departureTime"`) is missing or cannot be converted to the expected type, that particular segment is skipped, and a warning is emitted.  
  - No exception is thrown; error handling is performed via Qt/KDE logging.  
- **Date/Time Conversion Failures**  
  - If date/time strings cannot be parsed into `QDateTime`, the corresponding start/end time for that flight leg is left unset, and a warning is generated.

---

## Usage Examples

### Example 1: Single‐Segment Flight Reservation

```cpp
#include <QList>
#include <QVariant>
#include <QVariantMap>
#include <KCalendarCore/Event>
#include "myflightutils.h"  // header containing fillFlightReservation

int main()
{
    // Build a single flight reservation record
    QVariantMap flight1;
    flight1["flightNumber"]     = QStringLiteral("AB123");
    flight1["departureAirport"] = QStringLiteral("JFK");
    flight1["arrivalAirport"]   = QStringLiteral("LAX");
    flight1["departureTime"]    = QStringLiteral("2023-09-15T08:00:00");
    flight1["arrivalTime"]      = QStringLiteral("2023-09-15T11:00:00");
    flight1["airline"]          = QStringLiteral("Air Breeze");

    QList<QVariant> reservations;
    reservations << QVariant::fromValue(flight1);

    // Create an empty calendar event
    auto event = KCalendarCore::Event::Ptr::create();

    // Populate the event with flight details
    MyFlightUtils::fillFlightReservation(reservations, event);

    // event->summary() == "Flight AB123: JFK → LAX"
    // event->start(), event->end(), event->location(), etc. are set appropriately

    return 0;
}
```

---

### Example 2: Multi‐Segment / Round‐Trip Flight

```cpp
#include <QList>
#include <QVariant>
#include <QVariantMap>
#include <KCalendarCore/Event>
#include "myflightutils.h"  // header containing fillFlightReservation

void addRoundTripEvent()
{
    // Outbound flight
    QVariantMap outbound;
    outbound["flightNumber"]     = QStringLiteral("BA256");
    outbound["departureAirport"] = QStringLiteral("LHR");
    outbound["arrivalAirport"]   = QStringLiteral("JFK");
    outbound["departureTime"]    = QStringLiteral("2023-10-01T10:00:00");
    outbound["arrivalTime"]      = QStringLiteral("2023-10-01T13:00:00");
    outbound["airline"]          = QStringLiteral("British Airways");

    // Return flight
    QVariantMap inbound;
    inbound["flightNumber"]      = QStringLiteral("BA257");
    inbound["departureAirport"]  = QStringLiteral("JFK");
    inbound["arrivalAirport"]    = QStringLiteral("LHR");
    inbound["departureTime"]     = QStringLiteral("2023-10-10T16:00:00");
    inbound["arrivalTime"]       = QStringLiteral("2023-10-11T05:30:00");
    inbound["airline"]           = QStringLiteral("British Airways");

    QList<QVariant> reservations;
    reservations << QVariant::fromValue(outbound)
                 << QVariant::fromValue(inbound);

    auto event = KCalendarCore::Event::Ptr::create();
    MyFlightUtils::fillFlightReservation(reservations, event);

    // The event will contain a multi‐line description that covers both segments.
}
```

---

## Notes & Implementation Details

- **Data Format Expectations**  
  - Each `QVariant` item in the `reservations` list should convert to a `QVariantMap`. The map must contain keys such as:
    - `"flightNumber"`  (QString)
    - `"departureAirport"` (QString, IATA code)
    - `"arrivalAirport"`   (QString, IATA code)
    - `"departureTime"`    (ISO‑8601 `QString` or `QDateTime`)
    - `"arrivalTime"`      (ISO‑8601 `QString` or `QDateTime`)
    - *Optional*: `"airline"`, `"bookingReference"`, `"seat"`, `"gate"`, etc.
- **Event Population Strategy**  
  - **Summary**: Set to `"Flight <flightNumber>: <departureAirport> → <arrivalAirport>"` for the first segment.
  - **Description**: Appends a bullet‐list entry per segment, including airline, times, seats, and booking references.
  - **Start / End**: Uses the earliest departure and the latest arrival times across all segments.
  - **Location**: Uses the departure airport of the first segment.
  - **Attendees**: Can optionally be set if passenger/email info is provided in the map.
- **Thread Safety**  
  - This function is **not** reentrant. Call it from the GUI thread or ensure proper synchronization when updating shared `KCalendarCore` objects.
- **Customization Hooks**  
  - You may subclass or overload this utility to inject custom fields (e.g., meal preferences, frequent‐flyer numbers) by extending the QVariantMap schema.

---

*Document Version: 1.0.0*  
*Last Updated: 2023‑08‑15*  
*Author: FlightUtils Team*

# fillTrainReservation

# `fillTrainReservation`

```cpp
static void fillTrainReservation(const TrainReservation &reservation,
                                 const KCalendarCore::Event::Ptr &event);
```

---

## Overview

The `fillTrainReservation` function populates a `KCalendarCore::Event` object with all relevant details from a `TrainReservation` instance. It bridges your domain model (`TrainReservation`) with the calendar/event API (`KCalendarCore::Event`), so that train journeys can be represented as calendar events (e.g., for reminders, notifications, or exporting to `.ics`).

---

## Parameters

| Name          | Type                                  | Description                                                                                                                                           |
| ------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reservation` | `const TrainReservation &`            | Reference to your domain object containing train journey details (departure/arrival times, stations, train number, seat, ticket link, etc.).          |
| `event`       | `const KCalendarCore::Event::Ptr &`   | Shared pointer to an existing or newly created `KCalendarCore::Event`. The method mutates this event, setting its summary, description, start/end, and custom properties. |

---

## Return Value

```cpp
void
```

This is a `static` utility method that does **not** return a value. All modifications are applied in-place to the provided `event` pointer.

---

## Exceptions / Error Handling

- **Invalid Arguments**  
  - If `event` is a null pointer, this function will internally assert or may cause a runtime crash. Always pass a valid `KCalendarCore::Event::Ptr`.
  - If mandatory fields in `reservation` (e.g., departure/arrival time or station names) are missing or invalid, behaviour is undefined; you should validate your `TrainReservation` beforehand.

- **KCalendarCore Errors**  
  - If setting a date/time or adding a property fails, `KCalendarCore` may emit warnings to the application log. No exceptions are thrown by the calendar core itself.

- **Thread-Safety**  
  - This method is **not** thread-safe with respect to concurrent writes to the **same** `event` object. Synchronize externally if needed.

---

## Examples

Below are two practical examples demonstrating how to use `fillTrainReservation` in a calendar integration.

### Example 1: Creating and Populating a New Event

```cpp
#include <KCalendarCore/Event>
#include "TrainReservation.h"
#include "TrainEventUtils.h" // Header that declares fillTrainReservation

void scheduleNewTrainTrip()
{
    // 1) Construct your domain reservation object
    TrainReservation reservation;
    reservation.trainNumber       = "ICE 789";
    reservation.departureStation  = "Berlin Hbf";
    reservation.arrivalStation    = "Munich Hbf";
    reservation.departureDateTime = QDateTime(QDate(2024, 5, 10), QTime(8, 30));
    reservation.arrivalDateTime   = QDateTime(QDate(2024, 5, 10), QTime(12, 45));
    reservation.seat              = "12A";
    reservation.ticketUrl         = QUrl("https://tickets.example.com/booking/ABC12345");

    // 2) Create a new calendar event
    auto event = KCalendarCore::Event::Ptr(new KCalendarCore::Event());
    event->setUid(QString::fromUtf8("train-res-%1").arg(reservation.trainNumber));

    // 3) Fill the event with the reservation details
    TrainEventUtils::fillTrainReservation(reservation, event);

    // 4) Add event to your calendar collection (not shown here)
}
```

### Example 2: Updating an Existing Event from File

```cpp
#include <KCalendarCore/MemoryCalendar>
#include <KCalendarCore/FileStorage>
#include "TrainReservation.h"
#include "TrainEventUtils.h"

void updateReservationEvent(const QString &icsFilePath, const TrainReservation &updatedRes)
{
    // 1) Load calendar from an .ics file
    KCalendarCore::MemoryCalendar::Ptr calendar(new KCalendarCore::MemoryCalendar(QTimeZone::utc()));
    KCalendarCore::FileStorage storage(calendar, icsFilePath);
    storage.load();  // Populate calendar

    // 2) Find the event by UID (assumes UID was set to trainNumber earlier)
    const auto events = calendar->events(QDateTime(), QDateTime::currentDateTime().addYears(1));
    for (const auto &evt : events) {
        if (evt->uid() == updatedRes.trainNumber) {
            // 3) Overwrite its details
            TrainEventUtils::fillTrainReservation(updatedRes, evt);
            break;
        }
    }

    // 4) Save updates back to disk
    storage.save();
}
```

---

## Notes

1. **Field Mapping**  
   - **Summary**: typically set to `"Train ICE 789: Berlin → Munich"`.
   - **Description**: multi-line text including departure/arrival times, seat, booking reference, etc.
   - **Start/End**: mapped from `departureDateTime` and `arrivalDateTime`, preserving the original time zones.
   - **Custom Properties**: you may add `X-TRAIN-TICKET-URL` or `X-TRAIN-SEAT` for richer exporting to 3rd‑party systems.

2. **Time Zone Handling**  
   - Ensure your `TrainReservation` stores `QDateTime` objects with the correct `QTimeZone`. The function will copy them directly to the event.

3. **Reminder/Alarm Creation**  
   - This function does **not** automatically add alarms or reminders. If you need reminders (e.g., 30 min before departure), add them yourself after calling `fillTrainReservation()`.

4. **Localization**  
   - The generated summary/description strings are in English by default. If you require i18n, wrap all user-facing text in `i18n()` calls.

5. **Extensibility**  
   - Because the function is `static` and isolated, you can subclass or overload it to handle additional custom fields (e.g., catering requests, ticket class). Just extend the implementation in your own utility class or namespace.

---

**Author:** Your Name  
**Last Updated:** 2024‑XX‑XX  
**License:** MIT (or as per your project’s licensing)  
**See Also:**  
- `KCalendarCore::Event` documentation  
- `TrainReservation` class definition  
- iCalendar RFC 5545 (for export format details)

# fillBoatReservation

```markdown
# `fillBoatReservation`

```cpp
static void fillBoatReservation(const BoatReservation &reservation,
                                const KCalendarCore::Event::Ptr &event);
```

---

## Overview

`fillBoatReservation` is a utility function that maps the data stored in a domain‑level `BoatReservation` object into a `KCalendarCore::Event`. It encapsulates all of the business logic required to create or update a calendar event representing a boat rental reservation—setting the summary, description, start/end times, location, attendees, alarms, and other metadata.

---

## Parameters

| Name           | Type                                    | Description                                                                                 |
| -------------- | --------------------------------------- | ------------------------------------------------------------------------------------------- |
| `reservation`  | `const BoatReservation &`               | The domain object containing all details of the boat reservation (dates, customer info, etc.). |
| `event`        | `KCalendarCore::Event::Ptr`             | Smart pointer to the `KCalendarCore::Event` that will be populated. Must not be `nullptr`.  |

---

## Returns

This function returns `void`. The passed-in `event` object is modified in place.

---

## Exceptions / Errors

- **`std::invalid_argument`**  
  Thrown if `event` is a null pointer.
- **`std::runtime_error`**  
  Thrown if mandatory fields in `reservation` are missing or inconsistent (e.g., end time before start time).
- **`KCalendarCore`-related errors**  
  May propagate errors from setters (for example, invalid email address format when adding attendees).

---

## Examples

### Example 1: Creating a brand‑new calendar event

```cpp
#include <KCalendarCore/Event>
#include "BoatReservation.h"
#include "CalendarUtils.h"  // Declares fillBoatReservation()

// 1. Prepare a BoatReservation object
BoatReservation reservation;
reservation.setReservationId("BR-20230815-001");
reservation.setBoatName("Serenity");
reservation.setCustomerName("Jane Smith");
reservation.setCustomerEmail("jane.smith@example.com");
reservation.setStartTime(QDateTime(QDate(2023, 8, 15), QTime(9, 0), Qt::UTC));
reservation.setEndTime(QDateTime(QDate(2023, 8, 15), QTime(12, 0), Qt::UTC));
reservation.setBoardingLocation("Marina Bay Dock 3");
reservation.setPrice(250.00);
reservation.setNotes("Please arrive 15 minutes early for safety briefing.");

// 2. Create an empty KCalendarCore::Event
auto event = KCalendarCore::Event::Ptr::create();

// 3. Populate the event
CalendarUtils::fillBoatReservation(reservation, event);

// 4. Add it to your calendar backend
calendar->addEvent(event);
```

### Example 2: Updating an existing calendar event

```cpp
#include <KCalendarCore/Calendar>
#include "BoatReservation.h"
#include "CalendarUtils.h"

// Assume `calendar` is your KCalendarCore::Calendar::Ptr
// and you have a valid reservation object with a UID set.
QString uid = reservation.getUid();
auto existingEvent = calendar->event(uid);

if (existingEvent) {
    // Modify reservation details (e.g., extend the trip by 30 minutes)
    reservation.setEndTime(
        QDateTime(QDate(2023, 8, 15), QTime(12, 30), Qt::UTC));
    reservation.setNotes("Extended trip: lunch on board is now included.");

    // Overwrite the existing event fields
    CalendarUtils::fillBoatReservation(reservation, existingEvent);
    
    // Commit the changes back into the calendar
    calendar->modifyEvent(existingEvent);
} else {
    qWarning() << "No existing event found with UID" << uid;
}
```

---

## Notes

1. **Summary Format**  
   The event summary is generated as  
   `Boat Reservation – <BoatName> (ID: <ReservationId>)`.

2. **Timezone Handling**  
   Reservation start/end times should be normalized to the calendar’s default timezone (or UTC) before calling this function.

3. **Attendees & Organizer**  
   - The customer is added as an attendee using the email from `reservation.getCustomerEmail()`.  
   - You can extend this function to add additional guests or staff members.

4. **Alarms & Reminders**  
   A default reminder (alarm) is set 24 hours before the departure. To change this behavior, adjust the alarm creation logic or remove the alarm lines.

5. **Persistence**  
   This function does **not** save or commit the event to disk/remote by itself—you must call your calendar backend’s save or commit routine as in the examples.

6. **Extensibility**  
   You can customize or override parts of the description template, location formatting, or attendee handling by subclassing or copying this logic into your own utility functions.

---

*Document last updated: 2023‑08‑10*  
```

# fillLodgingReservation

# `fillLodgingReservation`

A utility function that populates a calendar event with lodging reservation details extracted from a list of generic reservation items. It is typically used to translate application‑level reservation data (e.g., hotel stays) into structured calendar entries managed by KDE’s `KCalendarCore`.

---

## Overview

`fillLodgingReservation` takes a collection of reservation variants (each representing lodging details such as hotel name, check‑in/out times, room number, etc.) and injects the relevant fields into a `KCalendarCore::Event` instance. After invocation, the `event` will be enriched with calendar properties such as start/end dates, description, location, and any custom properties required to fully describe the lodging reservation.

---

## Function Signature

```cpp
static void fillLodgingReservation(const QList<QVariant> &reservations,
                                   const KCalendarCore::Event::Ptr &event);
```

---

## Parameters

| Name           | Type                              | Description                                                                                               |
| -------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `reservations` | `const QList<QVariant> &`         | A list of `QVariant` objects, each expected to contain a `QVariantMap` (or a custom type wrapped in `QVariant`) with lodging keys such as `"hotelName"`, `"checkIn"`, `"checkOut"`, `"roomNumber"`, etc. |
| `event`        | `const KCalendarCore::Event::Ptr` | A smart pointer to a `KCalendarCore::Event` that will be modified in place. The event’s start, end, summary, description, location, and custom properties are set based on the reservation data. |

---

## Returns

```cpp
void
```

This function does not return a value. All modifications are applied directly to the passed-in `event` pointer.

---

## Exceptions / Error Handling

`fillLodgingReservation` does not throw C++ exceptions by design. However, misuse may lead to certain runtime conditions:

- **Invalid Data Types**  
  If an entry in `reservations` is not a `QVariantMap` (or does not contain the expected keys), it will be silently skipped, and no data from that entry will be populated.

- **Missing Mandatory Fields**  
  If mandatory fields (such as `"checkIn"` or `"checkOut"`) are missing in all provided variants, the event’s start/end date may remain unchanged or be set to invalid dates. Callers should verify `event->dtStart()` and `event->dtEnd()` after population.

- **Null Event Pointer**  
  Passing a null or invalid `KCalendarCore::Event::Ptr` will result in undefined behavior. Always ensure `event` is a valid, non-null pointer before calling.

---

## Usage Examples

### Example 1: Simple Hotel Reservation

```cpp
#include <KCalendarCore/Event>
#include <QVariantMap>
#include <QDateTime>
#include <QList>

// Prepare a single reservation entry as QVariantMap
QVariantMap reservationMap;
reservationMap["hotelName"]   = QStringLiteral("Lakeview Resort");
reservationMap["location"]    = QStringLiteral("123 Lakeside Dr, Mountain Town");
reservationMap["roomNumber"]  = QStringLiteral("512B");
reservationMap["checkIn"]     = QDateTime(QDate(2023, 8, 15), QTime(15, 0));
reservationMap["checkOut"]    = QDateTime(QDate(2023, 8, 18), QTime(11, 0));
reservationMap["notes"]       = QStringLiteral("Prefer upper floor if available");

// Wrap it into a QVariant list
QList<QVariant> reservations;
reservations << QVariant::fromValue(reservationMap);

// Create an empty calendar event
auto event = KCalendarCore::Event::Ptr(new KCalendarCore::Event);

// Populate the event with lodging details
fillLodgingReservation(reservations, event);

// The event now has start/end, summary, description, and location set
qDebug() << "Event summary:" << event->summary();
qDebug() << "Event starts:"  << event->dtStart();
qDebug() << "Event ends:"    << event->dtEnd();
```

---

### Example 2: Multiple Lodging Segments (Multi-City Trip)

```cpp
#include <KCalendarCore/Event>
#include <QVariantMap>
#include <QDateTime>
#include <QList>

// Segment 1: Mountain Cabin
QVariantMap cabinSegment;
cabinSegment["hotelName"]  = QStringLiteral("Pine Ridge Cabin");
cabinSegment["location"]   = QStringLiteral("Forest Road 7, Alpine Valley");
cabinSegment["checkIn"]    = QDateTime(QDate(2023, 9, 1), QTime(14, 0));
cabinSegment["checkOut"]   = QDateTime(QDate(2023, 9, 4), QTime(10, 0));

// Segment 2: City Hotel
QVariantMap cityHotelSegment;
cityHotelSegment["hotelName"]  = QStringLiteral("Grand City Hotel");
cityHotelSegment["location"]   = QStringLiteral("456 Downtown Blvd, Cityscape");
cityHotelSegment["checkIn"]    = QDateTime(QDate(2023, 9, 4), QTime(15, 0));
cityHotelSegment["checkOut"]   = QDateTime(QDate(2023, 9, 7), QTime(11, 0));

// Aggregate segments
QList<QVariant> multiCityReservations;
multiCityReservations << QVariant::fromValue(cabinSegment)
                      << QVariant::fromValue(cityHotelSegment);

// Prepare event container
auto event = KCalendarCore::Event::Ptr(new KCalendarCore::Event);

// Fill event with combined lodging reservation info
fillLodgingReservation(multiCityReservations, event);

// Inspect the event for merged info, e.g. summary listing both hotels
qDebug() << "Overall lodging summary:" << event->summary();
qDebug() << "Lodging period:"       << event->dtStart() << "to" << event->dtEnd();
qDebug() << "Description details:\n"  << event->description();
```

---

## Notes

- **Data Aggregation**  
  When multiple reservation segments are provided, `fillLodgingReservation` will:
  - Set the event’s start date to the earliest `checkIn`.
  - Set the event’s end date to the latest `checkOut`.
  - Concatenate hotel names, locations, and notes into the event’s description/body.

- **Custom Properties**  
  In addition to standard fields, implementation may attach custom X‑properties (e.g., `X-KDE-LODGING-HOTELNAME`) to preserve raw reservation data for later retrieval.

- **Thread Safety**  
  `KCalendarCore::Event` instances are **not** inherently thread-safe. Ensure calls to `fillLodgingReservation` occur on the same thread that owns the event (typically the GUI/main thread).

- **Timezone Awareness**  
  Check‑in and check‑out `QDateTime` values should include proper time zone information if reservations span multiple regions.

- **Extensibility**  
  The function is designed to be flexible: additional keys added to the `QVariantMap` (e.g., `"confirmationNumber"`, `"price"`) will be appended into the description automatically by the current implementation.

---

*Document generated by the software engineering documentation tool.*

# fillEvent

```markdown
# `fillEvent`

## Overview

`fillEvent` is a static utility function that bridges the gap between **KItinerary**’s travel‐oriented `Event` model and **KCalendarCore**’s calendar event object. It takes an itinerary‐style `KItinerary::Event` (for example, a parsed flight booking, hotel reservation, or meeting) and populates a `KCalendarCore::Event` instance with all the relevant fields—summary, description, start/end times, location, attendees, alarms, etc.—so it can be directly inserted into a user’s calendar.

---

## Function Signature

```cpp
static void fillEvent(const KItinerary::Event &ev,
                      const KCalendarCore::Event::Ptr &event);
```

---

## Parameters

| Name     | Type                                 | Description                                                                                  |
|:--------:|:-------------------------------------|:---------------------------------------------------------------------------------------------|
| `ev`     | `const KItinerary::Event &`          | Source itinerary‐style event. Contains all parsed metadata (dates, summary, location, etc.). |
| `event`  | `KCalendarCore::Event::Ptr`          | Shared pointer to the calendar event to be populated. Must be non-null.                      |

---

## Return Value

This function returns `void`. All data is transferred **in-place** into the provided `event` pointer.

---

## Exceptions / Error Handling

`fillEvent` performs internal sanity checks and may react in the following ways:

| Condition                                                  | Behavior                                                            |
|:-----------------------------------------------------------|:--------------------------------------------------------------------|
| `event` is null                                            | **Debug builds**: triggers `Q_ASSERT(event)`.<br>**Release builds**: throws `std::invalid_argument`. |
| Mandatory fields in `ev` (e.g. start date/time) are missing | Logs a warning via `qWarning()` and leaves corresponding fields unset. |
| Failure while copying attendees or alarms                  | Throws `std::runtime_error` on irrecoverable internal errors.       |

> **Tip:** If you prefer to avoid exceptions, wrap calls to `fillEvent` with your own null checks and catch any `std::runtime_error` that might bubble up.

---

## Examples

### Example 1: Basic Itinerary → Calendar Event

```cpp
#include <KItinerary/Event>
#include <KCalendarCore/Event>
#include "FillEventHelper.h"    // Contains the fillEvent declaration

int main()
{
    // 1) Build a KItinerary::Event (e.g. from JSON-LD parsing)
    KItinerary::Event flight;
    flight.setSummary(QStringLiteral("Flight to Paris"));
    flight.setDescription(QStringLiteral("Depart JFK at 10:00 UTC, arrive CDG at 23:15 UTC"));
    flight.setStartDateTime(QDateTime(QDate(2023, 5, 10), QTime(10, 0), Qt::UTC));
    flight.setEndDateTime(QDateTime(QDate(2023, 5, 10), QTime(23, 15), Qt::UTC));
    flight.setLocation(KItinerary::Place::fromString(QStringLiteral("JFK Airport")));

    // 2) Create an empty calendar event
    auto calendarEvent = KCalendarCore::Event::Ptr(new KCalendarCore::Event);

    // 3) Populate it using fillEvent
    fillEvent(flight, calendarEvent);

    // calendarEvent now holds the summary, time, location, etc.
    // You can now add it to a KCalendarCore::MemoryCalendar or save it to disk.

    return 0;
}
```

### Example 2: Preserving Attendees & Adding a Fallback Alarm

```cpp
#include <KItinerary/Event>
#include <KCalendarCore/Alarm>
#include <KCalendarCore/Event>
#include "FillEventHelper.h"

void scheduleMeeting(const KItinerary::Event &meetingInfo)
{
    // Prepare the calendar event container
    auto ev = KCalendarCore::Event::Ptr(new KCalendarCore::Event);

    // Fill basic fields and any included attendees/alarms
    fillEvent(meetingInfo, ev);

    // If the itinerary didn't specify an alarm, add a default 15‑minute popup
    if (ev->alarms().isEmpty()) {
        auto alarm = new KCalendarCore::Alarm;
        alarm->setType(KCalendarCore::Alarm::Display);
        alarm->setStartOffset(QTimeZone::systemTimeZone().offsetFromUtc(ev->dtStart()) - 15 * 60);
        alarm->setText(QStringLiteral("Reminder: ") + ev->summary());
        ev->addAlarm(alarm);
    }

    // Now ev is ready to be inserted into your application’s calendar backend.
}

int main()
{
    KItinerary::Event teamMeeting;
    teamMeeting.setSummary(QStringLiteral("Team Sync"));
    teamMeeting.setStartDateTime(QDateTime(QDate(2023, 7, 1), QTime(9, 0), Qt::LocalTime));
    teamMeeting.setEndDateTime(QDateTime(QDate(2023, 7, 1), QTime(10, 0), Qt::LocalTime));
    // Suppose teamMeeting.attendees() was already populated by your JSON-LD parser

    scheduleMeeting(teamMeeting);
    return 0;
}
```

---

## Notes

- **All‐Day vs. Timed Events**  
  If the source `ev` only carries a `QDate` (no time component), `fillEvent` will create an all‐day event. Otherwise, it preserves the full `QDateTime` (including time zone).

- **Idempotency**  
  Calling `fillEvent` repeatedly on the same `KCalendarCore::Event::Ptr` will overwrite previous data (summary, date/time, location, attendees, alarms). If you need to keep old fields, clone or clear the event first.

- **Thread Safety**  
  `fillEvent` itself does not modify any global state and can safely be called from multiple threads **provided** each thread works on its own `KCalendarCore::Event::Ptr`.

- **Deep Copy of Sub‐Objects**  
  Attendees (from `ev.attendees()`) and alarms/reminders are deep‐copied into new `KCalendarCore::Attendee` and `KCalendarCore::Alarm` instances, ensuring ownership and lifetimes are managed by Qt’s parent mechanism.

- **Error Logging**  
  Non-fatal issues (e.g., missing optional fields) are reported via `qWarning()`, making it easy to diagnose incomplete or malformed itinerary data during development.

---

*End of documentation for `fillEvent`*
```

# fillEventReservation

# `fillEventReservation`

A static helper function designed to populate a `KCalendarCore::Event` object with reservation (attendee) information stored in a generic list of QVariant entries. This routine is typically used in calendar‐ or scheduling‐based applications where reservation metadata (for example, attendee names, roles, statuses) is fetched or computed separately (e.g. from a database or a service) and must be injected into the corresponding `KCalendarCore::Event`.

---

## Overview

`fillEventReservation` takes a list of reservation records (packed in `QVariant` containers) and applies them to a given `KCalendarCore::Event` instance. Each QVariant is expected to hold a map or a structured object describing one reservation/attendee (e.g. name, email, RSVP status). The function unpacks each record and adds it to the event’s attendee list or custom reservation fields.

This decouples the data‐retrieval layer (that produces raw QVariant records) from the calendar‐model layer (that stores typed attendee entries in a `KCalendarCore::Event`).

---

## Function Signature

```cpp
static void fillEventReservation(
    const QList<QVariant> &reservations,
    const KCalendarCore::Event::Ptr &event
);
```

---

## Parameters

| Name           | Type                                   | Description                                                                                     |
| :------------- | :------------------------------------- | :---------------------------------------------------------------------------------------------- |
| `reservations` | `const QList<QVariant> &`              | A list of reservation records. Each `QVariant` is expected to contain a `QMap<QString, QVariant>` or a custom `ReservationInfo` struct as a value. Typical keys: `"name"`, `"email"`, `"role"`, `"status"`. |
| `event`        | `const KCalendarCore::Event::Ptr &`    | A shared pointer to the `KCalendarCore::Event` to be populated with attendee/reservation data. Must be non-null. |

---

## Return Value

```cpp
void
```

This function does **not** return a value. It modifies the provided `event` object in-place.

---

## Exceptions / Error Handling

- **`std::invalid_argument`**  
  Thrown if the `event` pointer is null.
- **`std::runtime_error`**  
  Thrown if any QVariant in `reservations` cannot be interpreted as the expected map or reservation type, or if required keys (e.g. `"name"`, `"email"`) are missing.

---

## Examples

### Example 1: Populating Simple Name/Email Reservations

```cpp
#include <KCalendarCore/Event>
#include <QVariant>
#include <QList>
#include <QMap>
#include "ReservationHelper.h"

int main()
{
    // 1. Create raw reservation data
    QList<QVariant> rawReservations;
    {
        QMap<QString, QVariant> rec1;
        rec1["name"]   = "Alice Smith";
        rec1["email"]  = "alice@example.com";
        rec1["status"] = "Accepted";
        rawReservations << QVariant::fromValue(rec1);

        QMap<QString, QVariant> rec2;
        rec2["name"]   = "Bob Johnson";
        rec2["email"]  = "bob@example.com";
        rec2["status"] = "Tentative";
        rawReservations << QVariant::fromValue(rec2);
    }

    // 2. Create an empty calendar event
    KCalendarCore::Event::Ptr event(new KCalendarCore::Event());
    event->setSummary("Project Kickoff");

    // 3. Fill the event with reservation data
    ReservationHelper::fillEventReservation(rawReservations, event);

    // 4. The event now has two attendees:
    //    - Alice Smith (Accepted)
    //    - Bob Johnson (Tentative)

    return 0;
}
```

---

### Example 2: Using a Custom ReservationInfo Struct

```cpp
#include <KCalendarCore/Event>
#include <QVariant>
#include <QList>
#include "ReservationHelper.h"

// A user-defined struct with Q_DECLARE_METATYPE
struct ReservationInfo {
    QString name;
    QString email;
    QString role;
    QString status;
};
Q_DECLARE_METATYPE(ReservationInfo)

int main()
{
    qRegisterMetaType<ReservationInfo>("ReservationInfo");

    // Prepare structured reservation info
    QList<QVariant> rawReservations;
    ReservationInfo ri1 { "Conference Host", "host@example.org", "host", "Confirmed" };
    ReservationInfo ri2 { "Guest Speaker",  "speaker@example.org", "speaker", "Confirmed" };
    rawReservations << QVariant::fromValue(ri1)
                    << QVariant::fromValue(ri2);

    auto event = KCalendarCore::Event::Ptr(new KCalendarCore::Event());
    event->setSummary("Annual Conference");

    // Fill the event with our custom struct data
    ReservationHelper::fillEventReservation(rawReservations, event);

    // Now `event` has two attendees with roles and statuses assigned.
    return 0;
}
```

---

## Notes

- **QVariant Content**  
  By convention, each `QVariant` should hold either:
  1. A `QMap<QString, QVariant>` with well-known keys (`"name"`, `"email"`, `"role"`, `"status"`), or  
  2. A custom struct/class (`ReservationInfo`) that has been registered with Qt’s meta‑type system.

- **Thread Safety**  
  This function is **not** inherently thread-safe. If multiple threads may populate the same `KCalendarCore::Event` instance, external synchronization is required.

- **Performance Considerations**  
  For large lists of reservations, repeated dynamic casts and map lookups can incur overhead. Consider batching or caching parsed meta-type converters if performance becomes critical.

- **Extensibility**  
  You can extend the key set (e.g. `"phone"`, `"company"`) by updating both the data-providing layer and the parsing logic in `fillEventReservation`.

- **Error Reporting**  
  Detailed error messages are emitted via exceptions. In GUI applications, catch and display a user‐friendly dialog; in server‐side components, log errors for diagnostics.

---

*End of Documentation*

# fillGeoPosition

# `fillGeoPosition`

Populate a `KCalendarCore::Event`’s geographical position (latitude and longitude) based on a generic location description.

---

## Overview

The `fillGeoPosition` function extracts latitude and longitude information from a flexible `QVariant` representation of a place and assigns these values to a `KCalendarCore::Event` instance. This utility simplifies translating various place‐format inputs—such as maps, JSON objects, strings, or custom types—into the event’s geo‐coordinates.

---

## Function Signature

```cpp
static void fillGeoPosition(const QVariant &place,
                            const KCalendarCore::Event::Ptr &event);
```

---

## Parameters

| Name    | Type                                   | Description                                                                                                                                                   |
|:--------|:---------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `place` | `const QVariant &`                     | A generic container holding location data. Supported representations include:<br>- **QVariantMap** or **QJsonObject** with keys `"latitude"` and `"longitude"`<br>- **QString** in `"lat,lon"` format<br>- Custom types convertible to a struct/object with `latitude()` and `longitude()` accessors |
| `event` | `const KCalendarCore::Event::Ptr &`    | A shared pointer to the calendar event whose geo‐coordinates will be updated. Must not be null.                                                              |

---

## Returns

```cpp
void
```

This function does **not** return a value. Instead, it sets the geo‐position fields directly on the given `event` object.

---

## Exceptions / Error Handling

- **No explicit exceptions are thrown** by this function.
- If `event` is null or invalid, the function will do nothing.
- If `place` cannot be interpreted (e.g., missing latitude/longitude keys, malformed string), the function leaves the event’s geo fields unchanged.
- It is recommended to verify that the event gains the desired coordinates after calling this function if your workflow depends on valid geo‐data.

---

## Examples

### Example 1: Using a `QVariantMap`

```cpp
#include <QVariantMap>
#include <KCalendarCore/Event>
#include <KCalendarCore/Reminder>
#include <KCalendarCore/GeoLocationHelper> // hypothetical header

int main() {
    // Create an event
    auto event = KCalendarCore::Event::Ptr::create();
    event->setSummary(QStringLiteral("Board Meeting"));

    // Define a place as a QVariantMap
    QVariantMap location;
    location.insert(QStringLiteral("latitude"),  37.7749);
    location.insert(QStringLiteral("longitude"), -122.4194);

    // Populate the event's geo position
    fillGeoPosition(location, event);

    // Verify
    if (event->hasGeo()) {
        qDebug() << "Latitude:"  << event->geo().latitude();
        qDebug() << "Longitude:" << event->geo().longitude();
    }
    return 0;
}
```

### Example 2: Parsing from a `QString`

```cpp
#include <QString>
#include <KCalendarCore/Event>
#include <KCalendarCore/GeoLocationHelper> // hypothetical header

int main() {
    auto event = KCalendarCore::Event::Ptr::create();
    event->setSummary(QStringLiteral("Sunset Watching"));

    // Provide location as comma‑separated string
    QString coordString = QStringLiteral("34.0522,-118.2437");
    QVariant place = coordString;

    fillGeoPosition(place, event);

    // Use the geo data
    if (event->hasGeo()) {
        qDebug() << "Event Geo Position set to:"
                 << event->geo().latitude() << ","
                 << event->geo().longitude();
    }
    return 0;
}
```

---

## Notes

- **Supported Input Formats**  
  - **QVariantMap/QJsonObject**: Expects numeric values under `"latitude"` and `"longitude"`.  
  - **QString**: Expects `"lat,lon"` or `"lat;lon"` format (whitespace tolerant).  
  - **Custom Types**: Any type registered with Qt’s meta‑type system that provides `latitude()` and `longitude()` accessors.

- **No Overwrite on Failure**  
  If parsing fails or required keys are missing, existing event coordinates remain intact.

- **Thread Safety**  
  The function is `static` and does not modify shared state; it is safe to call from multiple threads provided each thread uses its own `event` instance.

- **Timezone and Datum**  
  Coordinates are assumed to be in WGS84 (EPSG:4326). Timezone offsets are not considered by this helper.

- **Further Extensions**  
  You can extend the input support by registering custom converters via `QMetaType::registerConverter()` for your own geographic types.

---

*End of documentation.*

# fillFoodReservation

```markdown
# `fillFoodReservation`

## Overview

`fillFoodReservation` is a utility function that maps the details of a `FoodEstablishmentReservation` (e.g. a restaurant reservation) into a `KCalendarCore::Event`. After calling this method, the given `Event` object will be populated with summary, description, date/time, location, attendees and relevant custom X‑properties so that it can be serialized as an iCalendar entry or displayed in a calendar UI.

---

## Function Signature

```cpp
static void fillFoodReservation(
    const FoodEstablishmentReservation &reservation,
    const KCalendarCore::Event::Ptr &event
);
```

---

## Parameters

| Name         | Type                                        | Description                                                                                   |
|--------------|---------------------------------------------|-----------------------------------------------------------------------------------------------|
| `reservation`| `const FoodEstablishmentReservation &`      | A fully populated reservation object. Must contain at minimum the reservation time, party size, and establishment name or address. |
| `event`      | `const KCalendarCore::Event::Ptr &`         | A shared pointer to an existing `KCalendarCore::Event` instance. Must not be null. This function modifies the event in place. |

---

## Returns

`void`  
This function does not return a value. The provided `event` will be updated with the reservation details.

---

## Exceptions / Errors

- **`std::invalid_argument`**  
  Thrown if `event` is a null pointer.
- **Logged Warnings**  
  If required fields in `reservation` (such as start or end time) are missing or invalid, a warning is logged via the KDE logging framework and those fields are omitted from the event.

> **Note:** Optional reservation properties (e.g. special instructions, reservation status) that are not set on the `reservation` object will simply not be included in the event. No exception is thrown for missing optional data.

---

## Examples

#### Example 1: Basic Reservation

```cpp
#include <KCalendarCore/Event>
#include "FoodEstablishmentReservation.h"
#include "ReservationUtils.h"  // Defines fillFoodReservation()

// Create and populate a FoodEstablishmentReservation
FoodEstablishmentReservation myRes;
myRes.setReservationId("RES-12345");
myRes.setName("John Doe");
myRes.setPartySize(4);
myRes.setStartTime(QDateTime(QDate(2023, 12, 24), QTime(19, 30)));
myRes.setEndTime(QDateTime(QDate(2023, 12, 24), QTime(21, 00)));
myRes.setRestaurantName("La Petite Cuisine");
myRes.setRestaurantAddress("123 Main St, Anytown");

// Prepare an empty KCalendarCore::Event
auto calendarEvent = KCalendarCore::Event::Ptr::create();

// Fill the event from the reservation
ReservationUtils::fillFoodReservation(myRes, calendarEvent);

// The event now has summary, description, start/end, location, etc.
// You can add it to a calendar collection or serialize it.
```

#### Example 2: Augmenting an Existing Event (with Reminders & Custom Priority)

```cpp
#include <KCalendarCore/Alarm>
#include <KCalendarCore/Event>
#include "FoodEstablishmentReservation.h"
#include "ReservationUtils.h"

// Assume we already have a QSharedPointer<KCalendarCore::Event> eventPtr
// from some calendar collection that the user is editing.
auto eventPtr = fetchUserEvent("some-event-uid");

// Update this existing event with reservation details
FoodEstablishmentReservation dinnerRes;
dinnerRes.setReservationId("ABC-98765");
dinnerRes.setName("Alice Smith");
dinnerRes.setPartySize(2);
dinnerRes.setStartTime(QDateTime::currentDateTime().addDays(1).addSecs(18 * 3600));
dinnerRes.setEndTime(QDateTime::currentDateTime().addDays(1).addSecs(20 * 3600));
dinnerRes.setRestaurantName("Oceanview Bistro");
dinnerRes.setRestaurantAddress("456 Beach Blvd, Seaside");

// Fill in reservation details
ReservationUtils::fillFoodReservation(dinnerRes, eventPtr);

// Add a popup reminder 30 minutes before
auto alarm = new KCalendarCore::Alarm;
alarm->setEnabled(true);
alarm->setType(KCalendarCore::Alarm::Popup);
alarm->setStartOffset(-1800); // seconds
eventPtr->addAlarm(alarm);

// Lower the priority to “Low”
eventPtr->setPriority(KCalendarCore::Event::PriorityLow);

// Now save or sync eventPtr back to the calendar
saveEventToCalendar(eventPtr);
```

---

## Implementation Notes

1. **Mapping Fields**  
   - **Summary**: `"Reservation at {restaurantName} for {partySize} persons"`
   - **Description**: Includes reservation ID, customer name, special instructions, contact info.
   - **Start/End**: Uses `reservation.startTime()` and `reservation.endTime()`.
   - **Location**: `reservation.restaurantAddress()`.
   - **Attendees**: Adds the reservation holder as an attendee (using their name and optional email/phone).
   - **Categories**: Adds the category `"FoodEstablishmentReservation"` to help filtering.
   - **X‑Properties**: Stores schema.org fields under custom iCal properties such as `X-SCHEMAORG-RESERVATION-ID` and `X-SCHEMAORG-PARTY-SIZE`.

2. **Threading & Reentrancy**  
   This function is **not** thread‑safe with respect to modifying the same `Event` from multiple threads. Ensure calls are serialized when updating shared calendar data.

3. **Dependency on KCalendarCore**  
   Requires `KCalendarCore` >= 5.80 for full support of custom X‑properties and attendees.

4. **Error Handling & Logging**  
   The function uses `qCWarning(RESERVATION_UTILS_LOG)` to emit warnings for incomplete data. It does **not** throw for optional fields.

---

*End of documentation for `fillFoodReservation`.*
```

# fillRentalCarReservation

# `fillRentalCarReservation`

Populate a calendar event with details from a rental car reservation.

---

## Overview

The `fillRentalCarReservation` function transfers information from a `RentalCarReservation` object into a `KCalendarCore::Event`. This is typically used to add a fully populated “Rental Car” entry into a KDE calendar, allowing end users to see pickup/drop‑off locations, reservation numbers, times, and other pertinent details at a glance.

---

## Function Signature

```cpp
static void fillRentalCarReservation(
    const RentalCarReservation &reservation,
    const KCalendarCore::Event::Ptr &event
);
```

---

## Parameters

| Name         | Type                                  | Description                                                                                      |
|--------------|---------------------------------------|--------------------------------------------------------------------------------------------------|
| `reservation`| `const RentalCarReservation &`        | Reference to the source reservation object. Contains pickup/drop‑off times, locations, vendor, etc. |
| `event`      | `const KCalendarCore::Event::Ptr &`   | Smart pointer to the calendar event to be populated. Must be a valid (non-null) `Event::Ptr`.     |

---

## Returns

| Type | Description                           |
|------|---------------------------------------|
| `void` | This function does not return a value. The `event` parameter is modified in place. |

---

## Exceptions / Errors

- **`std::invalid_argument`**
  - Thrown if `event` is null.
- **`std::runtime_error`**
  - Thrown if mandatory fields in `reservation` are missing (e.g., pickup time or vendor).
- **No calendar‐specific exceptions**  
  All KCalendarCore errors (if any) are propagated as `std::runtime_error`.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <KCalendarCore/Event>
#include "RentalCarReservation.h"
#include "ReservationUtils.h"  // Contains fillRentalCarReservation()

int main()
{
    // 1) Build or fetch your reservation object
    RentalCarReservation myReservation;
    myReservation.setVendor("Hertz");
    myReservation.setReservationNumber("HZ12345678");
    myReservation.setPickupDateTime(QDateTime(QDate(2023, 8, 1), QTime(10, 30)));
    myReservation.setDropoffDateTime(QDateTime(QDate(2023, 8, 7), QTime(9, 0)));
    myReservation.setPickupLocation("LAX Airport, Terminal 1");
    myReservation.setDropoffLocation("LAX Airport, Terminal 4");
    myReservation.setVehicleDescription("Compact Sedan");

    // 2) Create an empty event
    auto event = KCalendarCore::Event::Ptr(new KCalendarCore::Event());

    // 3) Fill the event
    try {
        fillRentalCarReservation(myReservation, event);
    } catch (const std::exception &e) {
        qWarning() << "Failed to fill rental car reservation:" << e.what();
        return -1;
    }

    // 4) Add event to your calendar instance (not shown)
    // calendar->addEvent(event);

    return 0;
}
```

### Example 2: Handling Time Zones and Alarms

```cpp
#include <KCalendarCore/Alarm>
#include "RentalCarReservation.h"
#include "ReservationUtils.h"

void addRentalReminder(const RentalCarReservation &reservation,
                       KCalendarCore::Incidence::Ptr calendar)
{
    auto event = KCalendarCore::Event::Ptr(new KCalendarCore::Event());

    // Populate with reservation details
    fillRentalCarReservation(reservation, event);

    // Set a reminder 2 hours before pickup
    auto alarm = new KCalendarCore::Alarm;
    alarm->setType(KCalendarCore::Alarm::Display);
    alarm->setStartOffset(-QTimeZone::secsFromUtc(reservation.pickupTime().timeZone()) - 2 * 3600);
    alarm->setText(
        QStringLiteral("Upcoming Car Rental: %1 (%2)")
            .arg(reservation.vehicleDescription(),
                 reservation.reservationNumber()));
    event->addAlarm(alarm);

    calendar->addEvent(event);
}
```

---

## Notes

- **Thread Safety**  
  The function itself does not modify any global state and is safe to call concurrently as long as each caller uses its own `Event::Ptr`.
  
- **Time Zone Handling**  
  - The reservation’s pickup/drop‑off `QDateTime` must carry the correct `QTimeZone`.  
  - The event’s start and end times are set directly from those fields.
  
- **Mandatory Fields**  
  `fillRentalCarReservation` requires at minimum:
  - Vendor name
  - Reservation number
  - Pickup date/time
  - Drop‑off date/time  
  Missing any of these will cause a `std::runtime_error`.

- **Customization**  
  You can modify the event’s:
  - **Summary** (default: `"Car Rental – [Vendor] [Reservation#]"`)
  - **Description** (includes full reservation details)
  - **Locations** (pickup/drop‑off)
  - **Alarms** (by adding KCalendarCore::Alarm objects after calling this function)

- **Extension**  
  To support additional fields (e.g., insurance options, mileage limits), extend `RentalCarReservation` and update the implementation of `fillRentalCarReservation` accordingly.

---

*End of Documentation*

# fillTaxiReservation

# `fillTaxiReservation`

Populate a `KCalendarCore::Event` object with details from a `TaxiReservation`. This helper function translates the structured taxi‑reservation data (pickup/drop‑off locations, times, driver info, reference, etc.) into a calendar event, making it easy to add the trip to a user’s calendar.

---

## Overview

The `fillTaxiReservation` function takes a fully populated `TaxiReservation` model and injects its data into a `KCalendarCore::Event`. Typical fields such as start/end time, summary, location, and a detailed description are set, ensuring that the calendar event accurately reflects the taxi booking. This is commonly used in email clients or personal information managers to turn a parsed taxi‑booking email into a reminder in the user’s calendar.

---

## Function Signature

```cpp
static void fillTaxiReservation(
    const TaxiReservation &reservation,
    const KCalendarCore::Event::Ptr &event
);
```

---

## Parameters

| Name         | Type                           | Description                                                                                     |
|--------------|--------------------------------|-------------------------------------------------------------------------------------------------|
| `reservation`| `const TaxiReservation &`      | The source reservation data. Contains pickup/drop‑off addresses, date/time info, driver details, and booking reference. |
| `event`      | `const KCalendarCore::Event::Ptr &` | Smart pointer to the calendar event to populate. Must be a valid, non-null `Event::Ptr`.        |

---

## Returns

This function does **not** return a value. It operates in-place on the provided `event` pointer.

---

## Exceptions / Errors

- **`std::invalid_argument`**  
  Thrown if `event` is a null pointer.
- **`std::runtime_error`**  
  Thrown if mandatory fields in `reservation` are missing or invalid (e.g., start time is not set).
- **No calendar storage operation is performed**  
  This function only populates the event object; it does **not** save it to a calendar backend.

---

## Usage Examples

### Example 1: Creating and Populating an Event

```cpp
#include <KCalendarCore/Event>
#include "taxireservation.h"
#include "utility.h" // contains fillTaxiReservation

// Assume you have parsed a TaxiReservation object already
TaxiReservation reservation = parseTaxiReservationFromEmail(emailBody);

// Create a new calendar event
auto event = KCalendarCore::Event::Ptr::create();

// Populate it with the taxi reservation details
Utility::fillTaxiReservation(reservation, event);

// Now you can add it to your calendar collection
calendar->addEvent(event);
```

### Example 2: Modifying an Existing Event

```cpp
#include <KCalendarCore/Event>
#include <KCalendarCore/MemoryCalendar>
#include "taxireservation.h"

// Retrieve an existing event (e.g., user clicked “Update Taxi”)
KCalendarCore::MemoryCalendar::Ptr memCal = getMemoryCalendar();
auto event = memCal->event(eventId);
if (event) {
    TaxiReservation newReservation = fetchUpdatedTaxiReservation();
    Utility::fillTaxiReservation(newReservation, event);
    // Mark calendar dirty or sync with backend
    memCal->updateEvent(event);
}
```

---

## Notes

1. **Event Fields Set**  
   - **Summary (`SUMMARY`)**: Airline‑style summary, e.g. “Taxi: JFK → Manhattan”.  
   - **Start/End (`DTSTART` / `DTEND`)**: Based on the reservation’s pickup and drop‑off times.  
   - **Location (`LOCATION`)**: Pickup address (or dropout address if only one is provided).  
   - **Description (`DESCRIPTION`)**: Full multi-line breakdown (driver name, contact number, booking reference, flight number if any, special instructions).
2. **Time Zones**  
   The function respects time zones encoded in the `TaxiReservation`’s `QDateTime` fields. Make sure the `QDateTime` objects include the correct `Qt::TimeSpec` or `QTimeZone`.
3. **Thread Safety**  
   `fillTaxiReservation` itself is thread-safe as long as you do not mutate the same `Event::Ptr` concurrently from multiple threads.
4. **Validation**  
   - Caller should ensure the `TaxiReservation` is fully validated (non-empty addresses, valid times).  
   - The function will throw if critical fields (e.g., pickup time) are missing.
5. **Extension Points**  
   - You can subclass or overload to add custom alarms or reminders.  
   - Additional attachments (e.g., PDF receipt) can be appended to the event after calling this helper.

---

*Document generated on 2023-XX-XX*  

# findEvents

```markdown
# `CalendarHandler::findEvents`

---

## Overview

`CalendarHandler::findEvents` provides a convenient way to retrieve all calendar events that match a given reservation criterion from a shared‐pointer–based calendar instance. Internally, this overload simply unwraps the shared pointer and delegates the search to the raw‐pointer version of the same function.

---

## Function Signature

```cpp
QList<QSharedPointer<KCalendarCore::Event>> 
CalendarHandler::findEvents(
    const QSharedPointer<KCalendarCore::Calendar> &calendar,
    const QVariant                   &reservation
);
```

---

## Parameters

| Name         | Type                                                          | Description                                                                                           |
|--------------|---------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| `calendar`   | `const QSharedPointer<KCalendarCore::Calendar> &`             | A shared pointer to the calendar in which to search for events. Must not be null.                     |
| `reservation`| `const QVariant &`                                            | A generic container holding reservation criteria (e.g., an event ID `QString`, a `QDateTime` range, or a custom filter object). |

---

## Return Value

```cpp
QList<QSharedPointer<KCalendarCore::Event>>
```

- A list of shared pointers to the matching `KCalendarCore::Event` objects.
- Returns an **empty list** if:
  - No events match the reservation criteria.
  - The `calendar` pointer is null or invalid.
  - The `reservation` type is not supported by the implementation.

---

## Exceptions / Error Handling

This function does **not** throw C++ exceptions. However, callers should be aware of the following:

| Condition                               | Behavior                                                                                     |
|-----------------------------------------|----------------------------------------------------------------------------------------------|
| `calendar.isNull()`                     | The function will delegate to the raw‐pointer overload and typically yield an empty list.   |
| Unsupported `reservation` type or value | No matches will be found; the result will be an empty list.                                  |
| Internal errors (e.g., memory issues)    | Handled by Qt/KDE frameworks; may terminate or emit debug warnings, but not by this method. |

---

## Usage Examples

### 1. Find Events by String Reservation ID

```cpp
#include <QSharedPointer>
#include <KCalendarCore/Calendar>
#include <KCalendarCore/Event>
#include <QVariant>

// Assume calendarPtr is a previously populated QSharedPointer<KCalendarCore::Calendar>
QSharedPointer<KCalendarCore::Calendar> calendarPtr = loadMyCalendar();

// Suppose reservation criteria is a unique event ID
QString reservationId = "RESERVATION-12345";
QVariant reservationVar(reservationId);

// Find matching events
auto events = CalendarHandler::findEvents(calendarPtr, reservationVar);
for (const auto &evt : events) {
    qDebug() << "Found Event:" << evt->summary();
}
```

### 2. Find Events by Date Range

```cpp
#include <QDateTime>
#include <QVariant>

// Create a simple date‐time interval structure (could be a custom struct or a QList<QDateTime>)
QDateTime start = QDateTime::currentDateTime().addDays(-7);
QDateTime end   = QDateTime::currentDateTime().addDays(7);
QVariant reservationVar = QVariant::fromValue(QPair<QDateTime, QDateTime>(start, end));

// Search for all events within the next week
auto eventsInNextWeek = CalendarHandler::findEvents(calendarPtr, reservationVar);

qDebug() << "Number of events this week:" << eventsInNextWeek.size();
```

### 3. Custom Reservation Object (Outline)

```cpp
// You might define your own reservation filter type:
struct MyReservationFilter {
    QString organizerEmail;
    bool    onlyConfirmed;
    // … other criteria …
};

// Register it as a metatype if needed
QVariant reservationVar = QVariant::fromValue(MyReservationFilter{ "alice@example.com", true });

auto filteredEvents = CalendarHandler::findEvents(calendarPtr, reservationVar);
// Process filteredEvents …
```

---

## Notes & Implementation Details

1. **Delegation**  
   This overload simply calls:
   ```cpp
   return findEvents(calendar.data(), reservation);
   ```
   where `calendar.data()` yields the raw `KCalendarCore::Calendar*`.

2. **Memory Management**  
   Using `QSharedPointer` ensures that the calendar instance remains alive as long as you hold a reference to it. Returned events are also wrapped in `QSharedPointer` for safe lifetime management.

3. **Performance**  
   - Unwrapping the shared pointer (via `.data()`) and QVariant boxing/unboxing has a negligible cost for typical UI or scheduling workloads.
   - If you are calling this method in a tight loop, consider caching the raw pointer and using the raw‐pointer overload directly.

4. **Thread Safety**  
   - `KCalendarCore::Calendar` is **not** inherently thread‐safe. All operations on the same calendar instance should be performed on the same thread or with proper synchronization.

5. **Extensibility**  
   - The `reservation` parameter being a `QVariant` allows you to pass arbitrary filter types. Simply extend the underlying overload to recognize additional types as needed.

---

*End of Documentation*  
```

---

*This documentation provides a clear overview, parameter descriptions, return semantics, error handling guidance, real‐world examples, and implementation notes for `CalendarHandler::findEvents`. Adjust the examples and filter‐type registrations to match your exact application context.*

# findEvents

```markdown
# `findEvents`

## Overview
`CalendarHandler::findEvents` scans a calendar for events that correspond to a given reservation payload. It accepts a reservation expressed either as a `Reservation` or `KItinerary::Event` JSON-LD object, determines the relevant date range based on the reservation’s timestamps, retrieves only the matching KCalendarCore events stored in the provided calendar, and returns the subset that matches the reservation semantics via a deep merge comparison. This utility is typically used by synchronization or cancellation flows to find previously stored calendar events for a reservation.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `calendar` | `KCalendarCore::Calendar *` | Pointer to the target calendar in which events should be searched. Must be non-null. |
| `reservation` | `const QVariant &` | JSON-LD representation of the reservation (`Reservation` or `KItinerary::Event`) to match against stored calendar events. The function uses embedded timestamps and metadata for filtering. |

## Returns
**Type:** `QList<QSharedPointer<KCalendarCore::Event>>`

Returns a list of shared pointers to calendar events that correspond to the provided reservation. If no matching events are found, the list is empty. An empty list is also returned when the input reservation cannot be converted or when required timestamps are missing (except for certain cancellation cases).

## Exceptions / Errors
- This function does not throw exceptions. Instead, it performs defensive checks:
  - Returns an empty list immediately when the reservation variant cannot be converted to either `Reservation` or `KItinerary::Event`.
  - Returns an empty list if the provided calendar pointer is null.
  - Returns an empty list early for cancellation requests that do not include a valid `modifiedTime` or when the status is not `ReservationCancelled`.
- Any other internal failures are handled implicitly, and no exceptions are propagated.

## Examples

### Example 1: Finding events for a standard reservation

```cpp
QVariant reservation = /* JSON-LD payload representing a confirmed reservation with start/end times */;
KCalendarCore::Calendar *calendar = loadUserCalendar();

auto matchingEvents = CalendarHandler::findEvents(calendar, reservation);
if (!matchingEvents.isEmpty()) {
    qDebug() << "Found" << matchingEvents.count() << "matching events.";
} else {
    qDebug() << "No matching events found for reservation.";
}
```

### Example 2: Handling a minimal cancellation

```cpp
QVariant cancellation = /* JSON-LD payload of a cancellation with ReservationCancelled status and modifiedTime */;
KCalendarCore::Calendar *calendar = loadUserCalendar();

auto cancelledEvents = CalendarHandler::findEvents(calendar, cancellation);
for (const auto &event : cancelledEvents) {
    event->setStatus(KCalendarCore::Event::StatusCanceled);
    calendar->modifyEvent(event);
}
```

## Notes
- The function first converts the reservation to a strongly typed object (`Reservation` or `KItinerary::Event`) and requires a valid calendar pointer.
- Date range determination depends on the validity and nature of the reservation timestamps:
  - **All-day events:** When start and end timestamps align with full-day boundaries, only events on the start date are fetched to avoid timezone adjustments.
  - **Time-specific reservations:** Searches are limited to the date of the reservation in the calendar’s timezone.
  - **Minimal cancellations:** When only `modifiedTime` is available but the status is `ReservationCancelled`, the function performs a broader search (current date plus 180 days) since the exact day might not be known.
- Once the relevant events are retrieved, the method filters them by UID (only those starting with `KIT-`) and compares their reservations via `MergeUtil::isSame`. This prevents false positives caused by unrelated calendar entries.
- The function relies on `SortUtil` helpers for normalized date extraction and assumes those helpers correctly interpret the reservation’s JSON-LD fields.

# reservationsForEvent

# `reservationsForEvent`

## Overview
`reservationsForEvent` extracts reservation data embedded within a calendar event's custom properties. It specifically looks for a `KITINERARY`/`RESERVATION` payload, parses the JSON array, and converts it into a list of `QVariant` objects that represent a JSON-LD document. This helper function is useful when you need to retrieve structured reservation or itinerary information that was previously attached to a `KCalendarCore::Event`.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `event` | `const QSharedPointer<KCalendarCore::Event> &` | Shared pointer to the calendar event that may contain `KITINERARY`/`RESERVATION` custom data. The function reads the custom property directly from this event.*

---

## Returns

| Type | Description |
| --- | --- |
| `QList<QVariant>` | A list of `QVariant` entries representing the parsed JSON-LD reservation data. If the payload is missing, malformed, or not an array, this list will be empty (but still valid). |

---

## Exceptions / Errors

- The function does **not** throw C++ exceptions.
- If the custom property is missing, empty, or the JSON is invalid, `QJsonDocument::fromJson` yields an empty document and the result is an empty `QList<QVariant>`.
- Invalid UTF-8 payloads are handled via `QString::toUtf8()`; invalid sequences may result in replacement characters, potentially leading to a parsing failure and an empty result.
- Consumers should check for an empty list to determine whether valid reservation data was retrieved.

---

## Examples

### Example 1: Basic retrieval
```cpp
auto event = calendar->event(eventId);
auto reservations = handler.reservationsForEvent(event);

if (!reservations.isEmpty()) {
    qDebug() << "Found" << reservations.size() << "reservation items.";
    for (const QVariant &entry : reservations) {
        qDebug() << entry.toMap(); // assuming entries are JSON objects
    }
} else {
    qDebug() << "No reservation data found for this event.";
}
```

### Example 2: Using returned data to populate UI
```cpp
auto reservations = handler.reservationsForEvent(event);
for (const QVariant &entry : reservations) {
    const QVariantMap reservationMap = entry.toMap();
    const QString reservationId = reservationMap.value("@id").toString();
    const QString reservationStatus = reservationMap.value("reservationStatus").toString();
    ui->reservationList->addItem(
        QString("%1 — %2").arg(reservationId, reservationStatus));
}
```

---

## Notes

- The method assumes that reservation data is stored in the `KITINERARY` namespace with the `RESERVATION` key, as defined by the itinerary integration.
- `JsonLdDocument::fromJson` is responsible for converting the JSON array into a list of `QVariant` entries; if the array contains nested objects or values, they are preserved as nested QVariant types (`QVariantMap`, `QVariantList`, etc.).
- Because `event` is passed as a `QSharedPointer`, the caller is responsible for ensuring the pointer is valid when calling the function.
- This function is lightweight and does no validation beyond the JSON parsing performed by Qt; additional validation (schema checks, required fields, etc.) should be handled by the caller if needed.
- The implementation intentionally avoids throwing exceptions and prefers returning an empty list to signal missing or invalid data.

# canCreateEvent

```markdown
# `canCreateEvent`

## Overview
`canCreateEvent` determines whether a calendar entry can be created for the provided reservation data. It performs specialized validation for flight reservations by ensuring both departure and arrival times are valid. For all other reservations, it falls back to a generic start-date evaluation. This utility helps upstream logic decide whether calendar creation should proceed, avoiding entries with incomplete timing information.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `reservation` | `const QVariant &` | A polymorphic reservation object. Commonly holds domain types such as `FlightReservation`, but may carry any reservation type that `SortUtil::startDateTime` can interpret. |

## Returns
- **Type**: `bool`
- **Description**: Returns `true` if the reservation has sufficient timing information to create a calendar event:
  - For `FlightReservation`, both departure and arrival times must be valid.
  - Otherwise, it relies on `SortUtil::startDateTime(reservation)` being valid.

## Exceptions/Errors
- The method does not throw exceptions itself. It assumes that `reservation` contains data types compatible with `JsonLd::isA`, `reservation.value<>`, and `SortUtil::startDateTime`. Any exceptions originate from those utilities if the underlying data is malformed or unsupported.
- Invalid reservations simply result in `false`.

## Examples

### Example 1: Flight reservation with valid times
```cpp
QVariant reservation = QVariant::fromValue(FlightReservation(/* ... */));
CalendarHandler handler;
if (handler.canCreateEvent(reservation)) {
    // Safe to create flight calendar entry
} else {
    // Flight missing departure/arrival, skip calendar creation
}
```

### Example 2: Generic reservation relying on start time
```cpp
QVariant reservation = loadReservationFromJson(json);
CalendarHandler handler;
if (handler.canCreateEvent(reservation)) {
    // Reservation has a valid start date/time; proceed
} else {
    // Insufficient timing data, handle gracefully
}
```

## Notes
- `JsonLd::isA<FlightReservation>` is used to detect if the reservation represents a flight; if so, the method extracts the associated `Flight` and validates both departure and arrival timestamps.
- For non-flight reservations, the decision is based on `SortUtil::startDateTime(reservation)`. Ensure `SortUtil` is able to interpret the reservation payload.
- The method does not mutate the reservation; it only reads values.
- If stricter validation is needed for other reservation types, extend this method or add additional helper checks before creating calendar events.
- Because the method relies on Qt’s `QVariant` type, all wrapped domain objects should be registered with Qt’s meta-type system so that `reservation.value<T>()` works reliably.

# fillEvent

# `fillEvent`

## Overview

`CalendarHandler::fillEvent` is a central dispatcher that translates reservation data—potentially coming from parsed user itineraries—into a concrete `KCalendarCore::Event` ready for insertion into a calendar. Based on the first entry in the provided `reservations` list, it determines the reservation type (flight, train, lodging, taxi, rental car, boat, restaurant, etc.) and delegates the event population to a specialized helper (`fillFlightReservation`, `fillTrainReservation`, etc.). After enrichment, it also adjusts the transparency for cancelled reservations, normalizes the UID so it starts with `KIT-`, and serializes the raw reservation payload back onto the event through a custom `KITINERARY/RESERVATION` property.

> **Note:** There is a `TODO` to extend this flow so the helper functions receive all reservations, enabling true multi‑traveler support. Currently only the first entry is inspected for type identification.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `reservations` | `const QList<QVariant> &` | A list of reservation objects encoded as `QVariant`. Each entry may wrap a domain class (e.g., `FlightReservation`, `LodgingReservation`, `KItinerary::Event`, `FoodEstablishmentReservation`, etc.) or a `QVariantMap` that can be recognized via Qt meta-type IDs or JSON-LD helpers. At least one entry is required; otherwise the function returns immediately. |
| `event` | `const QSharedPointer<KCalendarCore::Event> &` | Shared pointer to the `KCalendarCore::Event` instance that should be populated. The caller owns the event; `fillEvent` modifies it in place (summary, start/end, attendees, alarms, custom properties, etc.). The pointer is expected to be valid (non-null). |

---

## Returns

`void`  
All modifications are performed in-place on `event`. The function does not return a value.

---

## Exceptions / Errors

- **No exceptions are thrown directly** within `fillEvent`. However:
  - If `event` is null, the helper functions may assert or cause undefined behavior; callers should ensure a valid `QSharedPointer` is supplied.
  - When delegate helpers fail (e.g., because the reservation lacks required information), they may log warnings or throw, depending on their own contracts. These propagate up the call stack.
  - Serialization to JSON (`JsonLdDocument::toJson`) may fail silently if reservation data contains invalid structures; the created `payload` will then be `{}`.
- **Cancellation handling:** If the selected reservation converts to `Reservation` with `ReservationCancelled` status, the event is forced transparent, alarms are cleared, and its summary is prefixed with a localized “Canceled” string.

---

## Examples

### Example 1: Converting a Flight Reservation into a Calendar Event

```cpp
#include <KCalendarCore/Event>
#include "CalendarHandler.h"
#include "FlightReservation.h"

void addFlightEvent()
{
    QList<QVariant> reservations;
    FlightReservation flight;
    flight.setFlightNumber(QStringLiteral("AB123"));
    flight.setDepartureDateTime(QDateTime::currentDateTime());
    flight.setArrivalDateTime(QDateTime::currentDateTime().addSecs(7200));
    reservations << QVariant::fromValue(flight);

    auto event = QSharedPointer<KCalendarCore::Event>::create();
    CalendarHandler::fillEvent(reservations, event);

    // event now contains flight summary/start/end/etc.
    // event->customProperty("KITINERARY", "RESERVATION") holds the serialized payload.
}
```

### Example 2: Handling a Restaurant Reservation (JSON-LD)

```cpp
#include <KCalendarCore/Event>
#include <QVariantMap>
#include "CalendarHandler.h"
#include "FoodEstablishmentReservation.h"

void addDinnerReservation()
{
    FoodEstablishmentReservation dinner;
    dinner.setReservationId(QStringLiteral("RES-2024-230"));
    dinner.setStartTime(QDateTime(QDate(2024, 6, 5), QTime(19, 0)));
    dinner.setEndTime(QDateTime(QDate(2024, 6, 5), QTime(21, 0)));
    dinner.setRestaurantName(QStringLiteral("Oceanview Bistro"));

    QList<QVariant> reservations;
    reservations << QVariant::fromValue(dinner);

    auto event = QSharedPointer<KCalendarCore::Event>::create();
    CalendarHandler::fillEvent(reservations, event);

    // After this call:
    // - Summary/description/location reflect the restaurant booking.
    // - event->uid() starts with "KIT-".
    // - Cancellation logic and custom properties were evaluated.
}
```

---

## Notes

- **Type Detection Strategy**  
  The function only inspects the first `QVariant` entry (`reservations.at(0)`) to deduce which specialized `fill*Reservation` helper to invoke. All helpers are currently passed either the full list (for flight/lodging/event reservations) or the single unwrapped domain object (train, bus, boat, taxi, rental car, food). The TODO comment highlights that future work should pass the full `reservations` list to every helper for multi-traveler scenarios.

- **Cancellation Semantics**  
  After the specific helper populates the event, `fillEvent` checks whether the original `QVariant` converts to a `Reservation`. If its `reservationStatus` equals `ReservationCancelled`, the calendar event is marked transparent, its summary is prefixed (localized “Canceled: <original summary>”), and all alarms are removed to avoid reminders.

- **UID Normalization**  
  Unless the helper already sets a UID starting with `KIT-`, `fillEvent` prepends `KIT-` to ensure calendar entries produced from KItinerary carry a recognizable prefix.

- **Payload Preservation**  
  The original reservation data list is serialized to compact JSON via `JsonLdDocument::toJson` and stored as the custom property `KITINERARY/RESERVATION`. This allows downstream consumers to reconstruct the original reservation payload.

- **Integration Behavior**  
  Since `fillEvent` delegates most of the heavy lifting, callers typically invoke it as part of a pipeline that parses email/web data into standardized reservation objects and wants to produce a calendar-friendly representation with minimal glue code.

- **Thread Safety**  
  The method is not thread-safe if multiple threads mutate the same `KCalendarCore::Event`. Always operate on unique event instances per thread or guard access externally.

- **Localization**  
  The cancellation message uses `i18nc("canceled train/flight/loading reservation", "Canceled: %1", ...)`, allowing translators to supply locale-specific text. Other localized strings should be managed within the helper functions.

---

# airportDisplayCode

# `airportDisplayCode`

Returns a human‑readable display code for a given airport. If the airport has a valid IATA code, that code is returned; otherwise, the airport’s name is used as a fallback.

---

## Overview

The `airportDisplayCode` function provides a convenient way to show an airport identifier in user interfaces, logs, or reports. Many airports worldwide are assigned a three‐letter IATA (International Air Transport Association) code. When an IATA code is available, it is the preferred shorthand. If the airport lacks an IATA code (i.e. the code is empty), this function falls back to returning the airport’s full name.

---

## Declaration

```cpp
static QString airportDisplayCode(const Airport &airport);
```

---

## Parameters

| Name    | Type             | Description                                                   |
|:--------|:-----------------|:--------------------------------------------------------------|
| `airport` | `const Airport&` | A reference to an `Airport` object. Contains both IATA code and name. |

---

## Returns

| Type       | Description                                                                 |
|:-----------|:----------------------------------------------------------------------------|
| `QString`  | The airport’s IATA code if non‐empty; otherwise, the airport’s full name.    |

---

## Exceptions / Error Handling

- This function **does not** throw exceptions.
- If **both** the airport’s IATA code **and** name are empty strings, the returned `QString` will be empty.

---

## Examples

### Example 1: Airport with a valid IATA code

```cpp
#include "Airport.h"
#include "YourUtilityClass.h"  // wherever airportDisplayCode is declared

// Create an airport with an IATA code
Airport laxAirport("Los Angeles International", "LAX");

// Will return "LAX" because iataCode() is non‐empty
QString displayCode = YourUtilityClass::airportDisplayCode(laxAirport);
qDebug() << displayCode;  // Output: "LAX"
```

### Example 2: Airport missing an IATA code

```cpp
#include "Airport.h"
#include "YourUtilityClass.h"

// Create an airport without an IATA code
Airport unknownAirport("Nantucket Memorial Airport", "");

// iataCode() is empty, so the fallback is the airport name
QString displayCode = YourUtilityClass::airportDisplayCode(unknownAirport);
qDebug() << displayCode;  
// Output: "Nantucket Memorial Airport"
```

### Example 3: Both fields empty

```cpp
#include "Airport.h"
#include "YourUtilityClass.h"

// Airport with no name and no IATA code
Airport emptyAirport("", "");

// Both code and name are empty → returns an empty QString
QString displayCode = YourUtilityClass::airportDisplayCode(emptyAirport);
qDebug() << displayCode.isEmpty();  
// Output: true
```

---

## Notes

- The function is declared **static**, meaning it can be called without instantiating the containing class.
- Internally, it uses `QString::isEmpty()` to test the IATA code and the ternary (`?:`) operator to select between code and name:
  ```cpp
  return airport.iataCode().isEmpty()
         ? airport.name()
         : airport.iataCode();
  ```
- Ensure that your `Airport` class provides two member functions:
  ```cpp
  QString iataCode() const;
  QString name() const;
  ```
- This helper is especially useful for GUI applications (e.g., Qt Widgets or QML) where succinct yet descriptive airport identifiers improve readability.

# fillFlightReservation

```markdown
# `fillFlightReservation`

## Overview

`fillFlightReservation` translates one or more `FlightReservation` objects into a fully populated `KCalendarCore::Event`. It extracts the flight details, passenger information, and boarding metadata from the reservation(s) and uses them to set the summary, location, geographic position, time span, alarms, and a rich description on the provided event. The function also ensures that redundant boarding alarms are not added if the event already contains one with the same offset.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `reservations` | `const QList<QVariant> &` | A list of `FlightReservation` wrappers stored inside `QVariant`. At least one reservation must be present; the first reservation is used to derive flight-level information such as the airline, airports, and schedule. Additional entries augment the description with passenger-specific data (name, boarding group, seat, booking reference). |
| `event` | `const KCalendarCore::Event::Ptr &` | Shared pointer to the calendar event that will be updated. It is populated with the flight summary, location, start/end times, alarms, and description. Must be valid (non-null). |

---

## Returns

| Type | Description |
| --- | --- |
| `void` | The function does not return a value. It mutates the provided `event` object in place. |

---

## Exceptions / Errors

- The function does **not** throw exceptions.
- If `reservations` is empty, accessing `reservations.at(0)` is undefined behavior; callers **must** ensure at least one reservation is supplied.
- If `event` is null, the function will crash when calling methods on it; ensure the pointer is valid before invoking.
- Boarding alarm deduplication relies on matching `Duration(event->dtStart(), boardingTime)`; if multiple reservations have the same boarding offset, the alarm is only added once.

---

## Examples

### Example 1: Populating an event for a single passenger

```cpp
#include <KCalendarCore/Event>
#include "FlightReservation.h"
#include "Flight.h"
#include "fillFlightReservation.h"

// Assume createFlightReservation() returns a QVariant wrapping a FlightReservation
QList<QVariant> reservations;
reservations.append(createFlightReservation());

auto event = KCalendarCore::Event::Ptr::create();

fillFlightReservation(reservations, event);

// Now event contains:
// - Summary like "Flight AA 123 from JFK to LAX"
// - Location set to departure airport name
// - Geo coordinates filled from the departure airport
// - Start/end times from the flight segment
// - A boarding alarm (if boarding time was provided)
// - Description with boarding time, gate, and passenger-specific fields
```

### Example 2: Adding multiple passengers sharing the same flight

```cpp
QList<QVariant> reservations;
reservations.append(createFlightReservationFor("alice@example.com"));
reservations.append(createFlightReservationFor("bob@example.com"));
reservations.append(createFlightReservationFor("carol@example.com"));

auto event = KCalendarCore::Event::Ptr::create();

fillFlightReservation(reservations, event);

// The event description will now include:
// - Each passenger's name (if available)
// - Their respective boarding groups / seat numbers
// - The booking reference from each reservation
// Boarding alarm still only added once for the shared flight segment.
```

---

## Notes

- The function uses `airportDisplayCode` to format concise airport identifiers (IATA code or name) in the summary, and `fillGeoPosition` to set the departure airport’s coordinates.
- The summary follows the pattern: `Flight {airline code + number} from {departure airport} to {arrival airport}`.
- Location is set to the departure airport’s name, and the event is explicitly marked as not all-day (`setAllDay(false)`).
- Boarding alarms are created only if a valid boarding time exists and no existing alarm shares the same offset relative to the event start.
- The description is constructed as a newline-separated list that can contain boarding time, departure gate, passenger names, boarding groups, seat assignments, and booking references.
- Multiple reservations are supported, allowing the same event to document group travel while avoiding duplicate alarms and summarizing all relevant passenger details.
```

# fillTrainReservation

# `fillTrainReservation`

## Overview
Populate a `KCalendarCore::Event` with details from a `TrainReservation`. This helper translates reservation metadata—train trip info, platform assignments, coach/seat details, and booking reference—into a rich calendar event containing a summary, location, timing, and description text. The departure station’s geographic coordinates are also applied via the shared `fillGeoPosition` utility.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `reservation` | `const TrainReservation &` | A fully populated train reservation. The function expects `reservation.reservationFor()` to contain a `TrainTrip`, and `reservation.reservedTicket()` to contain a `Ticket`. |
| `event` | `const KCalendarCore::Event::Ptr &` | The event to populate. Must be a valid shared pointer. The function directly mutates this event, setting summary, location, geo position, start/end times, and description text. |

## Returns
```cpp
void
```
No return value. All updates are applied directly to the provided `event`.

## Exceptions / Errors
- The function does **not** throw exceptions.
- If `reservation.reservationFor()` or `reservation.reservedTicket()` lack the expected types, the behavior is undefined—ensure the reservation is valid before calling.
- If `event` is null, no updates occur (implicitly no-op).
- Invalid or empty fields (e.g., missing platform numbers, coach/seat labels) simply result in fewer description lines; no errors are raised.

## Examples

### Example 1: Rendering a Standard Train Reservation
```cpp
auto event = KCalendarCore::Event::Ptr::create();
TrainReservation reservation = loadReservationFromApi();

// Populate the event
fillTrainReservation(reservation, event);

// The calendar event now contains:
// - Summary: "Train 1234 from Berlin Hbf to München Hbf"
// - Location: "Berlin Hbf"
// - Geo-coordinates: derived from Berlin Hbf station data
// - Start/end times: departure/arrival times from the trip
// - Description: multi-line entry including platform, coach, seat, and booking reference
```

### Example 2: Combining with Custom Reminder Logic
```cpp
void scheduleTripReminder(const TrainReservation &reservation)
{
    auto event = KCalendarCore::Event::Ptr::create();
    fillTrainReservation(reservation, event);

    // Add a 30-minute prior reminder
    auto reminder = new KCalendarCore::Reminder;
    reminder->setType(KCalendarCore::Reminder::Popup);
    reminder->setDuration(KCalendarCore::Duration::fromSeconds(-1800));
    event->addReminder(reminder);

    calendar()->addEvent(event);
}
```

## Notes
- **Summary Construction**: `event->setSummary()` uses the train number and the departure/arrival station names to create a human-readable summary (localized via `i18n`).
- **Location & Geo**: The departure station name is stored via `event->setLocation()` while `fillGeoPosition()` writes its coordinates into the event’s geo fields.
- **Timing**: Departure and arrival times from the `TrainTrip` are used to set `DtStart` and `DtEnd`. The event is explicitly marked as not all-day.
- **Description Assembly**: Optional fields (platforms, coach, seat, booking reference) are concatenated with newline separators. Missing values are gracefully omitted.
- **Localization**: Strings are localized using `i18n`, so ensure the surrounding translation catalog includes the required entries.
- **Dependencies**: Relies on `fillGeoPosition` to translate station location data into geo-coordinates.

This helper is ideal when integrating travel reservations into calendar UIs or scheduling workflows, ensuring events carry both rich textual details and structured data (locations and times).

# fillBusReservation

## Overview

`fillBusReservation` converts a `BusReservation` instance into a fully populated `KCalendarCore::Event`. It extracts the associated `BusTrip`, determines departure/arrival stops, and fills the event with summary, location, geo‐coordinates (via `fillGeoPosition`), start/end timestamps, and a short description that may include seat and booking reference details. It’s intended for attaching travel reservations to calendar entries in a consistent, localized way.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `reservation` | `const BusReservation &` | The source reservation containing trip, ticket, and booking metadata. It must hold a `BusTrip` (accessed via `reservationFor().value<BusTrip>()`) and optionally a `Ticket` with seat and booking reference information. |
| `event` | `const KCalendarCore::Event::Ptr &` | Shared pointer to the calendar event to populate. The function updates summary, location, start/end times, description, and geo coordinates (via `fillGeoPosition`). The pointer must be valid (non-null). |

## Returns

`void` — the function does not return a value. All updates are applied directly to the provided `event` object.

## Exceptions / Errors

- No exceptions are thrown.
- If `event` is null, the function silently does nothing—callers should ensure `event` is valid.
- If `reservation` lacks the expected embedded types (`BusTrip`, `Ticket`, etc.), the behavior depends on the underlying data containers; such misuses may result in default-constructed values being used (e.g., empty strings) but no explicit errors are raised.
- Geo-position is only set when `fillGeoPosition` can interpret the departure stop’s location; otherwise the event retains any previous geo data.

## Examples

### Example 1: Basic Event Creation

```cpp
#include <KCalendarCore/Event>
#include <KCalendarCore/MemoryCalendar>

// Assume helper functions to build reservation objects exist
BusReservation reservation = buildBusReservation();
auto event = KCalendarCore::Event::Ptr::create();

fillBusReservation(reservation, event);

// The event now has a summary like "Bus 42 from Downtown to Airport",
// a location of the departure stop, start/end times matching the trip,
// and geo-coordinates derived from the departure stop.
```

### Example 2: Description Enrichment with Seat and Booking Reference

```cpp
BusReservation reservation = ...; // Contains ticket with seat number and reservation number
auto event = KCalendarCore::Event::Ptr::create();

fillBusReservation(reservation, event);

QString description = event->description();
// description might now contain:
// "Seat: 12A
// Booking reference: XZ4-19"
```

## Notes

- Summary and description strings are localized via `i18n()`, so translations will follow the current UI language.
- The function assumes the reservation’s `reservationFor()` contains a `BusTrip` and that the trip exposes departure/arrival `BusStop` objects with names and geo-coordinates.
- `fillGeoPosition` is responsible for translating the departure stop into latitude/longitude coordinates; this helper must handle the stop’s location data formats.
- The event’s `allDay` flag is explicitly set to `false` because bus trips have specific departure/arrival times.
- Description lines are joined with `\n`, so calendar clients that render multi-line descriptions will show seat and booking reference each on its own line.
- If neither seat number nor booking reference is available, the description remains empty.
- This helper is static and can be reused wherever bus reservations need to be converted into calendar entries (e.g., syncing itineraries).

# fillBoatReservation

# `fillBoatReservation`

Populate a calendar event from a `KItinerary::BoatReservation`, setting summary, location, start/end times, and a description containing booking and ticket references. Internally, it also invokes `fillGeoPosition` to assign latitude/longitude based on the departure terminal.

---

## Overview

`fillBoatReservation` transforms a fully‑populated `BoatReservation` (including its associated `BoatTrip` and `Ticket`) into a `KCalendarCore::Event`. It will:

- Extract departure/arrival terminals and times.
- Set a localized summary (e.g., “Ferry from Dover to Calais”).
- Set the event’s location and geo‑coordinates (via `fillGeoPosition`).
- Configure the event’s start/end date‑times (non‑all‑day).
- Build a description block containing booking and ticket numbers, if present.

---

## Function Signature

```cpp
static void fillBoatReservation(
    const KItinerary::BoatReservation &reservation,
    const KCalendarCore::Event::Ptr &event
);
```

---

## Parameters

| Name           | Type                                     | Description                                                                                                                                                                             |
|:---------------|:-----------------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `reservation`  | `const KItinerary::BoatReservation &`     | The source reservation object. Must contain a valid `BoatTrip` (via `reservationFor()`) and may contain a `Ticket` (via `reservedTicket()`).                                             |
| `event`        | `const KCalendarCore::Event::Ptr &`      | A pointer to the calendar event to populate. **Must** be non‑null. The function will configure summary, location, geo‑data, start/end times, all‑day flag, and description fields.     |

---

## Returns

```cpp
void
```

This function does **not** return a value. It updates the provided `event` in place.

---

## Error Handling

- No exceptions are explicitly thrown.
- **Preconditions**:
  - `event` must be a valid (non‑null) `KCalendarCore::Event` pointer.
  - `reservation.reservationFor().value<BoatTrip>()` must yield a valid `BoatTrip` object.
  - `reservation.reservedTicket().value<Ticket>()` should yield a valid `Ticket` (even if empty).
- If any of the above preconditions are violated, behavior is undefined (likely a Qt assertion or bad access). It is recommended to validate your input data before invoking this helper.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <KItinerary/BoatReservation>
#include <KItinerary/BoatTrip>
#include <KItinerary/Terminal>
#include <KItinerary/Ticket>
#include <KCalendarCore/Event>
#include "GeoLocationHelper.h"  // For fillGeoPosition
#include "BoatReservationHelper.h" // For fillBoatReservation

using namespace KItinerary;
using namespace KCalendarCore;

int main()
{
    // 1. Build a BoatTrip
    BoatTrip trip;
    Terminal depTerminal;
    depTerminal.setName(QStringLiteral("Port of Dover"));
    depTerminal.setLatitude(51.127);   // optional, for geo position
    depTerminal.setLongitude(1.313);
    trip.setDepartureBoatTerminal(depTerminal);

    Terminal arrTerminal;
    arrTerminal.setName(QStringLiteral("Port of Calais"));
    arrTerminal.setLatitude(50.951);
    arrTerminal.setLongitude(1.858);
    trip.setArrivalBoatTerminal(arrTerminal);

    trip.setDepartureTime(QDateTime(QDate(2023,6,1), QTime(9,30)));
    trip.setArrivalTime(QDateTime(QDate(2023,6,1), QTime(10,45)));

    // 2. Build a BoatReservation
    BoatReservation reservation;
    reservation.setReservationFor(trip);
    reservation.setReservationNumber(QStringLiteral("REF12345"));

    Ticket ticket;
    ticket.setTicketNumber(QStringLiteral("TCKT67890"));
    reservation.setReservedTicket(ticket);

    // 3. Create the calendar event and fill it
    auto event = Event::Ptr::create();
    fillBoatReservation(reservation, event);

    // 4. Inspect the populated event
    qDebug() << "Summary:"    << event->summary();       // “Ferry from Port of Dover to Port of Calais”
    qDebug() << "Location:"   << event->location();      // “Port of Dover”
    qDebug() << "Starts at:"  << event->dtStart().toString();
    qDebug() << "Description:\n" << event->description();

    return 0;
}
```

### Example 2: Reservation Without Booking Reference

```cpp
#include <KItinerary/BoatReservation>
#include <KItinerary/BoatTrip>
#include <KItinerary/Terminal>
#include <KItinerary/Ticket>
#include <KCalendarCore/Event>
#include "BoatReservationHelper.h"

using namespace KItinerary;
using namespace KCalendarCore;

void createEventWithoutBookingRef()
{
    // Trip setup omitted for brevity (same as Example 1)...
    BoatTrip trip = /* ... */;
    BoatReservation reservation;
    reservation.setReservationFor(trip);

    // No reservationNumber() set
    Ticket ticket;
    ticket.setTicketNumber(QStringLiteral("ONLY-TICKET-NR"));
    reservation.setReservedTicket(ticket);

    auto event = Event::Ptr::create();
    fillBoatReservation(reservation, event);

    // In this case, description only contains the ticket number
    qDebug() << event->description();  // “Ticket number: ONLY-TICKET-NR”
}
```

---

## Notes

### Timezone & All‑Day Flag
- The event’s start/end (`dtStart`/`dtEnd`) are set exactly from the `BoatTrip` values.  
- `event->setAllDay(false)` ensures a timed event.

### Localization
- Uses `i18n()` for summary and description strings. Ensure your application’s translation domain is correctly set if you require localization.

### Dependency: `fillGeoPosition`
This helper calls `fillGeoPosition(depTerminal, event)` to extract latitude/longitude from the departure terminal and assign them to the event. See [fillGeoPosition documentation](#) for supported input formats (e.g., `QVariantMap`, `QString`, custom geo types).

---

**See Also:**  
- [fillGeoPosition](#fillGeoPosition) – populate an event’s geographical coordinates.  
- `KItinerary::BoatTrip`, `KItinerary::Terminal`, `KItinerary::Ticket` classes for upstream itinerary data.  

---

*End of `fillBoatReservation` documentation.*

# fillLodgingReservation

# `fillLodgingReservation`

Populate a `KCalendarCore::Event` with lodging reservation details derived from structured reservation data.

---

## Overview

`fillLodgingReservation` translates an array of `LodgingReservation` objects (wrapped in `QVariant`) into a fully populated `KCalendarCore::Event`. The function sets up the event summary, location, geo-coordinates, date range (as an all-day event), transparency, and a multi-line description that includes check-in/out times, contact details, guest names, and booking references. It is useful when importing or synchronizing hotel reservation data into a calendar.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `reservations` | `const QList<QVariant> &` | A list of `QVariant` entries where each entry contains a `LodgingReservation`. The first reservation is used to derive the lodging business details (name, address, contact info) and the stay date range; all reservations are iterated to add guest names and booking references. The list is expected to contain at least one reservation. |
| `event` | `const KCalendarCore::Event::Ptr &` | A shared pointer to the calendar event that will be populated. Must be non-null. The function modifies the event in place. |

---

## Returns

`void`  
The function does not return a value. It directly modifies the supplied `event` object with summary, location, geo-position, timing, transparency, and description derived from the reservation data.

---

## Exceptions / Errors

- No exceptions are thrown.
- If the `reservations` list is empty, accessing `.at(0)` is undefined behavior—callers must ensure there is at least one reservation.
- If `event` is null, the function will dereference it, so the caller must ensure a valid event pointer is provided.
- The function assumes that the `LodgingReservation` and related objects can be extracted via `QVariant::value`. If conversion fails, the resulting data may be empty.
- When `fillGeoPosition` receives insufficient geodata, the event’s geo coordinates remain untouched.

---

## Examples

### Example 1: Creating an Event from a Single Reservation

```cpp
#include <KCalendarCore/Event>
#include <LodgingReservation>
#include <KItinerary/Person>
#include <QVariant>
#include <QList>

void importReservation(const QList<QVariant> &reservations)
{
    auto event = KCalendarCore::Event::Ptr::create();
    fillLodgingReservation(reservations, event);

    // event now contains a summary like "Hotel reservation: Grand Plaza",
    // an all-day range from check-in date to checkout date, geo-position, 
    // and a description with contact info and booking reference.
}
```

### Example 2: Handling Multiple Guests in a Shared Reservation

```cpp
#include <KCalendarCore/Event>
#include <LodgingReservation>
#include <QVariant>
#include <QList>

// Assume reservations contains two entries, one for each guest under the same booking
void createSharedStayEvent(const QList<QVariant> &reservations)
{
    auto event = KCalendarCore::Event::Ptr::create();
    fillLodgingReservation(reservations, event);

    // Description will include both guest names and booking references.
    qDebug() << event->description();
}
```

---

## Notes

- **Summary & Location**: The summary is localized as “Hotel reservation: {hotel name}”, and the location uses `formatAddressSingleLine` to convert the lodging business’s address into a single-line string.
  
- **Geo-coordinates**: `fillGeoPosition` is called with the lodging business to populate latitude/longitude if available.

- **Timing**: The event uses the check-in and check-out **dates** (without times) so that the stay appears as an all-day event spanning the full nights. Transparency is set to `Transparent` so the event doesn’t block time in the calendar.

- **Description Composition**:
  - Adds check-in and check-out **times** if valid.
  - Adds contact details (phone, email, website) if provided.
  - Iterates over every reservation entry to append guest names and reservation numbers, ensuring multiple travelers or consecutive reservations are captured.
  - Entries are joined with newline characters for readability.

- **Localization**: `QLocale::toString` with `ShortFormat` formats the times according to the user’s locale. The summary and description use `i18n` for translation support.

- **All-day Event**: Dates are derived from `QDateTime(reservation.checkinTime().date(), QTime())` and `QDateTime(reservation.checkoutTime().date(), QTime())`, with `setAllDay(true)` to represent the full span of the stay.

- **Data Requirements**: The function assumes that `LodgingReservation::reservationFor()` returns a valid `LodgingBusiness`. Omitting any of the expected data (e.g., telephone or email) simply results in those lines being skipped.

- **Thread Safety**: The function itself is stateless and safe to call across threads as long as each thread manages its own event instance and the reservation data is not concurrently modified.

- **Extensions**: If additional reservation metadata is required (e.g., room type or special requests), extend the description-building section to include those fields after verifying their availability in `LodgingReservation`.

---

# fillEvent

# `fillEvent`

## Overview

`fillEvent` bridges a `KItinerary::Event` (a data-rich itinerary item) and a mutable `KCalendarCore::Event` instance by copying over all relevant scheduling, location, and reminder metadata. It normalizes the event details—summary, location, geographic coordinates, start/end times, all-day detection, door-times (for entrance reminders), and textual description—so that the resulting calendar event can be displayed, stored, or synchronized consistently.

This helper is typically used when converting itinerary data (e.g., flight, concert, or meeting information parsed from iCal/JSON-LD sources) into a standard calendar format that KDE’s PIM libraries understand.

---

## Parameters

| Name     | Type                                           | Description |
|----------|------------------------------------------------|-------------|
| `ev`     | `const KItinerary::Event &`                    | Read-only source event from KItinerary. Provides raw information such as `name()`, `location()`, `startDate()`, `endDate()`, and `doorTime()`. |
| `event`  | `const KCalendarCore::Event::Ptr &`            | Shared pointer to the target calendar event that will be populated. Must point to a valid `KCalendarCore::Event`. |

---

## Returns

**Type:** `void`

This function has no return value. It mutates the provided `event` object in place, filling in summary, location, geo position, start/end times, alarms, and description.

---

## Exceptions / Errors

- No exceptions are explicitly thrown.
- If the provided `event` pointer is null or otherwise invalid, the behavior is undefined (it is assumed to be valid).
- Location data conversion relies on `JsonLd::canConvert<Place>`/`JsonLd::convert<Place>`. If conversion fails, the location name will be empty and geo information is omitted.
- `fillGeoPosition` and `formatAddress` are also silent on failure; missing fields will result in omitted geo coordinates or empty descriptions.
- Alarm creation silently skips duplicates by comparing start offsets.

---

## Examples

### Example 1: Converting an Itinerary Event into a Calendar Event

```cpp
#include <KItinerary/Event>
#include <KCalendarCore/Event>
#include "fillEvent.h" // hypothetical header

void addItineraryEventToCalendar(const KItinerary::Event &ev)
{
    auto calendarEvent = KCalendarCore::Event::Ptr::create();
    fillEvent(ev, calendarEvent);

    // Persist calendarEvent in a calendar backend...
}
```

This usage is the canonical path when importing itineraries: `fillEvent` copies the itinerary’s summary, start/end times, location/address, and door-time alarm so that the resulting calendar event behaves just like a manually created appointment.

### Example 2: Handling Events Without an End Date

```cpp
KItinerary::Event flight;
flight.setName(QStringLiteral("Morning Flight"));
flight.setStartDate(QDateTime(QDate(2024, 5, 20), QTime(9, 30), Qt::UTC));
flight.setDoorTime(QDateTime(QDate(2024, 5, 20), QTime(8, 45), Qt::UTC));

auto calendarEvent = KCalendarCore::Event::Ptr::create();
fillEvent(flight, calendarEvent);

qDebug() << "Duration (seconds):"
         << calendarEvent->dtStart().secsTo(calendarEvent->dtEnd());
```

When the itinerary lacks an `endDate`, `fillEvent` defaults to a one-hour duration (`start + 3600s`) and ensures `allDay` is disabled. The example also demonstrates how the door-time alarm gets attached automatically.

---

## Notes

- **Location Processing**  
  `fillEvent` attempts to interpret the itinerary’s `location()` as a `Place` object via `JsonLd::convert<Place>`. If the conversion succeeds, the location’s name, geo-position (`fillGeoPosition`), and formatted postal address (`formatAddress`) are propagated to the calendar event.

- **All-Day Detection**  
  If both `startDate` and `endDate` are valid, the function checks whether the event spans entire dates (i.e., the start is at the zone’s midnight and the end is at or very near that day’s end). If so, `allDay` is set to `true`, and the start/end times are adjusted to midnight on their respective dates to align with all-day semantics.

- **Fallback End Time**  
  Missing `endDate` values are handled gracefully by assuming a 1-hour duration and explicitly disabling the all-day flag.

- **Door-Time Reminder**  
  If a valid `doorTime()` is provided, `fillEvent` creates a display alarm (“Entrance for …”) scheduled relative to the event start, unless an alarm with the same offset already exists. This prevents duplicate reminders when the function is invoked multiple times on the same event instance.

- **Description Formatting**  
  The event description always includes the formatted postal address (with a trailing newline) to keep contact/location details visible within standard calendar viewers.

- **Dependencies**  
  - `fillGeoPosition`: for translating location data into latitude/longitude.  
  - `formatAddress`: for creating the human-readable address string.  
  - KDE i18n utilities (`i18n("Entrance for %1", ev.name())`) for the alarm description.

- **Thread Safety**  
  `fillEvent` manipulates only the objects passed to it. As long as callers do not share the same `KCalendarCore::Event::Ptr` between threads without proper synchronization, the function can be used concurrently.

- **Internationalization**  
  The alarm message is localized via `i18n`, ensuring translations are available in supported languages.

This helper encapsulates the full translation path from itinerary-style data to fully formed calendar events, making it ideal for importers and synchronization agents.

# fillEventReservation

# `fillEventReservation`

## Overview

`fillEventReservation` is a helper that bridges itinerary-style reservation metadata with the calendar model used by **KCalendarCore**. Given one or more `EventReservation` objects (wrapped in `QVariant`) it:

1. Extracts the referenced `KItinerary::Event` from the first reservation.
2. Delegates to `fillEvent` to populate the `KCalendarCore::Event` (summary, time, location, etc.).
3. Builds a multi-line description that starts with the event’s description and appends the names of each associated person plus their booking references.

This allows you to take richer, structured reservations (e.g., flight or hotel bookings parsed via KItinerary) and produce calendar entries that include both the itinerary details and the attendees/booking references.

---

## Function Signature

```cpp
static void fillEventReservation(const QList<QVariant> &reservations,
                                 const KCalendarCore::Event::Ptr &event);
```

---

## Parameters

| Name | Type | Description |
| :-- | :-- | :-- |
| `reservations` | `const QList<QVariant> &` | A list of `QVariant` wrappers that each contain an `EventReservation`. At least one reservation is required; the first reservation’s `reservationFor` field must hold the core `KItinerary::Event`. |
| `event` | `const KCalendarCore::Event::Ptr &` | Shared pointer to the calendar event to fill. Must point to a valid `KCalendarCore::Event` instance. |

---

## Returns

`void` – The provided `event` is modified in-place. There is no return value.

---

## Exceptions / Errors

- The function assumes `reservations` is non-empty and that each entry can be converted to `EventReservation`. Calling `reservations.at(0)` on an empty list or converting a `QVariant` of an unexpected type will trigger a runtime `Q_ASSERT` failure in debug builds or crash in release builds.
- Likewise, `event` must be non-null. If it is null, `fillEvent` (which is invoked internally) will trigger its own assertions/exception handling.
- Optional fields such as `reservationNumber()` or `underName()` may be missing. The function checks for emptiness before appending data and therefore handles their absence gracefully.

---

## Examples

### Example 1: Single Flight Reservation

```cpp
#include <KItinerary/EventReservation>
#include <KCalendarCore/Event>
#include "FillEventReservationHelper.h"

void addFlightToCalendar(const QList<QVariant> &reservations)
{
    auto calendarEvent = KCalendarCore::Event::Ptr(new KCalendarCore::Event);

    fillEventReservation(reservations, calendarEvent);

    // calendarEvent now contains the flight metadata plus a description listing
    // the passenger’s name and booking reference.
}
```

In this example, `reservations` contains a single entry parsed from JSON-LD representing a flight booked for one passenger. The calendar event is filled with the flight’s summary/times/location via `fillEvent`, and the description now lists the passenger and the booking reference.

---

### Example 2: Multiple Passengers Sharing a Reservation

```cpp
#include <KItinerary/EventReservation>
#include <KCalendarCore/Event>
#include "FillEventReservationHelper.h"

void scheduleGroupTrip(const QList<QVariant> &groupReservations)
{
    auto calendarEvent = KCalendarCore::Event::Ptr(new KCalendarCore::Event);

    fillEventReservation(groupReservations, calendarEvent);

    // The description will contain the base itinerary description,
    // followed by every passenger name and their booking reference.
}
```

Here, `groupReservations` may contain several `EventReservation` objects (e.g., one per traveler even though they point to the same `reservationFor` event). The description accumulates each passenger name and their booking reference, making it easy to distinguish who is included in a joint itinerary.

---

## Notes

- `fillEventReservation` uses the first reservation solely to access the shared `KItinerary::Event`. All reservations are iterated only to collect names and booking references.
- Names are appended only if `person.name()` is non-empty. Booking references are prefixed with the localized string `"Booking reference: %1"` to keep descriptions readable.
- Seat information is not yet added; a `TODO` comment notes that seat assignments should be appended if available in future enhancements.
- The final description is a newline-delimited string combining the original event description and any appended metadata, making it friendly for calendar viewers.
- Since `fillEvent` overrides all core event fields, the calendar event will reflect the latest data from the first reservation. If you need to preserve existing fields, clone or reset the calendar event before calling this helper.

# fillGeoPosition

# `fillGeoPosition`

## Overview
`fillGeoPosition` is a helper function that extracts geographical coordinates from a given JSON-LD `Place` object and assigns them to a `KCalendarCore::Event`. If the provided data cannot be converted to a `Place` or lacks valid geo information, the function exits early, leaving the event unmodified. This utility is useful when synchronizing or importing event data that may include structured location metadata.

## Parameters
| Name    | Type                                                | Description |
|---------|-----------------------------------------------------|-------------|
| `place` | `const QVariant &`                                  | A variant that is expected to contain JSON-LD data representing a `Place`. The function first checks if this can be safely converted. |
| `event` | `const KCalendarCore::Event::Ptr &`                 | A smart pointer to the calendar event that should receive the latitude and longitude values from the `Place`. |

## Returns
This function does not return a value (`void`). Its effect is side-effectual: setting the latitude and longitude fields on the provided event when valid geo data is available.

## Exceptions / Errors
- The function does not throw exceptions.
- No changes are made if:
  - The `QVariant` cannot be converted to a `Place`.
  - The `Place` does not contain valid geo coordinates (`geo.isValid()` returns `false`).

## Examples

### Example 1: Populating an event from JSON-LD location data
```cpp
QVariant placeData = loadJsonLdPlace(); // returns QVariant wrapping a Place
auto event = KCalendarCore::Event::Ptr::create();
fillGeoPosition(placeData, event);
// event now has geo latitude/longitude if placeData was convertible and valid
```

### Example 2: Safely handling partial location updates
```cpp
QVariant placeData = fetchLocationFromApi();
auto event = existingEvent;
fillGeoPosition(placeData, event);
// If the place data lacks geo, event is left untouched, avoiding invalid coordinates
```

## Notes
- Relies on `JsonLd::canConvert<Place>` and `JsonLd::convert<Place>` to interpret the supplied `QVariant` as a `Place`. Ensure that the JSON-LD data structure matches the expected schema.
- Uses `KCalendarCore::Event::Ptr` to guarantee that the event persists beyond the scope of the function without manual memory management.
- The function assumes that `Place::geo()` returns an object with `isValid()`, `latitude()`, and `longitude()` methods.
- Because there are no return values or error callbacks, callers should verify whether geo data was successfully populated by inspecting the event afterwards.

# fillFoodReservation

# `fillFoodReservation`

---

## Overview

`fillFoodReservation` translates a `FoodEstablishmentReservation` object into a fully populated `KCalendarCore::Event`. It sets user-facing fields such as the summary, location, description, and time range, and ensures the event’s geographic coordinates match the reserved establishment. This helper centralizes conversion logic between itinerary-style reservation data and calendar events so consumers can easily show restaurant reservations in users’ calendars.

---

## Parameters

| Name        | Type                                          | Description |
|-------------|-----------------------------------------------|-------------|
| `reservation` | `const FoodEstablishmentReservation &`     | Represents the structured reservation details, including the reserved restaurant (`reservationFor()`), start/end times, party size, booking reference, and the person under whose name the reservation was made. |
| `event`     | `const KCalendarCore::Event::Ptr &`           | A smart pointer to the calendar event that will be populated. The pointer must be valid; otherwise, the function has no effect. |

---

## Returns

- **Type:** `void`  
- **Description:** The function does not return a value. Instead, it mutates the supplied `event` instance by setting its summary, location, geo-coordinates, timestamps, and description based on the reservation details.

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- If `event` is null or invalid, the function silently does nothing.
- If the reservation lacks specific fields (e.g., no end time, booking reference, or person name), those pieces are simply omitted from the resulting event—fallbacks are used where appropriate (e.g., assuming a two-hour duration when `endTime()` is invalid).
- Any failure in downstream helpers such as `fillGeoPosition` or `formatAddressSingleLine` (e.g., missing address data) will result in those particular fields remaining unset while the rest of the event is still filled.

---

## Examples

### Example 1: Basic Restaurant Reservation

```cpp
#include <KItinerary/FoodEstablishmentReservation>
#include <KItinerary/FoodEstablishment>
#include <KItinerary/Person>
#include <KCalendarCore/Event>
#include <KItinerary/Reservation>
#include <KItinerary/VCardUtils>
#include <QDateTime>

void storeReservation()
{
    auto reservation = KItinerary::FoodEstablishmentReservation::create();
    auto establishment = KItinerary::FoodEstablishment::create();
    establishment.setName(QStringLiteral("Maison de Lumière"));
    PostalAddress address;
    address.setStreet(QStringLiteral("12 Rue des Artisans"));
    address.setLocality(QStringLiteral("Paris"));
    address.setPostalCode(QStringLiteral("75001"));
    address.setCountry(QStringLiteral("France"));
    establishment.setAddress(address);
    reservation.setReservationFor(establishment);
    reservation.setStartTime(QDateTime::fromString(QStringLiteral("2024-05-04T19:30:00"), Qt::ISODate));
    reservation.setPartySize(4);
    reservation.setReservationNumber(QStringLiteral("RES123456"));
    Person guest;
    guest.setName(QStringLiteral("Claire Dupont"));
    reservation.setUnderName(guest);

    auto event = KCalendarCore::Event::Ptr::create();
    fillFoodReservation(*reservation, event);

    // Event now has summary "Restaurant reservation: Maison de Lumière",
    // the formatted address, geo position, start/end times, and description lines.
}
```

### Example 2: Reservation Without End Time or Name

```cpp
#include <KItinerary/FoodEstablishmentReservation>
#include <KCalendarCore/Event>
#include <QDateTime>

void handleSimpleReservation()
{
    auto reservation = KItinerary::FoodEstablishmentReservation::create();
    auto establishment = KItinerary::FoodEstablishment::create();
    establishment.setName(QStringLiteral("The Harbour Grill"));
    PostalAddress address;
    address.setStreet(QStringLiteral("Pier 39"));
    address.setLocality(QStringLiteral("San Francisco"));
    address.setCountry(QStringLiteral("USA"));
    establishment.setAddress(address);
    establishment.setGeo(KItinerary::GeoCoordinates(37.808, -122.409));
    reservation.setReservationFor(establishment);
    reservation.setStartTime(QDateTime::currentDateTime());
    reservation.setPartySize(2);

    auto event = KCalendarCore::Event::Ptr::create();
    fillFoodReservation(*reservation, event);

    // Without an end time, a default two-hour duration is assumed.
    // Description includes only the party size in this case.
}
```

---

## Notes

- **Summary & Location:**  
  The summary always follows the format `Restaurant reservation: <Establishment Name>`, and the location field uses `formatAddressSingleLine` to render the `PostalAddress` as a single human-readable line.
  
- **Geographical Coordinates:**  
  `fillGeoPosition` reads latitude/longitude information from the `FoodEstablishment` (if present) and assigns it to the calendar event, which enables map previews in clients that support geo tags.

- **Event Duration:**  
  The function prefers the reservation’s explicit `endTime()`. When that time is missing or invalid, it assumes a two-hour duration (`startTime + 7200 seconds`), which aligns with typical dining durations.

- **Description Field:**  
  The description aggregates optional reservation metadata:
  - Party size (`Number of people`)
  - Booking reference (`Booking reference`)
  - Name under which the booking was made (`Under name`)  
  Each non-empty item is placed on its own line.

- **All-day Flag:**  
  The event is explicitly marked as not all-day (`setAllDay(false)`) to ensure precise time tracking.

- **Extensibility:**  
  You can enhance `FoodEstablishmentReservation` before passing it in (e.g., adding reminders or metadata), and the helper will faithfully reflect the reservation’s structure in the event.

---

# fillRentalCarReservation

# `fillRentalCarReservation`

Populate a `KCalendarCore::Event` instance with the details from a `RentalCarReservation`, translating the reservation’s pickup/drop‑off metadata into a calendar entry that includes summary, location, start/end times, transparency, and a human‑readable description.

## Overview

`fillRentalCarReservation` takes a fully populated `RentalCarReservation` object and mirrors its data into a calendar event. The function sets the event summary to the rental car’s name, attaches the pickup location (along with geo‑coordinates via `fillGeoPosition`), configures the start/end times to match the pickup/dropoff schedule, marks the event as non‑all‑day with transparent availability, and composes a multi-line description that may include pickup/dropoff addresses (formatted via `formatAddress`), the booking reference, and the person under whose name the reservation was made.

This helper is especially useful when converting itinerary data (e.g., from KItinerary or Travel APIs) into calendar events so that users can see their rental car details alongside flights, hotels, etc.

## Parameters

| Name         | Type                                                 | Description |
|--------------|------------------------------------------------------|-------------|
| `reservation`| `const RentalCarReservation &`                       | The source reservation that holds pickup/drop‑off information, the `RentalCar` model, reservation number, and the person under whose name the booking exists. |
| `event`      | `const KCalendarCore::Event::Ptr &`                  | Shared pointer to the calendar event that will be populated. Must not be null. The function mutates this event directly. |

## Returns

**Type:** `void`

The function does not return a value. All information is written directly to the provided `event`.

## Exceptions / Errors

- **No exceptions are thrown** explicitly by this function.
- If the provided `event` pointer is null or invalid, no operations are performed.
- Fields such as pickup/dropoff addresses or person names may be empty; the description is built conditionally and omits any missing details.
- If `fillGeoPosition` cannot determine valid latitude/longitude (e.g., the location lacks coordinates), the event’s existing geo position, if any, remains unchanged.

## Examples

### Example 1: Simple integration after parsing a reservation

```cpp
#include <KCalendarCore/Event>
#include "rentalcarreservation.h"
#include "rentalcar.h"
#include "helpers.h" // hypothetical header containing fillRentalCarReservation

int main()
{
    RentalCarReservation reservation = fetchRentalCarReservation(); // assume this populates the object
    auto event = KCalendarCore::Event::Ptr::create();
    fillRentalCarReservation(reservation, event);

    // The event now contains summary, location, times, and description
    calendar->addEvent(event); // add to a calendar instance
}
```

### Example 2: Annotating an event before storage

```cpp
#include <KCalendarCore/Event>
#include <KCalendarCore/MemoryCalendar>
#include "rentalcarreservation.h"

// After receiving the reservation, convert it for display
void addRentalCarToCalendar(const RentalCarReservation &reservation)
{
    auto event = KCalendarCore::Event::Ptr::create();
    fillRentalCarReservation(reservation, event);

    // Add a reminder 1 day before pickup
    event->addAlarm(KCalendarCore::Alarm::Ptr::create(KCalendarCore::Alarm::TimeOffset, QDateTime(), -QTimeZone::OffsetFromUtc(0)));
    calendar->addEvent(event);
}
```

## Notes

- The summary is localized via `i18n` and includes the rental car company/model (`rentalCar.name()`).
- Pickup location’s name becomes the event location. Geo-coordinates for the pickup site are set through `fillGeoPosition`.
- Start and end times follow `reservation.pickupTime()` and `reservation.dropoffTime()`; the event is marked as non‑all‑day and transparent so that it does not block other entries visually.
- The description concatenates:
  - Pickup location and formatted address (if available).
  - Drop-off location and formatted address (if provided).
  - Booking reference number.
  - The name under which the reservation is held.
  Each section is separated by blank lines for readability.
- `formatAddress` ensures addresses follow international formatting conventions before inclusion in the description.
- All text is localized via `i18n` to match the user’s locale (for example, static labels like “Pickup location”).
- As this function is `static`, it can be used within translation units without exposing it to external linkage; consider encapsulating it in a namespace or class if broader reuse is required.
- Always verify that the resulting `event` contains the expected details, especially if the reservation source may omit optional fields.

# fillTaxiReservation

# `fillTaxiReservation`

Populate a `KCalendarCore::Event` from a `TaxiReservation`, preserving pickup details, timing, location, and descriptive metadata suitable for calendar display.

---

## Overview

`fillTaxiReservation` translates a `TaxiReservation` data structure into a calendar event ready for display in KDE/Qt calendars (such as KCalendarCore). It extracts the pickup location, formats it for both the event’s `location` field and textual `description`, injects the pickup time, and attempts to enrich the event with geo-coordinates. Fields that are not yet implemented (dropoff time, rental car summary) are noted as `TODO`s. The event is marked as transparent (non-busy) and explicitly flagged as not being an all-day event.

---

## Function Signature

```cpp
static void fillTaxiReservation(const TaxiReservation &reservation, const KCalendarCore::Event::Ptr &event);
```

---

## Parameters

| Name         | Type                                           | Description |
|--------------|------------------------------------------------|-------------|
| `reservation` | `const TaxiReservation &`                     | The taxi reservation object that contains the pickup location, pickup time, reservation reference, passenger name, and other structured data. |
| `event`       | `const KCalendarCore::Event::Ptr &`           | Shared pointer to the calendar event to populate. The caller must supply a valid, mutable `Event` object. |

---

## Returns

**Type:** `void`  
**Description:**  
This function does not return a value. It mutates the provided `event` object directly, filling in location, timing, description, and geo-position information derived from the taxi reservation.

---

## Exceptions / Errors

- The function does **not** throw C++ exceptions itself.
- If `event` is null (or otherwise invalid), no data will be written; callers should ensure a valid `KCalendarCore::Event::Ptr` is provided.
- The underlying helper functions (`formatAddressSingleLine`, `fillGeoPosition`, `formatAddress`, etc.) are expected to gracefully handle incomplete or missing address data; in such cases, location/description may be partially empty.
- Conversion of `reservation.underName()` to `KItinerary::Person` assumes the variant holds a compatible type; if the variant is missing or invalid, the `name()` call may produce an empty string (no exception thrown unless the conversion is ill-formed).

---

## Examples

### Example 1: Standard Taxi Pickup Event

```cpp
TaxiReservation reservation = loadTaxiReservationFromJson(jsonData);
auto event = KCalendarCore::Event::Ptr::create();
fillTaxiReservation(reservation, event);

event->setSummary(i18n("Taxi pickup for %1", reservation.underName().value<KItinerary::Person>().name()));
calendar->addEvent(event);
```

This will produce an event whose `location` is the single-line string returned by `formatAddressSingleLine`, whose description contains the reservation number, passenger name, and pickup address, and whose start time equals the taxi’s pickup time.

### Example 2: Verifying Geo Position in UI

```cpp
TaxiReservation reservation = loadTaxiReservation();
auto event = KCalendarCore::Event::Ptr::create();
fillTaxiReservation(reservation, event);

if (event->hasGeo()) {
    qDebug() << "Event geo coordinates set to:"
             << event->geo().latitude()
             << event->geo().longitude();
}
```

This pattern uses the geo information injected by `fillGeoPosition`. If the taxi pickup location includes latitude/longitude data, the event can be shown on a map widget or used for proximity reminders.

---

## Notes

- **Location Formatting:**  
  - `formatAddressSingleLine` is used to populate the event’s `location`, ensuring a concise address suitable for quick scanning.  
  - `formatAddress` produces a multi-line address embedded in the event `description` so that full postal details are preserved for reference.

- **Description Content:**  
  The `description` includes:
  - Reservation reference number
  - Passenger (under-name) as derived from `reservation.underName().value<KItinerary::Person>()`
  - Formatted pickup address

- **Event Properties:**  
  - `dtStart` is set to the reservation pickup time.
  - The event is marked as non-all-day (`setAllDay(false)`) and transparent (`setTransparency(KCalendarCore::Event::Transparent)`).
  - Drop-off time and summary based on rental car data are TODOs; they currently remain unset.

- **Geo Position Handling:**  
  `fillGeoPosition` interprets the pickup location QVariant and sets latitude/longitude on the event when available. This is useful for integrating with mapping widgets or distance-based reminders.

- **Future Extensions:**  
  The TODO comments suggest possible future capabilities:
  - Retrieve the associated `RentalCar` entity from `reservation.reservationFor()` and use its name for the event summary.
  - Set `dtEnd` to the reservation’s drop-off time when available.

- **Thread Safety:**  
  Since `fillTaxiReservation` works on caller-provided data and a single `Event` instance, it is safe to use from multiple threads provided each thread works on its own `event`.

---

*End of documentation.*