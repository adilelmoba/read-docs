# GeoCoordinates

# `GeoCoordinates` Constructor

Constructs a new `GeoCoordinates` object representing a specific point on the Earth’s surface by latitude and longitude.

---

## Overview

The `GeoCoordinates` constructor initializes a coordinate object with the given latitude and longitude values. Internally, it uses a shared, reference‑counted data block (copy‑on‑write) to store coordinate data efficiently. Upon construction, the shared block is detached so that the new instance has its own dedicated storage for modifications.

---

## Prototype

```cpp
GeoCoordinates::GeoCoordinates(double latitude, double longitude);
```

---

## Parameters

| Name       | Type    | Description                                                                                 |
|:----------:|:-------:|:--------------------------------------------------------------------------------------------|
| `latitude` | `double`| Geographic latitude in decimal degrees. Positive values indicate north of the Equator; negative values indicate south.  |
| `longitude`| `double`| Geographic longitude in decimal degrees. Positive values indicate east of the Prime Meridian; negative values indicate west. |

---

## Returns

This is a constructor and does not return a value. It initializes a new instance of `GeoCoordinates`.

---

## Exceptions / Error Handling

- **Range Validation**:  
  This constructor does **not** perform explicit range checking on `latitude` or `longitude`.  
  - Valid latitude values are typically in the interval **[-90.0, +90.0]**.  
  - Valid longitude values are typically in the interval **[-180.0, +180.0]**.  
- If out‑of‑range values are provided, the object will be created with those values but may lead to unexpected behavior in geographic calculations. It is the caller’s responsibility to validate inputs prior to construction.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "GeoCoordinates.h"
#include <iostream>

int main() {
    // Create a coordinate for San Francisco, CA (approx. 37.7749°N, 122.4194°W)
    GeoCoordinates sfCoord(37.7749, -122.4194);

    std::cout << "Latitude:  " << sfCoord.latitude()  << "\n"
              << "Longitude: " << sfCoord.longitude() << "\n";
    return 0;
}
```

### Example 2: Copy‑on‑Write Behavior

```cpp
#include "GeoCoordinates.h"
#include <iostream>

int main() {
    GeoCoordinates orig(48.8566, 2.3522);  // Paris, France
    GeoCoordinates copy = orig;            // Shared data block

    // Modify the copy—this will detach and create a private copy of the data
    copy.setLatitude(51.5074);             // Change to London, UK
    copy.setLongitude(-0.1278);

    std::cout << "Original: " << orig.latitude()  << ", " << orig.longitude()  << "\n"
              << "Modified: " << copy.latitude()  << ", " << copy.longitude()  << "\n";
    return 0;
}
```

---

## Notes

- **Shared-Null Pattern**  
  The constructor delegates to a shared “null” data block (`s_GeoCoordinates_shared_null()`), then immediately calls `d.detach()`. This ensures each newly constructed object owns its own storage even if a shared null block was used initially.
- **Copy‑on‑Write (COW)**  
  Internally, `GeoCoordinates` employs a copy‑on‑write strategy (using a reference‑counted private data pointer). Copying an instance is cheap until one of the copies is modified, at which point the data block is detached.
- **Thread Safety**  
  - Construction and independent modification of distinct `GeoCoordinates` instances are thread-safe.  
  - Concurrent modifications to the same instance from multiple threads require external synchronization.
- **Precision**  
  - Coordinates are stored as `double`. Be mindful of floating‑point rounding when performing high‑precision geospatial calculations.  
- **Further Validation**  
  - For robust geospatial applications, consider adding explicit range checks or normalization routines post‑construction (e.g., wrapping longitudes to [-180, 180]).

---

*End of documentation for `GeoCoordinates(double latitude, double longitude)`.*

# isValid

```markdown
# `GeoCoordinates::isValid`

## Overview
The `isValid()` member function checks whether a `GeoCoordinates` instance represents valid geographic coordinates by ensuring neither the latitude nor the longitude values are "Not-a-Number" (NaN). This is a quick validity check to guard against uninitialized or corrupted coordinate data before further processing or calculations.

---

## Signature
```cpp
bool isValid() const;
```

---

## Parameters
This method takes no parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns
| Return Type | Description |
| ----------- | ----------- |
| `bool`      | Returns `true` if **both** latitude and longitude are valid (i.e., neither is NaN); returns `false` otherwise. |

---

## Exceptions / Error Handling
This function does **not** throw exceptions.  
Under the hood, it uses the standard library function `std::isnan()` to detect NaN values; it will simply return `false` if either coordinate is NaN.

