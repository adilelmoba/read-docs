# toAddress

# `LocationUtil::toAddress`

Converts a `PostalAddress` instance into a `KContacts::Address` object by mapping each relevant postal field.

---

## Overview

The `toAddress` function is a simple utility that transforms an application-specific `PostalAddress` into a `KContacts::Address`. This is useful when you need to integrate or export address data into KDE’s contact-management framework (`KContacts`).

```cpp
KContacts::Address LocationUtil::toAddress(const PostalAddress &addr);
```

---

## Parameters

| Parameter | Type                        | Description                                                        |
|-----------|-----------------------------|--------------------------------------------------------------------|
| `addr`    | `const PostalAddress &`     | A reference to the source `PostalAddress` containing street, postal code, locality, region, and country fields. |

---

## Returns

**Type:** `KContacts::Address`  
**Description:**  
A new `KContacts::Address` object whose fields have been populated from the corresponding properties of the provided `PostalAddress`.

---

## Exceptions / Errors

This function does **not** throw exceptions and performs no error checking on the contents of the input. It assumes that all string getters on `PostalAddress` return valid `QString` values (empty or populated). If your application requires validation (e.g., non‑empty street or postal code), you should perform those checks prior to calling `toAddress`.

---

## Examples

### Example 1: Basic Conversion

Convert a simple `PostalAddress` into `KContacts::Address` and print its components.

```cpp
#include <KContacts/Address>
#include "PostalAddress.h"
#include "LocationUtil.h"
#include <QDebug>

int main()
{
    PostalAddress myPostal;
    myPostal.setStreetAddress("123 Main St.");
    myPostal.setPostalCode("90210");
    myPostal.setAddressLocality("Beverly Hills");
    myPostal.setAddressRegion("CA");
    myPostal.setAddressCountry("USA");

    KContacts::Address kaddr = LocationUtil::toAddress(myPostal);

    qDebug() << "Street:"     << kaddr.street();
    qDebug() << "PostalCode:" << kaddr.postalCode();
    qDebug() << "Locality:"   << kaddr.locality();
    qDebug() << "Region:"     << kaddr.region();
    qDebug() << "Country:"    << kaddr.country();

    return 0;
}
```

### Example 2: Integration in a Contact Creation Workflow

Use the converted address when building a full `KContacts::Addressee` object.

```cpp
#include <KContacts/Address>
#include <KContacts/Addressee>
#include "PostalAddress.h"
#include "LocationUtil.h"

KContacts::Addressee createContact(const QString &name, const PostalAddress &postal) {
    KContacts::Addressee contact;
    contact.setRealName(name);

    // Convert our custom PostalAddress to KContacts::Address
    KContacts::Address kaddr = LocationUtil::toAddress(postal);
    kaddr.setType(KContacts::Address::Home); // Mark it as a home address

    contact.insertAddress(kaddr);
    return contact;
}

// Usage
int main() {
    PostalAddress workAddr;
    workAddr.setStreetAddress("456 Corporate Blvd.");
    workAddr.setPostalCode("10001");
    workAddr.setAddressLocality("New York");
    workAddr.setAddressRegion("NY");
    workAddr.setAddressCountry("USA");

    KContacts::Addressee newContact = createContact("Jane Doe", workAddr);
    // Now `newContact` has a properly formatted work address.
    return 0;
}
```

---

## Notes

- **Immutability of Input**: The original `PostalAddress` argument remains unchanged; this function only reads from it.
- **No Missing-Field Handling**: If any field in `PostalAddress` is empty, the corresponding field in the returned `KContacts::Address` will also be empty.
- **Localization**: The function does not perform any locale‑specific formatting (e.g., line breaks, postal-code masks). For advanced formatting, use KDE’s address formatting utilities.
- **Thread Safety**: This function is thread-safe as long as the caller does not concurrently modify the same `PostalAddress` instance from multiple threads.
- **Dependency**: Requires linking against the `KContacts` library and including the appropriate headers (`<KContacts/Address>`).

---

*End of documentation.*

# isLocationChange

```markdown
# `LocationUtil::isLocationChange`

## Overview
Determines whether a reservation represents a change in location. The function is primarily used to figure out if the end location (drop-off) differs from the start (pickup) for rental car reservations, and to detect any travel-type reservation that inherently implies a location change (flights, trains, buses, taxis, or boats).

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `res` | `const QVariant &` | A QVariant holding a JSON-LD representation of a reservation. This can represent different reservation types (e.g., `RentalCarReservation`, `FlightReservation`, `TrainReservation`, `BusReservation`, `TaxiReservation`, `BoatReservation`). |

## Returns
| Type | Description |
|------|-------------|
| `bool` | `true` if the reservation is recognized as a travel reservation or, in the case of a rental car reservation with a valid drop-off location, if the drop-off location differs from the pickup location. Otherwise, returns `false`. |

## Exceptions / Errors
- The function does not explicitly throw exceptions. It relies on the `JsonLd::isA` helper and location helpers; any exceptions would stem from those utilities (e.g., invalid conversions or missing data) and should be handled at a higher level if needed.

## Examples

```cpp
QVariant rentalCarReservation = ...; // JSON-LD payload describing a RentalCarReservation
// Example 1: A rental car reservation with different pickup and drop-off locations
if (LocationUtil::isLocationChange(rentalCarReservation)) {
    qDebug() << "Customer is returning the rental car to a different city.";
}
```

```cpp
QVariant flightReservation = ...; // JSON-LD payload describing a FlightReservation
// Example 2: A flight reservation is always considered a location change
if (LocationUtil::isLocationChange(flightReservation)) {
    qDebug() << "This reservation involves travel between different locations.";
}
```

## Notes
- The function first checks if `res` is a `RentalCarReservation`. If so, it fetches the pickup and drop-off `Place` objects (via `departureLocation` and `arrivalLocation`) and compares their names using `isSameLocation`. A missing drop-off name (i.e., empty string) short-circuits to `false`, because a meaningful comparison cannot be made.
- For non-rental-car reservations, the function treats flights, trains, buses, taxis, and boats as inherently different start/end locations and immediately returns `true`.
- Dependence on `JsonLd::isA` means that the QVariant must be serializable to the expected reservation types; otherwise, the function may return `false` even if the payload is structurally similar.
- There is no logging or side effects; the function purely inspects the input to compute the boolean result.
```

# arrivalLocation

# `LocationUtil::arrivalLocation`

Retrieves the arrival location (e.g. airport, station, bus stop, drop‑off point, or boat terminal) from a reservation object wrapped in a `QVariant`. Supported reservation types are Flight, Train, Bus, RentalCar, and Boat. If the provided `QVariant` does not hold any of these reservation types, an empty `QVariant` is returned.

---

## Table of Contents