---

## Examples

### Example 1: Checking a properly initialized coordinate
```cpp
#include <iostream>
#include "GeoCoordinates.h"  // Assuming this header declares the class

int main() {
    GeoCoordinates sanFrancisco(37.7749, -122.4194);
    if (sanFrancisco.isValid()) {
        std::cout << "San Francisco coordinates are valid.\n";
    } else {
        std::cout << "San Francisco coordinates are invalid.\n";
    }
    return 0;
}
```

### Example 2: Detecting an uninitialized or invalid coordinate
```cpp
#include <cassert>
#include <cmath>
#include "GeoCoordinates.h"

int main() {
    // Create coordinates with an invalid latitude
    GeoCoordinates invalidCoord(std::numeric_limits<double>::quiet_NaN(), 10.0);

    // isValid() should detect the NaN and return false
    assert(!invalidCoord.isValid());

    // Correct it and re-check
    invalidCoord.setLatitude(51.5074);   // e.g., London latitude
    invalidCoord.setLongitude(-0.1278);  // London longitude
    assert(invalidCoord.isValid());

    return 0;
}
```

---

## Notes
- **Implementation detail**:  
  ```cpp
  bool GeoCoordinates::isValid() const
  {
      return !std::isnan(d->latitude) && !std::isnan(d->longitude);
  }
  ```
  Internally, the class uses a Pimpl-style pointer `d` (often a `struct` or private implementation) to store `latitude` and `longitude` as `double` values.

- **Header dependency**:  
  Make sure to include `<cmath>` (or `<math.h>`) for `std::isnan()` if you examine or modify the implementation.

- **Range checks**:  
  This method **does not** check whether latitude and longitude fall within valid geographic ranges (−90 to +90 for latitude, −180 to +180 for longitude). If your application requires strict range validation, add additional bounds checks in a separate method or extend this one.

- **Thread safety**:  
  The `isValid()` method is `const` and does not modify object state. It is safe to call concurrently on the same `GeoCoordinates` instance, provided that no other thread is mutating the instance simultaneously.

---

*End of documentation for `GeoCoordinates::isValid`.*  
```

# isEmpty

# `PostalAddress::isEmpty` Method Documentation

## Overview

The `isEmpty()` method provides a quick way to determine whether all components of a `PostalAddress` instance are “empty.” It inspects the street address, locality (city), postal code, region (state/province), and country fields, and returns `true` only if **all** of these fields contain no data. This can be useful for validation routines, filtering out uninitialized addresses, or deciding whether to prompt the user for address input.

---

## Method Signature

```cpp
bool PostalAddress::isEmpty() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | This method is parameterless. |

---

## Return Value

| Type | Description |
|:----:|:-----------:|
| `bool` | Returns `true` if _all_ of the address fields (street address, locality, postal code, region, country) are empty; otherwise returns `false`. |

---

## Exceptions / Errors

This method does **not** throw any exceptions and does not perform any error handling internally. It simply invokes the `isEmpty()` method on each underlying string field.

---

## Usage Examples

### Example 1: Checking a Default-Constructed Address

```cpp
#include "PostalAddress.h"

int main()
{
    // Create a default-constructed PostalAddress (all fields empty by default)
    PostalAddress address;

    if (address.isEmpty()) {
        std::cout << "Address is empty. Please enter your address information.\n";
    }

    return 0;
}
```

**Expected output**:
```
Address is empty. Please enter your address information.
```

---

### Example 2: Detecting a Partially Filled Address

```cpp
#include "PostalAddress.h"

int main()
{
    PostalAddress address;
    address.setStreetAddress("123 Main St");

    // Only the street address is set; other fields remain empty.
    if (!address.isEmpty()) {
        std::cout << "The address has at least one field populated.\n";
    }

    return 0;
}
```

**Expected output**:
```
The address has at least one field populated.
```

---

### Example 3: Fully Populated vs. Emptied Again

```cpp
#include "PostalAddress.h"

void printStatus(const PostalAddress& addr) {
    std::cout << (addr.isEmpty() ? "Empty\n" : "Not empty\n");
}

int main()
{
    PostalAddress addr;
    printStatus(addr);  // → Empty

    // Populate all fields
    addr.setStreetAddress("456 Elm St");
    addr.setAddressLocality("Springfield");
    addr.setPostalCode("98765");
    addr.setAddressRegion("IL");
    addr.setAddressCountry("USA");
    printStatus(addr);  // → Not empty

    // Clear everything
    addr.clear();
    printStatus(addr);  // → Empty

    return 0;
}
```