1. [Overview](#overview)  
2. [Signature](#signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Errors & Exceptions](#errors--exceptions)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

In many transportation‐related applications, reservations carry embedded information about pick‑up and drop‑off or departure and arrival points.  
`LocationUtil::arrivalLocation` centralizes the logic needed to extract the arrival endpoint from a variety of reservation types that follow the [schema.org](https://schema.org/) model (FlightReservation, TrainReservation, BusReservation, RentalCarReservation, BoatReservation).

---

## Signature

```cpp
#include <QVariant>

class LocationUtil {
public:
    /// Returns the arrival location from a reservation QVariant.
    static QVariant arrivalLocation(const QVariant &res);
};
```

---

## Parameters

| Name  | Type            | Description                                                                                          |
|:------|:----------------|:-----------------------------------------------------------------------------------------------------|
| `res` | `const QVariant &` | A `QVariant` wrapping one of the supported reservation types (`FlightReservation`, `TrainReservation`,<br>`BusReservation`, `RentalCarReservation`, or `BoatReservation`). |

---

## Return Value

| Type       | Description                                                                                                                 |
|:-----------|:----------------------------------------------------------------------------------------------------------------------------|
| `QVariant` | A `QVariant` containing the arrival location object:<br>– **FlightReservation** → `QPlace` (arrivalAirport)<br>– **TrainReservation** → `QPlace` (arrivalStation)<br>– **BusReservation**   → `QPlace` (arrivalBusStop)<br>– **RentalCarReservation** → `QPlace` (dropoffLocation)<br>– **BoatReservation** → `QPlace` (arrivalBoatTerminal)<br><br>Returns an **empty** `QVariant` if `res` is not one of the supported reservation types. |

---

## Errors & Exceptions

- **Type Safety**: The function uses `JsonLd::isA<T>` guards prior to casting.  
- **Invalid Input**: If `res` does not hold a recognized reservation type, **no exception** is thrown; instead, the function returns an empty `QVariant`.  
- **Null Sub‐objects**: If any intermediate pointer or value within the reservation hierarchy is invalid or null, the resulting `QVariant` will also be empty/default.

---

## Examples

### Example 1: Flight Reservation

```cpp
#include <QDebug>
#include <QVariant>
#include "LocationUtil.h"
#include "FlightReservation.h"
#include "QPlace.h"

// Assume flightResVar was constructed by JSON‑LD parsing and contains a FlightReservation
QVariant flightResVar = /* ... */;

QVariant arrivalVar = LocationUtil::arrivalLocation(flightResVar);
if (arrivalVar.canConvert<QPlace>()) {
    QPlace airport = arrivalVar.value<QPlace>();
    qDebug() << "Flight arrives at airport:" << airport.name()
             << "(" << airport.identifier() << ")";
} else {
    qWarning() << "Could not extract arrival airport.";
}
```

---

### Example 2: Rental Car Reservation

```cpp
#include <QDebug>
#include <QVariant>
#include "LocationUtil.h"
#include "RentalCarReservation.h"
#include "QPlace.h"

// rentalResVar contains a RentalCarReservation loaded via JSON‑LD
QVariant rentalResVar = /* ... */;

QVariant dropoffVar = LocationUtil::arrivalLocation(rentalResVar);
if (dropoffVar.canConvert<QPlace>()) {
    QPlace dropoffLocation = dropoffVar.value<QPlace>();
    qDebug() << "Car drop‑off location:" << dropoffLocation.address().streetAddress();
} else {
    qWarning() << "No drop‑off location found for this reservation.";
}
```

---

## Notes

- **Extensibility**: To support additional reservation types (e.g., `TaxiReservation`), add another `if (JsonLd::isA<NewType>(res))` branch following the existing pattern.
- **JSON‑LD Type Checking**: Relies on `JsonLd::isA<T>` to avoid invalid casts. Ensure your JSON‑LD parser correctly annotates the `@type` for each reservation.
- **Empty QVariant**: Callers should always check for an empty or invalid `QVariant` before using `.value<T>()` to avoid uninitialized objects.
- **Static Utility**: As a static helper, no instantiation of `LocationUtil` is required.
- **Performance**: The method performs a constant number of type checks (five). In performance‐sensitive loops, consider caching the reservation type or restructuring logic.

---

*End of documentation.*

# departureLocation

```markdown
# `departureLocation`

## Overview

The `departureLocation` function is a utility method that extracts the departure location from a variety of reservation types wrapped in a Qt `QVariant`. Internally, it inspects the JSON‑LD type of the reservation (e.g., flight, train, bus, rental car, taxi, boat) and returns the corresponding departure point (airport, station, bus stop, pickup location, or boat terminal). If the passed-in `QVariant` does not match any supported reservation type, an invalid `QVariant` is returned.

---

## Function Signature

```cpp
QVariant LocationUtil::departureLocation(const QVariant &res);
```

---

## Parameters

| Name | Type            | Description                                                                                   |
| ---- | --------------- | --------------------------------------------------------------------------------------------- |
| res  | `const QVariant&` | A JSON‑LD resource wrapped in a `QVariant`. This resource is expected to represent one of the following reservation types: <br>• `FlightReservation` <br>• `TrainReservation` <br>• `BusReservation` <br>• `RentalCarReservation` <br>• `TaxiReservation` <br>• `BoatReservation` |

---

## Returns

**Type:** `QVariant`  
**Description:**  
- If `res` is a recognized reservation type, returns a `QVariant` containing the departure location:  
  - **FlightReservation** → departure airport  
  - **TrainReservation** → departure station  
  - **BusReservation** → departure bus stop  
  - **RentalCarReservation** → pickup location  
  - **TaxiReservation** → pickup location  
  - **BoatReservation** → departure boat terminal  
- If `res` does not match any supported type or required data is missing, returns an invalid/empty `QVariant` (`QVariant{}`).

---

## Exceptions / Error Handling

This method does not throw exceptions by design. Instead, it uses type checks (`JsonLd::isA<…>`) and returns an empty `QVariant` when:

- The input is not one of the supported reservation types.
- The reservation object does not contain the expected nested properties.

Callers should always verify the returned `QVariant` (e.g., using `isValid()`) before using it.

---

## Usage Examples

### Example 1: Extracting Departure Airport from a Flight Reservation

```cpp
#include <QVariant>
#include <QDebug>

// Assume flightReservationVar is a QVariant holding a FlightReservation JSON‑LD object
QVariant flightReservationVar = /* ... */;  

QVariant departure = LocationUtil::departureLocation(flightReservationVar);
if (departure.isValid()) {
    QString airport = departure.toString();
    qDebug() << "Flight departs from airport:" << airport;
} else {
    qWarning() << "Could not determine departure airport for the given reservation.";
}
```

### Example 2: Getting Pickup Location for a Rental Car

```cpp
#include <QVariant>
#include <QDebug>

// Construct or deserialize a RentalCarReservation into a QVariant
QVariant rentalCarReservationVar = /* ... */;

QVariant pickupLoc = LocationUtil::departureLocation(rentalCarReservationVar);
if (pickupLoc.isValid()) {
    // The pickup location might be an address or geo‑coordinate object serialized as QVariant
    qDebug() << "Rental car pickup location:" << pickupLoc;
} else {
    qWarning() << "Pickup location not available or invalid reservation type.";
}
```

---

## Notes

- **Order of Checks**: The function runs through a sequence of `isA<…>` checks in a specific order. As soon as a match is found, it returns the associated departure field.
- **JSON‑LD Context**: Ensure that the incoming `QVariant` has been properly initialized with a JSON‑LD context that recognizes the schema.org types (`FlightReservation`, `TrainReservation`, etc.).
- **Type Safety**: The method leverages `QVariant::value<T>()` to extract strong‑typed reservation objects after confirming their type with `JsonLd::isA<T>()`. This prevents invalid casts.
- **Extensibility**: To support new reservation types in the future (e.g., `SpaceFlightReservation`), add an additional `if (JsonLd::isA<SpaceFlightReservation>(res))` branch mapping to the appropriate departure property.
- **Empty Return**: A returned empty `QVariant` is the safe indicator that no valid departure location could be determined. Always guard against invalid or empty return values in client code.

---

*Document generated by LocationUtil Documentation Generator.*
```

# location

```markdown
# `LocationUtil::location`

## Overview
`LocationUtil::location` is a helper function that extracts the location-related component from various reservation and visit objects wrapped inside a `QVariant`. It supports Lodging, Food Establishment, Event, Tourist Attraction, and Rental Car reservation types defined in the JSON-LD data model. The function inspects the provided variant, identifies its concrete type, and returns the corresponding `location`, `reservationFor`, or `pickupLocation` object, allowing callers to uniformly access location information regardless of the reservation category.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `res` | `const QVariant &` | The JSON-LD value potentially containing a reservation or visit object. Supported concrete types include `LodgingReservation`, `FoodEstablishmentReservation`, `TouristAttractionVisit`, `EventReservation`, and `RentalCarReservation`. |

## Returns
`QVariant` – The extracted location-related object from the reservation or visit, or an empty `QVariant` when the input is not one of the supported types.

## Exceptions/Errors
- Does not throw exceptions. Unrecognized input simply results in an empty `QVariant` return value.
- Relies on `JsonLd::isA<T>` and `res.value<T>()`; invalid casts are avoided by type checks, so no runtime errors occur if the variant is not the expected type.

## Examples

### Example 1: Retrieving a lodging reservation location
```cpp
QVariant reservation = ...; // contains a LodgingReservation
QVariant location = LocationUtil::location(reservation);
if (!location.isNull()) {
    auto lodging = location.value<Lodging>();
    // Use lodging address, name, etc.
}
```

### Example 2: Handling an event reservation
```cpp
QVariant eventReservation = ...; // contains an EventReservation
QVariant eventLocation = LocationUtil::location(eventReservation);
if (eventLocation.canConvert<Event>()) {
    Event event = eventLocation.value<Event>();
    auto venue = event.location();
    // Process venue information
}
```

### Example 3: Graceful fallback for an unsupported type
```cpp
QVariant unknown = ...; // some other JSON-LD type
QVariant location = LocationUtil::location(unknown); // returns empty QVariant
if (location.isNull()) {
    qDebug() << "No supported location information available.";
}
```

## Notes
- The function depends on the JSON-LD type checking utilities (`JsonLd::isA<T>`) to safely determine the actual object stored inside the `QVariant`.
- For `EventReservation`, it drills down through `reservationFor()` to the nested `Event` object before returning its `location`.
- The order of supported types matters; more specific reservation types are checked sequentially.
- Because it returns a `QVariant`, callers must perform the appropriate `value<T>()` conversion for the expected location type (e.g., `Lodging`, `FoodEstablishment`, `Place`, etc.).
- If additional reservation types are added in the future, corresponding `if` branches should be added to provide their location semantics.
```

# geo

```markdown
# `LocationUtil::geo`

## Overview
`LocationUtil::geo` is a helper function that extracts geographic coordinates from a `QVariant` that represents either a `Place` or an `Organization`. It leverages JSON-LD conversion utilities to detect the actual semantic type stored in the variant and then delegates to the respective `geo()` accessor. If the input cannot be converted to either supported type, the function yields an empty `GeoCoordinates` instance.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `location` | `const QVariant &` | A variant that is expected to contain a JSON-LD serializable `Place` or `Organization`. The function inspects the content by attempting conversions via `JsonLd::canConvert<T>`.

## Returns
| Type | Description |
| --- | --- |
| `GeoCoordinates` | Geographic coordinates extracted from the provided `location` if it represents a `Place` or `Organization`. Returns a default-constructed (empty) `GeoCoordinates` object when no supported type can be derived from the input.

## Exceptions / Errors
- This function does not throw explicitly. However, it relies on `JsonLd::convert<T>`, which may throw if the conversion fails despite the preceding `canConvert` check. Consumers should ensure that the input variant is well-formed or handle any exceptions propagated by the JSON-LD utilities.
- When the input does not correspond to either `Place` or `Organization`, the function safely returns an empty `GeoCoordinates` instance rather than signaling an error.

## Examples
### Example 1: Extracting coordinates from a `Place`
```cpp
QVariant location = ...; // QVariant wrapping a JsonLd::Place instance
GeoCoordinates coords = LocationUtil::geo(location);

if (!coords.isEmpty()) {
    qDebug() << "Latitude:" << coords.latitude() << "Longitude:" << coords.longitude();
} else {
    qWarning() << "No geographic data available.";
}
```

### Example 2: Using an `Organization` with geolocation
```cpp
Organization org = ...;
QVariant location = QVariant::fromValue(org);
GeoCoordinates coords = LocationUtil::geo(location);

qDebug() << "Organization located at:" << coords;
```

## Notes
- The function prioritizes recognition in the order of `Place` before `Organization`, mirroring the likelihood of hierarchical location semantics.
- `GeoCoordinates` is assumed to provide an `isEmpty()` check (or equivalent) to verify whether valid coordinates were returned.
- This function is purely read-only; it does not mutate the input variant or the underlying `Place`/`Organization`.
- Ensuring that the QVariant was originally created from a compatible JSON-LD-capable type is crucial for successful conversion.
```

# geoFromUrl

# `LocationUtil::geoFromUrl`

```cpp
GeoCoordinates LocationUtil::geoFromUrl(const QUrl &url);
```

---

## Overview

`geoFromUrl` inspects a given `QUrl`—specifically URLs pointing to Google services—and attempts to extract a latitude/longitude pair encoded either in the URL path or query string. If a valid coordinate pair is found, it returns a `GeoCoordinates` object populated with those values. Otherwise, it returns a default-constructed (i.e. “invalid”) `GeoCoordinates` instance.

---

## Parameters

| Name | Type              | Description                                                               |
|:----:|:------------------|:--------------------------------------------------------------------------|
| url  | `const QUrl &`    | The URL to parse for geographic coordinates. Must typically be a Google URL. |

---

## Returns

**Type:** `GeoCoordinates`  
**Description:**  
- On success, contains the extracted latitude and longitude as `double` values.  
- On failure (no match or non-Google host), returns a default-constructed `GeoCoordinates`, which should be treated as invalid or empty.

---

## Exceptions / Errors

- **No exceptions** are thrown under normal operation.
- In the extremely unlikely event that the hard‑coded regular expression is invalid, constructing the `QRegularExpression` could emit a `QRegularExpressionError`, but this is a compile‑time concern given the fixed pattern.
- If the URL’s host does not contain `"google"` **or** if no matching `<latitude>,<longitude>` sequence is found in the path or query, the function simply returns an empty/default `GeoCoordinates`.

---

## Examples

### Example 1: Extracting from the Path (`@lat,lon`)

```cpp
#include <QUrl>
#include "LocationUtil.h"

int main() {
    QUrl url("https://www.google.com/maps/@37.4219999,-122.0840575,17z");
    GeoCoordinates coord = LocationUtil::geoFromUrl(url);
    if (coord.isValid()) {
        qDebug() << "Latitude:" << coord.latitude
                 << "Longitude:" << coord.longitude;
    }
    // Output:
    // Latitude: 37.4219999 Longitude: -122.0840575
}
```

### Example 2: Extracting from the Query (`?ll=lat,lon`)

```cpp
#include <QUrl>
#include "LocationUtil.h"

int main() {
    QUrl url("https://www.google.co.uk/maps?ll=51.5007,-0.1246");
    GeoCoordinates coord = LocationUtil::geoFromUrl(url);
    if (coord.isValid()) {
        qDebug() << "Latitude:" << coord.latitude
                 << "Longitude:" << coord.longitude;
    }
    // Output:
    // Latitude: 51.5007 Longitude: -0.1246
}
```

### Example 3: Handling an Unsupported or Invalid URL

```cpp
#include <QUrl>
#include "LocationUtil.h"

int main() {
    // A non-Google URL or one with no coordinates
    QUrl url("https://www.example.com/home");
    GeoCoordinates coord = LocationUtil::geoFromUrl(url);
    if (!coord.isValid()) {
        qWarning() << "No valid coordinates found.";
    }
    // Output:
    // No valid coordinates found.
}
```

---

## Notes

- **Host Filtering**  
  The function only attempts extraction if `url.host()` contains `"google"`. Other map providers or generic URLs will immediately return an empty result.
- **Regular Expression**  
  ```regex
  [/=@](-?\d+\.\d+),(-?\d+\.\d+)
  ```
  - Matches a leading `/`, `=` or `@` character, followed by:
    1. A signed decimal number (latitude)  
    2. A comma  
    3. A signed decimal number (longitude)
  - Requires at least one digit before and after the decimal point (e.g. `37.0`, not `37`).
- **Search Order**  
  1. Attempts to match against `url.path()`.  
  2. If that fails, attempts to match against `url.query()`.  
- **Default Construction**  
  Returning `{}` yields `GeoCoordinates()`—make sure your code checks for validity (for example, via an `isValid()` method or by testing against sentinel values).
- **Performance Consideration**  
  Currently, the regular expression is constructed on each call. For very hot paths, consider caching the `QRegularExpression` as a `static const` member to avoid repeated compilation.
- **Extensibility**  
  - If you need to support integer-only coordinates (e.g. `@37,-122`), you’ll need to adjust the regex.
  - For non-Google map services, extend the host‑checking logic or provide additional regex patterns.

---

**See also:**  
- `QUrl`  
- `QRegularExpression`  
- `GeoCoordinates` (value type for storing latitude/longitude)  
- `QLatin1StringView` (used for efficient literal matching)

# address

```markdown
# `LocationUtil::address`

---

## Overview

`LocationUtil::address` is a helper function that extracts a `PostalAddress` from a JSON‑LD location object. The function handles two common schema.org types—**Place** and **Organization**—by attempting to convert the incoming `QVariant` payload into one of these types and returning its associated postal address. If the payload does not represent a Place or an Organization (or if conversion fails), the function returns an empty `PostalAddress`.

---

## Signature

```cpp
PostalAddress LocationUtil::address(const QVariant &location);
```

---

## Parameters

| Name      | Type           | Description                                                                                  |
|:---------:|:--------------:|:---------------------------------------------------------------------------------------------|
| `location`| `QVariant`     | A JSON‑LD node (wrapped in a `QVariant`) that is expected to represent either a **Place** or an **Organization**. This must be a valid JSON‑LD object for one of these types. |

---

## Returns

**Type:** `PostalAddress`

- On success, returns the postal address extracted from the JSON-LD `Place` or `Organization`.
- If the input cannot be converted to either type (or if no address is present), returns a default‑constructed (empty) `PostalAddress`.

---

## Exceptions / Error Handling

- **No exceptions** are thrown directly by `LocationUtil::address`.
- However, underlying calls to `JsonLd::convert<T>` **may** throw conversion-related exceptions (for example, `JsonLd::ConversionError`) if the JSON‑LD payload is malformed or missing required fields.
- In all other failure cases (non‑convertible type or missing address), the function quietly returns an empty `PostalAddress`.

---

## Usage Examples

### Example 1: Extracting an Address from a `Place`

```cpp
#include <QVariant>
#include <QDebug>
#include "LocationUtil.h"
#include "PostalAddress.h"

int main()
{
    // Suppose this QVariant holds a JSON-LD object for a schema.org Place:
    QVariant placeJson = QVariant::fromValue(QJsonDocument::fromJson(R"(
    {
      "@context": "http://schema.org",
      "@type": "Place",
      "name": "Central Park",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Central Park West",
        "addressLocality": "New York",
        "postalCode": "10024",
        "addressRegion": "NY",
        "addressCountry": "US"
      }
    }
    )").object());

    PostalAddress addr = LocationUtil::address(placeJson);
    if (!addr.isEmpty()) {
        qDebug() << "Place Address:";
        qDebug() << "  Street:"   << addr.streetAddress();
        qDebug() << "  City:"     << addr.addressLocality();
        qDebug() << "  Region:"   << addr.addressRegion();
        qDebug() << "  Postal:"   << addr.postalCode();
        qDebug() << "  Country:"  << addr.addressCountry();
    } else {
        qWarning() << "Failed to extract Place address.";
    }

    return 0;
}
```

### Example 2: Extracting an Address from an `Organization`

```cpp
#include <QVariant>
#include <QDebug>
#include "LocationUtil.h"
#include "PostalAddress.h"

int main()
{
    // Example JSON-LD for an Organization with an address block
    QVariant orgJson = QVariant::fromValue(QJsonDocument::fromJson(R"(
    {
      "@context": "http://schema.org",
      "@type": "Organization",
      "name": "Open AI Labs",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "123 Innovation Dr.",
        "addressLocality": "San Francisco",
        "addressRegion": "CA",
        "postalCode": "94105",
        "addressCountry": "US"
      }
    }
    )").object());

    PostalAddress orgAddr = LocationUtil::address(orgJson);
    if (!orgAddr.isEmpty()) {
        qDebug() << "Organization Address:";
        qDebug() << "  Street:"  << orgAddr.streetAddress();
        qDebug() << "  City:"    << orgAddr.addressLocality();
        qDebug() << "  Region:"  << orgAddr.addressRegion();
        qDebug() << "  Postal:"  << orgAddr.postalCode();
        qDebug() << "  Country:" << orgAddr.addressCountry();
    } else {
        qWarning() << "Failed to extract Organization address.";
    }

    return 0;
}
```

---

## Notes

- **Supported Types**: Currently only `schema.org/Place` and `schema.org/Organization` are recognized. Any other type (or missing type) will yield an empty address.
- **Dependency**: Relies on the `JsonLd::canConvert<T>` and `JsonLd::convert<T>` utilities to detect and transform the JSON‑LD payload.
- **Empty Address**: A “default‐constructed” `PostalAddress` is considered “empty.” Its accessor methods (`streetAddress()`, `addressLocality()`, etc.) will return empty strings.
- **Thread Safety**: The function itself is stateless. However, thread-safety depends on the underlying `JsonLd` library and `QVariant` usage.
- **Error Diagnostics**: If deeper diagnostics are needed (e.g., why conversion failed), catch exceptions from `JsonLd::convert<T>` upstream or enable logging in the JSON‑LD layer.

---

*End of documentation for `LocationUtil::address`.*
```

# name

# `LocationUtil::name`

Retrieves a human‑readable name for a given location object wrapped in a `QVariant`.  
If the location is an **Airport**, it returns the airport’s name (falling back to its IATA code when no name is set).  
If the location is a **Place** or an **Organization**, it returns the corresponding `name()` field.  
For all other types, it returns an empty `QString`.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Error Handling](#error-handling)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

The static utility function `LocationUtil::name` provides a unified way to extract a display name from various location-like entities (e.g., `Airport`, `Place`, `Organization`). Internally, it uses the JSON‑LD helper APIs (`JsonLd::isA`, `JsonLd::canConvert`, `JsonLd::convert`) to detect and convert the `QVariant` into the correct domain type.

---

## Function Signature

```cpp
QString LocationUtil::name(const QVariant &location);
```

---

## Parameters

| Name      | Type                | Description                                                                                 |
|:---------:|:-------------------:|:--------------------------------------------------------------------------------------------|
| `location`| `const QVariant &`  | A `QVariant` wrapping one of the supported location types (`Airport`, `Place`, or `Organization`). |

---

## Return Value

| Type       | Description                                                                                         |
|:----------:|:----------------------------------------------------------------------------------------------------|
| `QString`  | - If `location` is an `Airport`: returns `airport.name()`, or if that is empty, `airport.iataCode()`. <br> - If `location` is a `Place` or `Organization`: returns `.name()`. <br> - Otherwise: returns an empty `QString`. |

---

## Error Handling

- **No exceptions are thrown** by this function.  
- If `location` does not contain one of the expected types, or if JSON‑LD conversion fails, the function simply returns an empty `QString`.  
- Ensure that `Airport`, `Place`, and `Organization` are registered with Qt’s meta‑type system (e.g., via `Q_DECLARE_METATYPE` / `qRegisterMetaType`) so that `QVariant::value<...>()` and `JsonLd::convert<...>()` operate correctly.

---

## Examples

Below are two practical examples demonstrating how to use `LocationUtil::name` with different location types.

---

### Example 1: Retrieving the name of an Airport

```cpp
#include <QVariant>
#include <QString>
#include "LocationUtil.h"
#include "Airport.h"
#include "JsonLd.h"

// Somewhere in your initialization code:
qRegisterMetaType<Airport>("Airport");

Airport laxAirport;
laxAirport.setName("Los Angeles International Airport");
laxAirport.setIataCode("LAX");

// Wrap the Airport in a QVariant
QVariant variantAirport = QVariant::fromValue(laxAirport);

// Extract display name
QString displayName = LocationUtil::name(variantAirport);
// displayName == "Los Angeles International Airport"
```

If the airport’s `name()` is empty, the function falls back to `iataCode()`:

```cpp
Airport sampleAirport;
sampleAirport.setName("");
sampleAirport.setIataCode("XYZ");

QVariant var = QVariant::fromValue(sampleAirport);
QString nameOrCode = LocationUtil::name(var);
// nameOrCode == "XYZ"
```

---

### Example 2: Extracting the name of a Place or Organization

```cpp
#include <QVariant>
#include <QString>
#include "LocationUtil.h"
#include "Place.h"
#include "Organization.h"
#include "JsonLd.h"

// Register meta‑types once at startup
qRegisterMetaType<Place>("Place");
qRegisterMetaType<Organization>("Organization");

// 1) Using a Place
Place museum;
museum.setName("The Art & History Museum");
QVariant varPlace = QVariant::fromValue(museum);

QString placeName = LocationUtil::name(varPlace);
// placeName == "The Art & History Museum"

// 2) Using an Organization
Organization ngo;
ngo.setName("Save The Forests Initiative");
QVariant varOrg = QVariant::fromValue(ngo);

QString orgName = LocationUtil::name(varOrg);
// orgName == "Save The Forests Initiative"
```

---

## Notes

- **JSON‑LD Integration**  
  This implementation relies on the `JsonLd` helper methods:
  - `JsonLd::isA<T>(...)` to check if the variant is exactly type `T`.
  - `JsonLd::canConvert<T>(...)` to test if the variant can be converted to type `T`.
  - `JsonLd::convert<T>(...)` to perform the actual conversion.
  
- **Meta‑Type Registration**  
  To store custom types (`Airport`, `Place`, `Organization`) in `QVariant`, you must register them with Qt’s meta‑type system:

  ```cpp
  Q_DECLARE_METATYPE(Airport)
  Q_DECLARE_METATYPE(Place)
  Q_DECLARE_METATYPE(Organization)
  // then at runtime:
  qRegisterMetaType<Airport>("Airport");
  qRegisterMetaType<Place>("Place");
  qRegisterMetaType<Organization>("Organization");
  ```

- **Thread Safety**  
  The function itself does not modify any shared state. It is safe to call concurrently from multiple threads, provided that the `QVariant` instances and the underlying JSON‑LD context (if any) are themselves thread‑safe.

- **Fallback Behavior**  
  - **Airport**: returns `airport.name()` unless it is empty—in that case it returns `airport.iataCode()`.  
  - **Place/Organization**: always returns the `name()` field.  
  - **Unknown Type**: returns an empty string (`QString()`).

---

*Document generated for version 1.0 of `LocationUtil::name`.*

# distance

# `LocationUtil::distance`

Calculates the ground distance between two geographic points (latitude/longitude) on the Earth’s surface. This overload extracts the raw latitude and longitude values from two `GeoCoordinates` objects and delegates to the core distance calculation.

---

## Overview

The `distance(const GeoCoordinates &coord1, const GeoCoordinates &coord2)` function computes the great-circle distance between two points specified as `GeoCoordinates`. Internally, it forwards the latitude and longitude values of each coordinate pair to the lower‑level `distance(double lat1, double lon1, double lat2, double lon2)` method, which typically uses the Haversine formula (or a similar spherical-Earth approximation) to determine the separation.

---

## Function Signature

```cpp
int LocationUtil::distance(
    const GeoCoordinates &coord1,
    const GeoCoordinates &coord2
);
```

---

## Parameters

| Name    | Type                          | Description                                                      |
|:--------|:------------------------------|:-----------------------------------------------------------------|
| `coord1`| `const GeoCoordinates &`      | The first geographic point. Provides latitude() and longitude(). |
| `coord2`| `const GeoCoordinates &`      | The second geographic point. Provides latitude() and longitude().|

---

## Return Value

| Type | Description                                                                                   |
|:-----|:----------------------------------------------------------------------------------------------|
| `int`| The distance between `coord1` and `coord2`, in **meters**, rounded to the nearest integer.    |

---

## Exceptions / Error Handling

- **No exceptions thrown** by this overload itself.
- If either coordinate’s latitude or longitude values are out of their valid ranges (latitude ∉ [-90, 90], longitude ∉ [-180, 180]), the behavior is **implementation-dependent**. The underlying distance routine may:
  - Clamp or normalize angles.
  - Assert or log an error in debug builds.
  - Return an incorrect result if input is invalid.

---

## Usage Examples

### Example 1: Basic Distance Calculation

```cpp
#include "LocationUtil.h"
#include "GeoCoordinates.h"
#include <iostream>

int main() {
    GeoCoordinates tokyo(35.6895, 139.6917);   // Tokyo, Japan
    GeoCoordinates sydney(-33.8688, 151.2093); // Sydney, Australia

    int distMeters = LocationUtil::distance(tokyo, sydney);
    std::cout << "Distance Tokyo → Sydney: " 
              << distMeters / 1000.0 << " km" << std::endl;
    return 0;
}
```

**Expected output** (approximate):
```
Distance Tokyo → Sydney: 7826.3 km
```

### Example 2: Comparing Two Nearby Points

```cpp
#include "LocationUtil.h"
#include "GeoCoordinates.h"
#include <cassert>

int main() {
    GeoCoordinates pointA(40.7128, -74.0060); // New York City
    GeoCoordinates pointB(40.730610, -73.935242); // Williamsburg, Brooklyn

    int distanceMeters = LocationUtil::distance(pointA, pointB);
    // Should be on the order of a few kilometers
    assert(distanceMeters > 0 && distanceMeters < 20000);
    return 0;
}
```

---

## Notes

- **Underlying formula**: The core distance calculation typically employs the Haversine formula or a spherical law-of-cosines approach. These assume a perfect sphere (Earth radius ≈ 6,371 km), so results are approximations of “as‑the‑crow‑flies” distances.
- **Performance**: Calling this overload has minimal overhead: it simply extracts two lat/long pairs and calls the main routine. For bulk computations, consider batching or caching repeated values.
- **Integer rounding**: The result is returned as an integer (meters). If sub-meter precision is required, use or implement a version returning `double`.
- **Thread safety**: This function is stateless and thread‑safe, assuming the lower-level distance function is also thread‑safe.
- **Precision limits**: On small distances (under a few meters), floating-point rounding may introduce minor errors; best practice is to verify small-distance behavior if your application is sensitive to centimeter‑level accuracy.

---

*End of documentation.*

# distance

```markdown
# `LocationUtil::distance`

## Overview
Calculates the great-circle distance between two geographic points on Earth specified by their latitude and longitude. The function uses the haversine formula to compute the shortest path over the Earth’s surface, returning the result in meters.

## Parameters
| Name  | Type   | Description |
|-------|--------|-------------|
| `lat1` | `double` | Latitude of the first point in decimal degrees. |
| `lon1` | `double` | Longitude of the first point in decimal degrees. |
| `lat2` | `double` | Latitude of the second point in decimal degrees. |
| `lon2` | `double` | Longitude of the second point in decimal degrees. |

## Returns
- `int`: The distance between the two points in meters, rounded down to the nearest integer.

## Exceptions/Errors
- This implementation does not throw exceptions.
- Input values outside the valid latitude (`-90` to `90`) or longitude (`-180` to `180`) range may produce mathematically valid results but are not validated within the function.

## Examples

### Example 1: Distance between Paris and London
```cpp
int meters = LocationUtil::distance(48.8566, 2.3522, 51.5074, -0.1278);
// meters ≈ 343556 (distance in meters)
```

### Example 2: Distance between two nearby coordinates
```cpp
int meters = LocationUtil::distance(37.7749, -122.4194, 37.8044, -122.2711);
// meters ≈ 14112 (approximate distance between two San Francisco areas)
```

## Notes
- The function converts degrees to radians internally using a fixed conversion factor (`M_PI / 180.0`).
- Earth’s radius is hard-coded as `6,371,000` meters, which is accurate enough for most distance calculations.
- The haversine formula is stable for small distances and avoids issues with floating-point precision when points are close together.
- Result is implicitly truncated to an integer; any fractional part is discarded. If rounding is preferred, apply `std::round` or similar to the return value.
```

# stripDiacritics

```markdown
# `stripDiacritics`

## Overview
`stripDiacritics` is a helper function that normalizes a `QString` by replacing characters with their canonical decomposed base character, effectively stripping diacritical marks (accents, umlauts, etc.) when they are represented as a single composed character. It preserves all other characters unchanged, returning a version of the input string with diacritics removed wherever a canonical decomposition exists.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `s` | `const QString &` | The input string that may contain characters with diacritical marks. Each character is inspected and, if it has a canonical decomposition, replaced with the base character of that decomposition. |

## Returns
| Type | Description |
| --- | --- |
| `QString` | A new `QString` with canonical-diacritic characters replaced by their base equivalents while all other characters remain the same as in the original string. The returned string has the same length as the input string because it always appends exactly one `QChar` per input `QChar`. |

## Exceptions/Errors
- This function does not throw exceptions and has no error conditions beyond those implicitly handled by `QString` and `QChar` (e.g., internal allocation failures are handled by Qt).
- If a character does not have a canonical decomposition, it is copied unchanged.

## Examples
```cpp
#include <QString>
#include <QDebug>

int main() {
    QString accented = u"Déjà vu – voilà!";
    QString normalized = stripDiacritics(accented);
    qDebug() << normalized; // Output: "Deja vu – voila!"
}
```

```cpp
#include <QString>
#include <QDebug>

void printNormalized(const QString &input) {
    qDebug() << stripDiacritics(input);
}

int main() {
    printNormalized(u"Mañana");   // Output: "Manana"
    printNormalized(u"smörgåsbord"); // Output: "smorgasbord"
}
```

## Notes
- The function uses `QChar::decompositionTag()` to check whether a character has a canonical decomposition. Only when `decompositionTag()` equals `QChar::Canonical` does it replace the character with the first element of `QChar::decomposition()`.
- Characters that do not have a canonical decomposition are appended as-is, which means this function is safe for general Unicode strings and preserves characters such as punctuation, emoji, and combining marks in their original form if no canonical base character exists.
- Since only the first element of the decomposition is used, this approach strips diacritics but does not recompose multiple base characters (e.g., decompositions that expand into more than one `QChar` will only contribute their first `QChar` to the output) which matches the intent of removing diacritics without changing string length.
```

# advanceToNextRelevantChar

```markdown
# `advanceToNextRelevantChar`

```cpp
// Advances the iterator `it` forward, skipping over any whitespace or punctuation
// characters, up to (but not past) the `end` iterator.
static void advanceToNextRelevantChar(It &it, const It &end);
```

---

## Overview

`advanceToNextRelevantChar` is a small utility routine intended for use in text‐parsing or tokenizing contexts. It increments a given iterator until it lands on the next “relevant” character—that is, a character that is **not** classified as whitespace or punctuation. If no such character remains in the range, the iterator will equal `end` on return.

---

## Parameters

| Name   | Type        | Description                                                                                     |
|:-------|:------------|:------------------------------------------------------------------------------------------------|
| `it`   | `It &`      | **[in,out]** Reference to the current iterator. On return, `it` points to the next non-space, non-punctuation character, or `end` if none remain. Must be dereferenceable on entry. |
| `end`  | `const It&` | **[in]**    End sentinel iterator marking the end of the range. The function will not advance `it` beyond this point. |

---

## Return Value

```cpp
void
```

This function does not return a value. Instead, it modifies the input iterator `it` in place.

---

## Exceptions / Error Handling

- **Undefined Behavior**  
  - If `it == end` when the function is called, dereferencing `it` (`*it`) is invalid and results in undefined behavior.  
  - Similarly, if `it` is ever incremented to `end` during the loop, the next loop‐condition check will dereference an invalid iterator.  

**Precondition**:  
Before calling `advanceToNextRelevantChar(it, end)`, you **must** guarantee that `it` lies in the valid, dereferenceable range `[begin, end)`.

This function does **not** throw C++ exceptions.

---

## Examples

### Example 1: Skipping punctuation in a custom character wrapper

```cpp
#include <cctype>
#include <iostream>
#include <string>
#include <vector>

// A simple wrapper that provides isSpace() and isPunct().
struct CharWrapper {
    char c;
    bool isSpace() const { return std::isspace(static_cast<unsigned char>(c)); }
    bool isPunct() const { return std::ispunct(static_cast<unsigned char>(c)); }
};

int main() {
    std::string text = "  ,Hello, world!";
    std::vector<CharWrapper> data;
    data.reserve(text.size());
    for (char ch : text) data.push_back({ ch });

    auto it = data.begin();
    advanceToNextRelevantChar(it, data.end());
    // it now points to the 'H' in "Hello"
    if (it != data.end()) {
        std::cout << (*it).c << "\n";  // Output: H
    }
}
```

### Example 2: Tokenizing digits in a character stream

```cpp
#include <iostream>
#include <vector>
#include <cctype>

// Assume CharWrapper from Example 1 is in scope.
// Suppose we want to extract just the digits from a mixed buffer.

int main() {
    std::string input = " #$ 1234!!56 @78";
    std::vector<CharWrapper> buffer;
    buffer.reserve(input.size());
    for (char ch : input) buffer.push_back({ ch });

    auto it = buffer.begin();
    auto end = buffer.end();

    // Advance to first “relevant” character (skipping spaces & punctuation)
    advanceToNextRelevantChar(it, end);

    // Now collect all digits in sequence
    while (it != end && std::isdigit(static_cast<unsigned char>((*it).c))) {
        std::cout << (*it).c;
        ++it;
    }
    // Output: 1234
}
```

---

## Notes & Considerations

- **Iterator Requirements**  
  - `It` must be at least an [InputIterator](https://en.cppreference.com/w/cpp/named_req/InputIterator).
  - Its `value_type` must provide the member functions `isSpace()` and `isPunct()` returning a boolean.
- **Loop‐Condition Ordering**  
  The current implementation dereferences `it` _before_ checking `it != end`, which can invoke undefined behavior if `it == end`.  
  A safer pattern is:
  ```cpp
  while (it != end && ((*it).isSpace() || (*it).isPunct())) {
      ++it;
  }
  ```
- **Locale Sensitivity**  
  If `isSpace()`/`isPunct()` wrap the standard C functions (`std::isspace`, `std::ispunct`), their behavior may depend on the current C locale.
- **Thread Safety**  
  This function has no shared state and is thread‑safe as long as each thread uses its own iterators.

---

*Document generated on* **2023‑10‑07**
```

# compareSpaceCaseInsenstive

# `compareSpaceCaseInsenstive`

## Overview
`compareSpaceCaseInsenstive` performs a **case-insensitive, whitespace- and punctuation-agnostic comparison** between two `QString` values. It walks through both strings in lock-step, skipping any characters that are considered irrelevant (i.e., punctuation or whitespace) and comparing the remaining characters using their Unicode-aware case-folded representation. The function returns `true` only if both strings contain the same sequence of relevant characters after normalization.

This is useful in user-facing comparisons where formatting differences (extra spaces, punctuation, or case differences) should be ignored (e.g., comparing user input against a reference phrase, normalizing identifiers, etc.).

---

## Parameters

| Name  | Type                     | Description |
|:------|:------------------------|:------------|
| `lhs` | `const QString &`       | **[in]** Left-hand string operand. The iterator `lhs.begin()` must be dereferenceable when passed to `advanceToNextRelevantChar`, so an empty string will short-circuit correctly. |
| `rhs` | `const QString &`       | **[in]** Right-hand string operand. Same iterator safety considerations apply as for `lhs`. |

---

## Returns

```cpp
bool
```

Returns `true` when both strings are equivalent once whitespace and punctuation are skipped and characters are compared in a case-folded (Unicode case-insensitive) manner. Returns `false` if a mismatch occurs or if one string has remaining relevant characters when the other does not.

---

## Exceptions / Errors

- **Exceptions:** None. The function does not throw C++ exceptions.
- **Undefined Behavior:**  
  - `advanceToNextRelevantChar` assumes the iterator pointing into the `QString` is dereferenceable when invoked. Calling `compareSpaceCaseInsenstive` with iterators that are already at the end (e.g., if `lhs` or `rhs` is empty) is handled by the function, because `QString::begin()` equals `QString::end()` for empty strings and no dereference occurs before skipping. However, you must not pass iterators obtained from invalidated strings.
  - The comparison works on `QString::const_iterator`, so the input strings must remain valid for the duration of the call.

---

## Examples

### Example 1: Comparing user responses ignoring formatting

```cpp
QString expected = "Hello, World!";
QString response = "  heLLo   wORLD ";

if (compareSpaceCaseInsenstive(response, expected)) {
    qDebug() << "User response matches the expected phrase.";
} else {
    qDebug() << "User response does not match.";
}
```

This prints `User response matches the expected phrase.` because all whitespace, punctuation, and case differences are ignored.

---

### Example 2: Canonicalizing identifiers for matching

```cpp
QString identifierA = "Field-Name_01";
QString identifierB = " field name 01 ";

if (compareSpaceCaseInsenstive(identifierA, identifierB)) {
    // Treat them as the same logical identifier
    processField(identifierB);
}
```

In this scenario, identifiers that differ only by punctuation, spacing, or case are treated as equivalent, simplifying lookups in a normalization layer.

---

## Notes

- **Implementation Details:**  
  - The function uses `QString::const_iterator` for both operands and repeatedly calls `advanceToNextRelevantChar` (see dependency documentation) to skip any characters classified as whitespace or punctuation.
  - After skipping irrelevant characters, it compares the remaining characters using `QChar::toCaseFolded()` to achieve Unicode-aware, locale-independent case-insensitive comparison.
  - The loop terminates when either iterator reaches the end, and the final return value checks that *both* iterators are at their respective `end()` positions, ensuring no unmatched relevant characters remain.
- **Iterator Safety:**  
  - Ensure that neither string is destroyed or modified while comparison is ongoing, as that could invalidate the iterators used internally.
  - The helper `advanceToNextRelevantChar` must only be called when the iterator is dereferenceable. The function’s current usage satisfies this because `QString::begin()` is only dereferenced after confirming it does not equal `end()`.
- **Use Cases:** This function is ideal for comparing user input against stored phrases, deduplicating text-based identifiers, and other scenarios where punctuation, spacing, and case differences should not affect equality.
- **Thread Safety:** There is no shared state; the function is thread-safe as long as the `QString` instances remain valid for the duration of the call.

---

# startsWithSpaceCaseInsenstive

# `startsWithSpaceCaseInsenstive`

```cpp
static bool startsWithSpaceCaseInsenstive(QStringView string,
                                          QStringView prefix);
```

---

## Overview

Performs a **case‑insensitive** prefix check between two `QStringView`s while **ignoring** all **whitespace** and **punctuation** characters in both the haystack (`string`) and the needle (`prefix`). Internally, it uses `advanceToNextRelevantChar()` to skip over any whitespace/punctuation, and compares each character with `QChar::toCaseFolded()` for proper Unicode case folding.

---

## Parameters

| Name      | Type           | Description                                                                                                        |
|:----------|:---------------|:-------------------------------------------------------------------------------------------------------------------|
| `string`  | `QStringView`  | The full text in which to look for the prefix. Leading (and intermediate) whitespace or punctuation will be skipped. |
| `prefix`  | `QStringView`  | The candidate prefix to match against `string`. Whitespace and punctuation in `prefix` are also skipped.            |

---

## Returns

`bool`  
- **`true`** if, after skipping any whitespace/punctuation, every character of `prefix` matches the corresponding character of `string` (case‑insensitively).  
- **`false`** otherwise.

---

## Exceptions / Error Handling

- **No C++ exceptions** are thrown.
- **Undefined Behavior**  
  - Inherited from the helper routine `advanceToNextRelevantChar()`. That function requires that its iterator argument be dereferenceable on entry (i.e. not already `end`).  
  - If either `QStringView` is empty (so that `.begin() == .end()`), or if an iterator reaches `.end()` and is still dereferenced, the behavior is undefined.  
  - **Precondition**: Both `string` and `prefix` must contain at least one character (or you must guard against emptiness before calling).

---

## Examples

### Example 1: Simple successful match

```cpp
#include <QStringView>
#include <cassert>

int main() {
    QStringView text   = "  [Hello-World] Example";
    QStringView prefix = "hello world";

    // Skips leading "[", whitespace, and "-" in both strings,
    // then compares "HelloWorld" vs. "helloworld" → match.
    bool ok = startsWithSpaceCaseInsenstive(text, prefix);
    assert(ok == true);
}
```

### Example 2: Prefix mismatch

```cpp
#include <QStringView>
#include <iostream>

int main() {
    QStringView versionString = "Version: 2.0.1";
    QStringView wantPrefix    = "version 2.0.2";

    // The final '1' vs. '2' does not match, so returns false.
    bool match = startsWithSpaceCaseInsenstive(versionString, wantPrefix);
    std::cout << std::boolalpha << match << "\n";  // Output: false
}
```

### Example 3: Real‐world keyword detection

```cpp
#include <QStringView>
#include <QVector>
#include <QChar>
#include <iostream>

// Assume advanceToNextRelevantChar(...) is already in scope.

bool startsWithSpaceCaseInsenstive(QStringView string, QStringView prefix);

int main() {
    // Construct a buffer that contains noise characters around "DoReMi"
    QVector<QChar> buffer = { '!', '@', '#', 'D', 'o', '-', 'R', 'e', 'M', 'i', ' ', ' ' };
    QStringView input(buffer.data(), buffer.size());
    QStringView keyword = "doremi";

    if (startsWithSpaceCaseInsenstive(input, keyword)) {
        std::cout << "Keyword detected!\n";
    }
}
```

---

## Notes & Considerations

- **Dependency**  
  - Relies on `advanceToNextRelevantChar(It &it, const It &end)` to skip over whitespace and punctuation. See its documentation for iterator‐validity preconditions.
- **Unicode Case Folding**  
  - Uses `QChar::toCaseFolded()` for robust, locale‑independent, Unicode‑aware comparisons.
- **Performance**  
  - Linear time (O(N)) in the combined lengths of `string` and `prefix`.
- **Iterator Safety**  
  - The current implementation may dereference an iterator before explicitly checking against `.end()`. This can lead to undefined behavior if either input is empty or if all characters are skipped.  
  - A safer pattern would be:
    ```cpp
    while (pit != prefixEnd && sit != stringEnd) {
        // skip & compare…
    }
    ```
- **Empty‐Prefix Semantics**  
  - If you intend for an empty `prefix` to always succeed, add at the top of the function:
    ```cpp
    if (prefix.isEmpty()) {
        return true;
    }
    ```
- **Thread Safety**  
  - Stateless and safe for concurrent use on distinct data.

---

*Document generated on 2023‑10‑07*

# hasCommonPrefix

```markdown
# `hasCommonPrefix`

```cpp
static bool hasCommonPrefix(QStringView lhs, QStringView rhs)
```

## Overview

`hasCommonPrefix` determines whether two strings share a case‑insensitive prefix that is either:

1. **Delimited by a non‑letter separator** (for example: `.`, `-`, `_`, space, digit, etc.),  
2. **Or one string is a strict prefix of the other** (case‑insensitive).

This is especially useful in scenarios such as grouping related identifiers in a UI or performing fuzzy matching on path‑like or tokenized names.

---

## Parameters

| Name  | Type          | Description                                                                                   |
|:-----:|:-------------:|:----------------------------------------------------------------------------------------------|
| lhs   | `QStringView` | The first input string (view) to compare.                                                     |
| rhs   | `QStringView` | The second input string (view) to compare.                                                    |

---

## Returns

**Type:** `bool`

**Description:**  
- Returns `true` if **either**:
  - The two strings share a common prefix and the first point of divergence follows a non‑letter character in **both** strings.
  - **One** string is a (case‑insensitive) prefix of the **other** (i.e., `lhs` starts with `rhs` or `rhs` starts with `lhs`).
- Returns `false` otherwise.

---

## Exceptions / Errors

This function does **not** throw any exceptions. It uses only Qt value‑type operations (`QStringView::size()`, `QStringView::startsWith()`, `QChar` classification), all of which are noexcept for valid `QStringView` inputs.

---

## Examples

### Example 1: Separator‑delimited common prefix

```cpp
#include <QtCore/QStringView>
#include <QtCore/QDebug>

// Two strings share "shared." as a prefix. The period is a non-letter separator.
bool ok1 = hasCommonPrefix("shared.paint", "shared.window");
qDebug() << ok1; // true
```

### Example 2: One string is a prefix of the other

```cpp
#include <QtCore/QStringView>
#include <QtCore/QDebug>

// "user" is a strict prefix of "Username" (case-insensitive).
bool ok2 = hasCommonPrefix("user", "Username");
qDebug() << ok2; // true
```

### Example 3: Common letters only, no separator → false

```cpp
#include <QtCore/QStringView>
#include <QtCore/QDebug>

// The strings share "KTnD" as letters only, 
// but no non-letter separates the prefix before divergence.
bool ok3 = hasCommonPrefix("KTnDoc", "KTnDev");
qDebug() << ok3; // false
```

---

## Notes

- **Case‑insensitive matching:**  
  Characters are compared using `QChar::toCaseFolded()`, making this routine safe for Unicode and locale‑independent folding.
  
- **Separator detection:**  
  A “separator” is detected when a non‑letter character appears in **either** string at a matching position. Internally, `!QChar::isLetter()` flags this condition.
  
- **Fallback prefix check:**  
  If one string is shorter than (or equal in length to) the other and all compared characters match so far, the function will return `true` if either string starts with the other, ignoring case.
  
- **Time complexity:**  
  O(N) where N = `min(lhs.size(), rhs.size())`, plus the cost of one or two `QStringView::startsWith()` calls.

- **Edge cases:**  
  - Two empty strings ⇒ returns `true`.  
  - One empty and one non-empty ⇒ returns `true` (empty string is a prefix of any string).  
  - Identical strings ⇒ returns `true`.
```


# isStrictLongPrefix

# `isStrictLongPrefix`

```cpp
[[nodiscard]] static bool isStrictLongPrefix(QStringView lhs, QStringView rhs);
```

---

## Overview

`isStrictLongPrefix` determines whether one string is a **strict “long” prefix** of the other under the following rules:

1. **Both** `lhs` and `rhs` must be at least 17 characters long (the maximum field length in RCT2).
2. It performs a **case‑insensitive** prefix comparison that **ignores whitespace and punctuation** (via `startsWithSpaceCaseInsenstive`).
3. It requires that the prefix match be **strict**, i.e. the longer string must have an additional **letter** immediately following the matched prefix.

In other words, one string must start with the other (ignoring case, spaces, and punctuation) **and** be strictly longer by at least one letter.

---

## Parameters

| Name  | Type          | Description                                                                                                   |
|:------|:--------------|:--------------------------------------------------------------------------------------------------------------|
| `lhs` | `QStringView` | The first string to compare. Must be at least 17 characters long.                                              |
| `rhs` | `QStringView` | The second string to compare. Must be at least 17 characters long.                                             |

---

## Return Value

`bool`

- **`true`** if **either**  
  1. `lhs` starts with `rhs` (ignoring whitespace/punctuation and case), **and** the character in `lhs` immediately after the prefix is a letter;  
  **or**  
  2. `rhs` starts with `lhs` (same ignoring rules), **and** the character in `rhs` immediately after the prefix is a letter.  
- **`false`** otherwise (including any case where either string is shorter than 17 characters).

---

## Exceptions / Error Handling

- **No C++ exceptions** are thrown.
- Relies on `QStringView::at()` to access the character immediately after the matched prefix.  
  - Because of the initial length check (`.size() < 17`), out‑of‑range access is prevented for strings shorter than 17.
- **Undefined Behavior**  
  - If either `lhs` or `rhs` is shorter than the expected prefix length (17), the function returns `false` and does **not** invoke `at()` beyond bounds.  
  - There is no other undefined behavior in the current implementation.

---

## Examples

### Example 1: `lhs` is a strict long prefix of `rhs`

```cpp
#include <QStringView>
#include <cassert>

// Prototype from documentation
[[nodiscard]] static bool isStrictLongPrefix(QStringView lhs,
                                             QStringView rhs);

int main() {
    QStringView fullName  = "  [Mars Alpha] Expedition 001";
    QStringView shortName = "mars alpha expedition";
    
    // 'fullName' (ignoring punctuation/spaces and case) starts with
    // 'shortName', and the next character in 'fullName' is '0' (not a letter),
    // so this yields false.
    bool ok1 = isStrictLongPrefix(fullName, shortName);
    assert(ok1 == false);

    // Adjust so that an extra letter follows the prefix
    QStringView fullName2 = "  [Mars Alpha] Expedition A01";
    bool ok2 = isStrictLongPrefix(fullName2, shortName);
    // Now the character after the matched prefix is 'A' (a letter), so true.
    assert(ok2 == true);

    return 0;
}
```

### Example 2: `rhs` is a strict long prefix of `lhs`

```cpp
#include <QStringView>
#include <iostream>

int main() {
    QStringView keyA = "Operation-Zephyr-One";
    QStringView keyB = "operation zephyr";

    // 'keyB' (ignoring punctuation/space and case) is a prefix of 'keyA',
    // and the next character in 'keyA' is '-', which is not a letter.
    std::cout << std::boolalpha
              << isStrictLongPrefix(keyA, keyB)  // prints: false
              << "\n";

    // Make sure the next char is a letter
    QStringView keyC = "Operation-ZephyrX-One";
    std::cout << std::boolalpha
              << isStrictLongPrefix(keyC, keyB)  // prints: true
              << "\n";
    return 0;
}
```

---

## Notes & Considerations

### Dependency: `startsWithSpaceCaseInsenstive`

This function relies on `startsWithSpaceCaseInsenstive(QStringView, QStringView)` to perform a **Unicode‑aware, case‑folded** prefix check **while skipping** all whitespace and punctuation in both the “haystack” and the “needle.” For full details, see the **startsWithSpaceCaseInsenstive** documentation.

### Rationale for the 17‑Character Check

In RCT2 (RollerCoaster Tycoon 2), certain name fields are limited to 17 characters. This function enforces that both inputs meet that minimum length before attempting a strict prefix match.

### Performance

- Time complexity is **O(N+M)** where N = `lhs.size()`, M = `rhs.size()`, due to the linear scan of each string.

### Thread Safety

- **Stateless** and safe for concurrent calls on distinct `QStringView` data.

### `[[nodiscard]]`

- The `[[nodiscard]]` attribute helps prevent accidental ignoring of the boolean result, which is important for correctly handling strict-prefix logic.

---

*Document generated on 2023‑10‑07*

# isPrefixWithIgnoredSuffix

# `isPrefixWithIgnoredSuffix`

```cpp
[[nodiscard]] static bool isPrefixWithIgnoredSuffix(QStringView lhs,
                                                    QStringView rhs);
```

---

## Overview

`isPrefixWithIgnoredSuffix` determines whether **one** of two strings is a prefix of the other—**ignoring case, whitespace, and punctuation**—and, after that match, whether the **remainder** (suffix) of the longer string matches one of a set of **known ignorable suffixes** (e.g. “plugin”, “beta”, “rc”).  

- If the strings are exactly the same length, it immediately returns `false` (caller is expected to handle full‐string equality separately).  
- Otherwise it ensures the shorter string is treated as the “prefix” candidate and the longer as the “full” string.  
- It uses the helper `startsWithSpaceCaseInsenstive()` to compare the prefix while skipping any whitespace/punctuation and folding Unicode case.  
- Finally, it trims the leftover characters on the longer string and checks them (case‑insensitively) against a `suffix_table` of ignorable suffixes.

---

## Parameters

| Name  | Type          | Description                                                                                   |
|:------|:--------------|:----------------------------------------------------------------------------------------------|
| `lhs` | `QStringView` | First string to compare. May be the shorter (“prefix”) or the longer (“full”) string.        |
| `rhs` | `QStringView` | Second string to compare. May be the shorter (“prefix”) or the longer (“full”) string.       |

---

## Returns

`bool`

- **`true`** if **one** of the two inputs, when stripped of case/whitespace/punctuation, is a prefix of the other, **and** the trailing characters of the longer string (after a `.trimmed()`) exactly match one of the entries in the `suffix_table` (case‑insensitive).  
- **`false`** otherwise, including when:
  - Both strings have equal length.
  - The prefix comparison fails.
  - The remainder (suffix) is not in the ignore‑list.

---

## Exceptions / Error Handling

- **No C++ exceptions** are thrown.
- **Undefined Behavior** may occur if either `lhs` or `rhs` is empty, because `startsWithSpaceCaseInsenstive()` assumes non‐empty inputs (its iterators must be dereferenceable).  
- Caller should guard against empty `QStringView`s if empty‑string semantics are required.

---

## Examples

Below examples assume a `suffix_table` defined somewhere in the translation unit, e.g.:

```cpp
struct SuffixEntry { const char* suffix; };
static constexpr SuffixEntry suffix_table[] = {
    { "api" },
    { "plugin" },
    { "alpha" },
    { "beta" },
    { "rc" }
};
```

### Example 1: Ignoring a “plugin” suffix

```cpp
#include <QStringView>
#include <cassert>

int main() {
    QStringView candidateFull = "  My-Widget Plugin  ";
    QStringView candidatePref = "mywidget";

    // After ignoring punctuation, whitespace, and case:
    //   "mywidget" == "mywidget"
    // The leftover suffix of candidateFull is "Plugin" → matches suffix_table.
    bool ok = isPrefixWithIgnoredSuffix(candidatePref, candidateFull);
    assert(ok == true);
}
```

### Example 2: Rejecting a non‑ignored suffix

```cpp
#include <QStringView>
#include <iostream>

int main() {
    QStringView s1 = "FooBarPro";
    QStringView s2 = "foobar";

    // “Pro” is NOT in suffix_table → should return false.
    bool match = isPrefixWithIgnoredSuffix(s2, s1);
    std::cout << std::boolalpha << match << "\n";  // Output: false
}
```

### Example 3: Swapped arguments (order‑agnostic)

```cpp
#include <QStringView>
#include <cassert>

int main() {
    QStringView a = "ExampleRC";
    QStringView b = " example ";

    // Even though 'a' is longer, the function will swap internally.
    // After trimming, the suffix "RC" is in the ignore-list → returns true.
    assert(isPrefixWithIgnoredSuffix(a, b) == true);
}
```

---

## Notes & Considerations

- **Dependency**  
  Relies on `startsWithSpaceCaseInsenstive(QStringView, QStringView)` for the prefix check. That helper skips whitespace/punctuation and does Unicode‐aware, case‑folded comparisons.
- **Symmetry & Recursion**  
  If `lhs.size() > rhs.size()`, the function recursively calls itself with swapped arguments, ensuring the shorter string is always treated as the “prefix.”
- **Performance**  
  Runs in linear time **O(N)** in the combined lengths of the inputs.
- **Empty‑string Precondition**  
  If you want to allow empty prefixes (always succeed) or empty full strings, guard externally, for example:
  ```cpp
  if (lhs.isEmpty() || rhs.isEmpty()) {
      // define your own semantics…
  }
  ```
- **No Full‑Match**  
  Equality of the two strings (same size, same characters) is NOT considered a successful “prefix with ignored suffix” match; the function returns `false` in that scenario.

---

## See Also

- **`startsWithSpaceCaseInsenstive(QStringView, QStringView)`** – helper for case‑insensitive, whitespace/punctuation‑agnostic prefix checking.  
- **`suffix_table`** – the list of known suffixes that this function will ignore.

# isSameLocationName

# `isSameLocationName`

```cpp
static bool isSameLocationName(const QString &lhs,
                               const QString &rhs,
                               LocationUtil::Accuracy accuracy);
```

---

## Overview

`isSameLocationName` determines whether two location names (e.g., park names, station names, city names) should be considered the same by applying a series of increasingly relaxed comparison strategies.  This routine goes beyond a simple string equality check—it strips diacritics, transliterates Unicode characters, ignores punctuation/whitespace, handles field‑length overflows common in legacy systems (e.g., RCT2 name truncation), and, at a lower *accuracy* level, even matches on common prefixes.

In summary, the function returns `true` if **any** of the following hold:

1. **Exact match** (case‑insensitive).
2. **Normalized match** after stripping diacritics and/or transliterating to ASCII, ignoring spaces and punctuation.
3. **Strict long‑prefix overflow** or **ignored suffix** match (e.g., legacy field overflow or “plugin”/“beta” suffixes).
4. (When `accuracy == LocationUtil::CityLevel`) **Common prefix** match that is either delimited by a non‑letter or a strict prefix.

If none of these strategies succeed, it returns `false`.

---

## Parameters

| Name       | Type                              | Description                                                                                                                                          |
|:-----------|:----------------------------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `lhs`      | `const QString &`                 | The first location name to compare.                                                                                                                  |
| `rhs`      | `const QString &`                 | The second location name to compare.                                                                                                                 |
| `accuracy` | `LocationUtil::Accuracy`          | Comparison granularity. When set to `LocationUtil::CityLevel`, an extra “common‐prefix” test is performed after all other checks.                    |

---

## Return Value

**Type:** `bool`

- **`true`** if the two input strings are deemed equivalent under **any** of the comparison strategies described above.
- **`false`** otherwise, including the case where either string is empty.

---

## Exceptions / Error Handling

- **No C++ exceptions** are thrown.
- If `lhs` or `rhs` is empty, the function immediately returns `false`.
- All helper routines (`stripDiacritics`, `StringUtil::transliterate`, `compareSpaceCaseInsenstive`, `isStrictLongPrefix`, `isPrefixWithIgnoredSuffix`, `hasCommonPrefix`) handle their own internal bounds checking and do not throw.

---

## Examples

### Example 1: Simple diacritic‑ and punctuation‑insensitive match

```cpp
#include <QString>
#include <QDebug>

// Assume LocationUtil::CityLevel exists as part of your enum.
bool match = isSameLocationName(u"São Paulo–Centro", 
                                u"Sao Paulo Centro", 
                                LocationUtil::RegionLevel);
qDebug() << match; // prints: true
```

**Explanation:**  
- `stripDiacritics("São Paulo–Centro")` → `"Sao Paulo–Centro"`  
- `StringUtil::transliterate(...)` turns the en‑dash into a hyphen or space as needed  
- `compareSpaceCaseInsenstive` ignores punctuation/whitespace and case → match.

---

### Example 2: Legacy field‑overflow (“strict long prefix”) match

```cpp
#include <QString>
#include <QDebug>

// A 17‑char RCT2 field “overflows” into a longer stored name.
QString shortName = "Adventure Island Park";
QString longName  = "Adventure Island ParkX";

// RegionLevel: strict long prefix rule applied.
bool regionMatch = isSameLocationName(longName, shortName, 
                                     LocationUtil::RegionLevel);
qDebug() << regionMatch; // prints: true

// CityLevel: still true, since it found a long‑prefix match before the prefix test.
bool cityMatch = isSameLocationName(longName, shortName, 
                                   LocationUtil::CityLevel);
qDebug() << cityMatch;  // prints: true
```

---

### Example 3: Common‑prefix match at CityLevel

```cpp
#include <QString>
#include <QDebug>();

QString a = "Newtown_North";
QString b = "newtown-south";

// At RegionLevel, these differ → false.
bool regionOk = isSameLocationName(a, b, LocationUtil::RegionLevel);
qDebug() << regionOk; // prints: false

// At CityLevel, a common prefix “newtown_” (delimited by underscore) ⇒ true.
bool cityOk = isSameLocationName(a, b, LocationUtil::CityLevel);
qDebug() << cityOk;   // prints: true
```

---

## Notes & Considerations

### Comparison Steps

1. **Empty‑string guard**  
   Returns `false` if either input is empty.

2. **Exact equality**  
   `lhs.compare(rhs, Qt::CaseInsensitive) == 0`

3. **Unicode normalization & transliteration**  
   ```cpp
   auto lhsNorm = stripDiacritics(lhs);
   auto rhsNorm = stripDiacritics(rhs);
   auto lhsTrans = StringUtil::transliterate(lhs);
   auto rhsTrans = StringUtil::transliterate(rhs);

   // compare all four combinations, ignoring spaces/punctuation and case
   compareSpaceCaseInsenstive(lhsNorm,     rhsNorm)     ||
   compareSpaceCaseInsenstive(lhsNorm,     rhsTrans)   ||
   compareSpaceCaseInsenstive(lhsTrans,    rhsNorm)    ||
   compareSpaceCaseInsenstive(lhsTrans,    rhsTrans)
   ```

4. **Legacy overflow / ignored‑suffix checks**  
   - `isStrictLongPrefix(lhs, rhs)`  
   - `isPrefixWithIgnoredSuffix(lhs, rhs)`

5. **City‑level common prefix** (only if `accuracy == LocationUtil::CityLevel`)  
   - `hasCommonPrefix(lhsNorm,  rhsNorm)`  
   - `hasCommonPrefix(lhsTrans, rhsTrans)`

### Dependency Summary

| Helper                            | Purpose                                                                                       |
|:----------------------------------|:----------------------------------------------------------------------------------------------|
| `stripDiacritics(QString)`        | Removes diacritical marks (accents, umlauts) by canonical Unicode decomposition.              |
| `StringUtil::transliterate(QString)` | Converts non‑ASCII characters to approximate ASCII equivalents (e.g., Cyrillic → Latin).   |
| `compareSpaceCaseInsenstive`      | Case‑folded, whitespace/punctuation‑agnostic character sequence comparison.                  |
| `isStrictLongPrefix`              | Detects strict prefix match for ≥17‑char fields, requiring an extra letter beyond the prefix. |
| `isPrefixWithIgnoredSuffix`       | Matches when the longer string ends in a known “ignorable” suffix (e.g. “beta”, “plugin”).   |
| `hasCommonPrefix`                 | Checks for a case‑insensitive common prefix delimited by a non‑letter or strict prefix.      |

---

## See Also

- [stripDiacritics](#stripdiacritics)  
- [StringUtil::transliterate](#)  
- [compareSpaceCaseInsenstive](#comparespacecaseinsenstive)  
- [isStrictLongPrefix](#isstrictlongprefix)  
- [isPrefixWithIgnoredSuffix](#isprefixwithignoredsuffix)  
- [hasCommonPrefix](#hascommonprefix)  

---

*Document generated on 2023‑10‑07*

# isSameLocation

# `LocationUtil::isSameLocation`

Determines whether two JSON‑LD location objects represent the same (or sufficiently close) place, based on geographic coordinates, postal address, or name comparison. The comparison behavior is governed by an accuracy level (`Exact`, `WalkingDistance`, or `CityLevel`), allowing you to tune the strictness from meter‑scale equality up to city‑wide equivalence.

---

## Signature

```cpp
bool LocationUtil::isSameLocation(
    const QVariant &lhs,
    const QVariant &rhs,
    LocationUtil::Accuracy accuracy
);
```

---

## Overview

`isSameLocation` attempts to decide if two `QVariant` instances—each expected to wrap a JSON‑LD **Place** or **Organization**—refer to the same physical location. It performs the following steps:

1. **Geographic check** (if both have valid `geo()` data):  
   - **Exact**: within 100 m  
   - **WalkingDistance**: within 1 000 m (or 2 000 m if either is an airport)  
   - **CityLevel**:  
     - Immediately **false** if ≥ 50 000 m apart  
     - Immediately **true** if < 2 000 m apart  
     - Otherwise, if both lack a locality or both lack a comparable transport‑stop name, still match up to 50 km  

2. **Postal address check** (fallback for Exact/WalkingDistance):  
   - Compares street addresses (prefix match, case‑insensitive) and locality, ensuring postal codes do not conflict  

3. **Locality check** (fallback for CityLevel):  
   - Compares `addressLocality()` via `isSameLocationName(..., Exact)`

4. **Name comparison** (final fallback for all accuracies):  
   - Uses `isSameLocationName(name(lhs), name(rhs), accuracy)` to apply diacritic‑stripped, transliterated, and (for `CityLevel`) prefix‑based matching

---

## Parameters

| Name       | Type                              | Description |
|:-----------|:----------------------------------|:------------|
| `lhs`      | `const QVariant &`                | A JSON‑LD node (`Place` or `Organization`) wrapped in `QVariant`. |
| `rhs`      | `const QVariant &`                | Another JSON‑LD node (`Place` or `Organization`). |
| `accuracy` | `LocationUtil::Accuracy`          | Granularity of matching:<br/>• `Exact`<br/>• `WalkingDistance`<br/>• `CityLevel` |

---

## Return Value

| Type   | Description |
|:-------|:------------|
| `bool` | `true` if the two inputs represent the same (or sufficiently close) location under the requested accuracy;<br/>`false` otherwise. |

---

## Accuracy Levels

| Accuracy           | Description                                                                                              |
|:-------------------|:---------------------------------------------------------------------------------------------------------|
| `Exact`            | Very strict: requires ≤ 100 m geodesic distance or exact street‑address match.                           |
| `WalkingDistance`  | Moderately strict: ≤ 1 000 m (or ≤ 2 000 m at airports) or street‑address match.                          |
| `CityLevel`        | City‑wide: geodesic check up to 50 km (with extra locality/name shortcuts), or locality/name comparison. |

---

## Exceptions / Error Handling

- **No direct exceptions** are thrown by `isSameLocation` itself.
- Underlying calls **may** throw:
  - `JsonLd::convert<T>` during `geo(lhs)`, `geo(rhs)`, `address(lhs)`, `address(rhs)`
  - Any helper used by `isSameLocationName(...)`
- If the inputs are not convertible to a schema.org **Place** or **Organization**, `geo()`/`address()` return empty objects; the function then safely falls back to address or name comparisons rather than failing.

---

## Examples

### Example 1: Comparing Two Nearby Places by Coordinates

```cpp
#include <QVariant>
#include <QDebug>
#include "LocationUtil.h"

// Suppose these QVariants wrap JSON‑LD Place objects with valid geo() data:
QVariant locA = /* ... Place with lat=48.8566, lon=2.3522 (Paris) ... */;
QVariant locB = /* ... Place with lat=48.8570, lon=2.3500 (nearby in Paris) ... */;

bool exactMatch = LocationUtil::isSameLocation(locA, locB, LocationUtil::Exact);
qDebug() << "Exact match?" << exactMatch;            // false, >100 m apart

bool walkMatch = LocationUtil::isSameLocation(locA, locB, LocationUtil::WalkingDistance);
qDebug() << "Walking distance match?" << walkMatch; // true, within ~200 m
```

---

### Example 2: Two Addresses Without Coordinates

```cpp
#include <QVariant>
#include <QDebug>
#include "LocationUtil.h"

// Place A with postal address 1600 Amphitheatre Pkwy, Mountain View, CA 94043
QVariant placeA = /* JSON‑LD Place with streetAddress="1600 Amphitheatre Pkwy", addressLocality="Mountain View", postalCode="94043" */;
// Place B with streetAddress="1600 Amphitheatre Parkway", same locality and postal code
QVariant placeB = /* JSON‑LD Place with slightly different streetAddress spelling */;

bool addrMatch = LocationUtil::isSameLocation(placeA, placeB, LocationUtil::Exact);
qDebug() << "Address match?" << addrMatch; // true (prefix match, same locality & postalCode)
```

---

### Example 3: City‑Level Matching by Name

```cpp
#include <QVariant>
#include <QDebug>
#include "LocationUtil.h"

// Two bus stations in the same city lacking geo() or addressLocality():
QVariant bs1 = /* JSON‑LD BusStation name="Downtown Central Station" */;
QVariant bs2 = /* JSON‑LD BusStation name="Downtown Central Sta."      */;

bool cityMatch = LocationUtil::isSameLocation(bs1, bs2, LocationUtil::CityLevel);
qDebug() << "City‑level station match?" << cityMatch; // true (name-based match)
```

---

## Notes & Considerations

- **Transport stops special‑case**: Airports, train stations, and bus stations are only name‑compared when both inputs are of transport‑stop types, avoiding spurious matches between, say, a hotel and an airport at the same coordinates.
- **Airport threshold**: Walking‑distance tolerance doubles (to 2 000 m) when either location is an `Airport`, acknowledging large airport grounds.
- **Fallback hierarchy**:
  1. **Geo** (distance-based)
  2. **Address** (street/locality)
  3. **Locality** (for CityLevel)
  4. **Name** (`isSameLocationName`)
- **Thread safety**: This function is stateless. Thread safety depends on the JSON‑LD and Qt underlying libraries.
- **Performance**: Geographic calculations (Haversine formula) and name transliteration incur CPU cost. For bulk comparisons, consider caching extracted `GeoCoordinates`, `PostalAddress`, or normalized names.
- **Empty inputs**: If both `geo()` and `address()` data are absent, comparison reduces to name‑based matching, which will return `false` if either `name()` is empty.

---

*End of documentation for `LocationUtil::isSameLocation`.*

# geoUri

# `LocationUtil::geoUri`

```cpp
QUrl LocationUtil::geoUri(const QVariant &location);
```

---

## Overview

`LocationUtil::geoUri` constructs a [geo URI](https://tools.ietf.org/html/rfc5870) from a generic `QVariant` location payload.  
- If the variant holds a valid geographic coordinate, the URI will embed the latitude and longitude directly (`geo:lat,lon`).  
- Otherwise, if the variant contains a postal address, the URI will default to the origin (`0,0`) and issue a search query (`q`) for that address.  
- If neither a coordinate nor an address can be extracted, an invalid/empty `QUrl` is returned.

This function simplifies launching map applications or services (e.g. via `QDesktopServices::openUrl()`) by producing a standards‑compliant `geo:` URL in either coordinate‑or‑query form.

---

## Parameters

| Name         | Type               | Description                                                                                                                                                        |
|:-------------|:-------------------|:-------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `location`   | `const QVariant &` | A variant holding location data. Supported payloads are either:  
|              |                    | 1. A geographic coordinate type (e.g. `QGeoCoordinate`) for direct latitude/longitude.  
|              |                    | 2. A `PostalAddress` (or similar) for address‑based lookups.  
|              |                    |  
|              |                    | Internally, `LocationUtil::geo(location)` is used to extract coordinates and `LocationUtil::address(location)` to extract an address if coordinates are invalid. |

---

## Returns

| Return Type | Description                                                                                                                                              |
|:------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------|
| `QUrl`      | - A valid `geo:` URI if coordinate or address data was found.  
|             | - An **invalid** (empty) `QUrl` if neither coordinates nor an address could be retrieved.                                                                  |

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- No runtime errors are emitted if the input variant is of an unsupported type; the result will simply be an invalid/empty `QUrl`.
- It is the caller’s responsibility to verify the returned URL via `QUrl::isValid()` (and/or `QUrl::isEmpty()`) before use.

---

## Examples

### Example 1: Creating a Geo URI from Coordinates

```cpp
#include <QCoreApplication>
#include <QVariant>
#include <QGeoCoordinate>
#include <QDebug>
#include "LocationUtil.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // 1. Store a geographic coordinate in a QVariant.
    QGeoCoordinate coord(37.7749, -122.4194);  // San Francisco, CA
    QVariant location = QVariant::fromValue(coord);

    // 2. Generate the geo: URI
    QUrl geoUrl = LocationUtil::geoUri(location);

    // 3. Output or launch
    qDebug() << "Geo URI:" << geoUrl.toString();
    // Expected output: "geo:37.7749,-122.4194"

    return 0;
}
```

### Example 2: Creating a Geo URI from a Postal Address

```cpp
#include <QCoreApplication>
#include <QVariant>
#include <QDebug>
#include "PostalAddress.h"
#include "LocationUtil.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // 1. Prepare a PostalAddress payload
    PostalAddress addr;
    addr.setStreetAddress("1600 Amphitheatre Parkway");
    addr.setAddressLocality("Mountain View");
    addr.setAddressRegion("CA");
    addr.setPostalCode("94043");
    addr.setAddressCountry("USA");
    QVariant location = QVariant::fromValue(addr);

    // 2. Generate the geo: URI (address search)
    QUrl geoUrl = LocationUtil::geoUri(location);

    // 3. Output or launch
    qDebug() << "Geo URI:" << geoUrl.toString();
    // Expected output (URL‑encoded query):
    // "geo:0,0?q=1600%20Amphitheatre%20Parkway%2C%20Mountain%20View%2C%20CA%2C%2094043%2C%20USA"

    return 0;
}
```

---

## Notes

- **Coordinate Extraction**  
  Uses `LocationUtil::geo(location)` (e.g. returning a `QGeoCoordinate`). If `isValid()` returns true, the URI path becomes `"<latitude>,<longitude>"`.

- **Address Extraction**  
  Uses `LocationUtil::address(location)` to obtain a `PostalAddress`. If non‑empty, the function inserts `"0,0"` as the path and adds a query item `q=<formatted address>`.  The formatting is done via `toAddress(addr).formatted(KContacts::AddressFormatStyle::GeoUriQuery)`.  

- **Query Encoding**  
  `QUrlQuery` handles percent‑encoding of spaces and punctuation in the `q` parameter automatically.

- **Invalid Result**  
  If the variant neither contains valid coordinates nor an address, the returned `QUrl` is empty/invalid (equivalent to `QUrl()`). Always check `isValid()` or `isEmpty()` before using.

- **Integration with Qt**  
  To open the resulting geo URI in an external maps application:
  ```cpp
  QUrl uri = LocationUtil::geoUri(locationVariant);
  if (uri.isValid()) {
      QDesktopServices::openUrl(uri);
  }
  ```

- **Thread Safety**  
  The function itself is thread‑safe provided the same `QVariant` instance is not modified concurrently from multiple threads.

---

## See Also

- `LocationUtil::geo(const QVariant &location)`
- `LocationUtil::address(const QVariant &location)`
- `LocationUtil::toAddress(const PostalAddress &addr)`  
- [RFC 5870 – The “geo” URI Scheme](https://tools.ietf.org/html/rfc5870)