---

## Notes

- Internally, `PostalAddress` uses a private data pointer (`d`) that holds five string-like members (`streetAddress`, `addressLocality`, `postalCode`, `addressRegion`, `addressCountry`). Each of these members provides its own `isEmpty()` method (e.g., `QString::isEmpty()` in a Qt‐based implementation).
- Because `isEmpty()` simply shells out to each string’s emptiness check, it runs in **O(1)** time (constant time) with minimal overhead.
- This method is marked `const`, guaranteeing that it does **not** modify the state of the `PostalAddress` instance.
- No side effects or logging occur when calling `isEmpty()`. It is purely a read-only predicate.

---

*End of `isEmpty()` documentation.*

# geoUri

# `Place::geoUri()`

Generate a [geo URI](https://tools.ietf.org/html/rfc5870) for this `Place` instance by delegating construction to `LocationUtil::geoUri()`. The resulting `QUrl` can be used to launch map applications or share location links in a standardized format.

---

## Signature

```cpp
#include <QUrl>

QUrl Place::geoUri() const;
```

---

## Overview

`Place::geoUri()` returns a `QUrl` representing the geographic location of the `Place` object in the `geo:` URI scheme (RFC 5870). Internally, it calls `LocationUtil::geoUri(*this)` to build the URI, which typically includes:

- **Latitude** and **longitude** (mandatory).
- **Altitude** (optional, if available).
- **Query parameters** (e.g., a URL‑encoded place name or label) to improve readability in mapping applications.

This method is a `const` accessor—calling it does **not** modify the `Place`.

---

## Parameters

This method takes **no** explicit parameters.

| Parameter | Type       | Description                      |
|:---------:|:----------:|:---------------------------------|
| —         | —          | None. It operates on the `this` instance. |

---

## Returns

| Return Type | Description                                                                                             |
|:-----------:|:--------------------------------------------------------------------------------------------------------|
| `QUrl`      | A `QUrl` containing the `geo:` URI for this `Place`. If the place’s location data is invalid or missing, the returned `QUrl` may be invalid (i.e., `QUrl::isValid()` returns `false`). |

---

## Exceptions / Errors

- This function itself does **not** throw C++ exceptions.
- If the underlying `LocationUtil::geoUri()` cannot construct a valid URI (e.g., missing coordinates), it will return an invalid `QUrl`. Callers should check `QUrl::isValid()` before use.
- Percent‑encoding and formatting errors are handled internally by `LocationUtil::geoUri()` and the `QUrl` constructor.

---

## Examples

### Example 1: Retrieving and printing the geo URI

```cpp
#include <QCoreApplication>
#include <QDebug>
#include "Place.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Create a Place (e.g., Eiffel Tower with known coordinates and name)
    Place eiffelTower("Eiffel Tower", 48.8584, 2.2945);

    // Get its geo URI
    QUrl uri = eiffelTower.geoUri();

    if (uri.isValid()) {
        qDebug() << "Geo URI for Eiffel Tower:" << uri.toString();
    } else {
        qWarning() << "Failed to construct a valid geo URI.";
    }

    return 0;
}
```

**Expected output:**
```
Geo URI for Eiffel Tower: "geo:48.8584,2.2945?q=Eiffel%20Tower"
```

---

### Example 2: Opening the location in the default mapping application

```cpp
#include <QApplication>
#include <QDesktopServices>
#include "Place.h"

int main(int argc, char *argv[])
{
    QApplication app(argc, argv);

    // Instantiate a Place at Mount Everest base camp
    Place everestBaseCamp("Everest Base Camp", 28.0026, 86.8528);

    // Build geo URI and open it
    QUrl mapUri = everestBaseCamp.geoUri();
    if (mapUri.isValid()) {
        QDesktopServices::openUrl(mapUri);
    } else {
        qFatal("Unable to open map: invalid geo URI.");
    }

    return 0;
}
```

---

## Notes

- **Delegation**: This method is a thin wrapper around `LocationUtil::geoUri(*this)`. All formatting rules (decimal precision, query‑string encoding, inclusion of altitude or labels) are handled by `LocationUtil`.
- **Const‑correctness**: Marked `const` to guarantee it does not change the `Place`’s state.
- **Platform behavior**: How the URI is handled (e.g., which map app opens) depends on the host operating system and registered URI handlers.
- **Invalid or missing data**: If the `Place` lacks valid latitude/longitude, you will get an invalid `QUrl`. Always guard with `QUrl::isValid()`.

---

*End of documentation for `Place::geoUri()`*