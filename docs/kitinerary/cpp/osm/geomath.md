# distance

# `OSM::distance`

Compute the great‑circle distance between two geographic coordinates (latitude/longitude) on Earth using the Haversine formula.

---

## Overview

The `OSM::distance` function calculates the shortest surface distance over the Earth’s sphere (assuming a constant radius) between two points specified by their latitude and longitude in decimal degrees (WGS‑84). It returns the distance in meters as an unsigned 32‑bit integer.

---

## Function Signature

```cpp
#include <cmath>
#include <cstdint>

namespace OSM {
    uint32_t distance(double lat1, double lon1,
                      double lat2, double lon2);
}
```

---

## Parameters

| Name   | Type   | Description                                                                 |
|:-------|:-------|:----------------------------------------------------------------------------|
| `lat1` | `double` | Latitude of the first point, in decimal degrees (WGS‑84). Range: –90 … +90.  |
| `lon1` | `double` | Longitude of the first point, in decimal degrees (WGS‑84). Range: –180 … +180. |
| `lat2` | `double` | Latitude of the second point, in decimal degrees (WGS‑84). Range: –90 … +90. |
| `lon2` | `double` | Longitude of the second point, in decimal degrees (WGS‑84). Range: –180 … +180. |

---

## Return Value

| Type         | Description                                                                                  |
|:-------------|:---------------------------------------------------------------------------------------------|
| `uint32_t`   | The great‑circle distance between the two points, in meters. Values are truncated to integer. |

---

## Exceptions / Errors

- **No C++ exceptions are thrown** by this function.
- Passing latitude/longitude values outside their valid ranges (–90…+90 for latitude, –180…+180 for longitude) leads to _undefined_ or _nonsensical_ results (e.g., NaN or extremely large/incorrect distances) but will **not** throw.
- Slight floating‑point rounding can cause intermediate values slightly outside the mathematically valid domain of `sqrt`/`atan2`. In practice, this rarely leads to errors on valid inputs.

---

## Examples

### Example 1: Short distance (within the same city)

```cpp
#include <iostream>
#include "osm_distance.hpp"  // hypothetical header containing OSM::distance

int main() {
    // Coordinates of two points in Central Park, New York City
    double latA = 40.785091, lonA = -73.968285;  // near Bethesda Terrace
    double latB = 40.779437, lonB = -73.963244;  // near The Lake

    uint32_t dist = OSM::distance(latA, lonA, latB, lonB);
    std::cout << "Distance in Central Park: " << dist << " meters\n";
    // Expected output: ~700 meters
    return 0;
}
```

### Example 2: Intercity distance (London → Paris)

```cpp
#include <iostream>
#include "osm_distance.hpp"

int main() {
    // London Heathrow Airport (LHR) to Charles de Gaulle Airport (CDG)
    double latLHR = 51.470020, lonLHR = -0.454295;
    double latCDG = 49.009690, lonCDG = 2.547925;

    uint32_t flightDistance = OSM::distance(latLHR, lonLHR, latCDG, lonCDG);
    std::cout << "Great-circle distance LHR→CDG: " 
              << flightDistance << " meters\n";
    // Expected output: ~344000 meters (344 km)
    return 0;
}
```

---

## Implementation Details & Notes

1. **Haversine Formula**  
   The function uses the Haversine formula to compute the great‑circle distance:
   \[
   a = \sin^2\!\Bigl(\frac{\Delta\phi}{2}\Bigr)
       + \cos(\phi_1)\,\cos(\phi_2)\,\sin^2\!\Bigl(\frac{\Delta\lambda}{2}\Bigr)
   \]
   \[
   d = 2\,R\,\operatorname{atan2}\bigl(\sqrt{a}, \sqrt{1-a}\bigr)
   \]
   where  
   - \(\phi\) = latitude in radians,  
   - \(\lambda\) = longitude in radians,  
   - \(R\) = mean Earth radius (6 371 000 m).

2. **Precision & Rounding**  
   - The calculation is done in `double` precision. Final result is cast/truncated to `uint32_t`.  
   - Maximum half‑circumference of Earth ≈ 20 037 500 m fits comfortably within `uint32_t`’s 4 294 967 295 m limit.

3. **Dependencies**  
   - `<cmath>` for `M_PI`, `sin`, `cos`, `pow`, `sqrt`, `atan2`.  
   - `<cstdint>` for `uint32_t`.  
   - If `M_PI` is unavailable, define it manually or compile with `_USE_MATH_DEFINES`.

4. **Edge Cases**  
   - Identical points (zero distance) → returns 0.  
   - Antipodal points (opposite sides of Earth) → returns π·R ≈ 20 037 508 m.  
   - Input out of valid latitude/longitude range → undefined result (no exception thrown).

---

*Document compiled by an expert software engineer to ensure clarity, correctness, and practical guidance for integrating `OSM::distance` into your projects.*

# distance

# `OSM::distance`

## Overview
`OSM::distance` is a convenience overload that computes the ground distance between two geographic points represented as `Coordinate` objects. Internally, it extracts the floating-point latitude and longitude values from each `Coordinate` via `latF()` and `lonF()` and delegates the actual computation to the lower-level `distance(double lat1, double lon1, double lat2, double lon2)` routine. This function is ideal when you already work with `Coordinate` instances and want a direct way to determine how far apart they are “as the crow flies.”

## Parameters

| Name       | Type         | Description |
|------------|--------------|-------------|
| `coord1`   | `Coordinate` | The first geographic coordinate. The latitude and longitude are retrieved by calling `coord1.latF()` and `coord1.lonF()`. |
| `coord2`   | `Coordinate` | The second geographic coordinate. Used in the same way as `coord1` to obtain its latitude and longitude values. |

## Returns

| Type            | Description |
|-----------------|-------------|
| `uint32_t`      | The computed distance between `coord1` and `coord2`, expressed in **meters**. The value is derived from the underlying distance routine and is typically rounded to the nearest whole meter. |

## Exceptions / Error Handling

- This overload does **not** throw exceptions.
- If either coordinate contains latitude or longitude values outside their valid ranges (latitude not in `[-90, 90]`, longitude not in `[-180, 180]`), behavior is implementation-defined. The underlying distance logic may clamp, normalize, assert, or simply yield an inaccurate result depending on build configuration.

## Examples

### Example 1: Distance Between Two Cities

```cpp
#include "OSM.h"
#include "Coordinate.h"
#include <iostream>

int main() {
    Coordinate paris(48.8566, 2.3522);      // Paris, France
    Coordinate madrid(40.4168, -3.7038);    // Madrid, Spain

    uint32_t meters = OSM::distance(paris, madrid);
    std::cout << "Paris → Madrid: " << meters / 1000.0 << " km" << std::endl;
    return 0;
}
```

### Example 2: Local Neighborhood Distance

```cpp
#include "OSM.h"
#include "Coordinate.h"
#include <cassert>

int main() {
    Coordinate ucsd(32.8801, -117.2340);    // UC San Diego
    Coordinate laJolla(32.8328, -117.2713); // La Jolla Cove

    uint32_t distanceMeters = OSM::distance(ucsd, laJolla);
    assert(distanceMeters < 10000); // Should be just a few kilometers
    return 0;
}
```

## Notes

- The underlying implementation typically uses a Haversine or spherical law-of-cosines formula, assuming a spherical Earth (radius ≈ 6,371 km). Consequently, the result is an approximation of the straight-line distance.
- This overload adds negligible overhead: it merely invokes `latF()`/`lonF()` on each `Coordinate` and calls the core distance function.
- Result precision is in whole meters. For applications requiring sub-meter resolution, consider a double-based distance function directly.
- The function is stateless and thread-safe, provided the lower-level distance routine is thread-safe as well.
- Floating-point rounding can introduce small discrepancies for very short distances (a few meters); validate such scenarios if accuracy is critical.

# distance

# `OSM::distance`

```cpp
uint32_t OSM::distance(
    const std::vector<const OSM::Node*> &path,
    OSM::Coordinate coord
);
```

## Overview

Computes the shortest ground‐distance (in meters) between a geographic point (`coord`) and a polyline (or polygon) defined by a sequence of OSM nodes (`path`).  
- If the path is empty, returns a sentinel value (`UINT32_MAX`).  
- If the path contains exactly one node, it delegates to the point‑to‑point distance.  
- For multi‑node paths, it projects the query point onto each line segment (skipping segments that close a loop) and takes the minimum of the perpendicular distance (if the projection lies within the segment) or the endpoint distances.

This routine is useful for finding the closest approach of a coordinate to roads, railways, building outlines, or any other OSM “way” represented as a series of nodes.

---

## Parameters

| Name    | Type                                        | Description                                                                                                                                                     |
|:--------|:--------------------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `path`  | `const std::vector<const OSM::Node*>&`      | Ordered list of pointers to OSM nodes defining the polyline or polygon. Each `Node` is expected to have a valid `id` and `coordinate`.                          |
| `coord` | `OSM::Coordinate`                           | The query location for which the distance to the path is computed. Provides latitude/longitude in degrees via `latF()`/`lonF()`.                                  |

---

## Return Value

| Type        | Description                                                                                                                                                       |
|:------------|:------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `uint32_t`  | The shortest distance **in meters** between `coord` and any segment or endpoint of `path`.                                                                         |
|             | Returns `std::numeric_limits<uint32_t>::max()` (`UINT32_MAX`) if `path` is empty, indicating an invalid or “infinite” distance.                                     |

---

## Exceptions / Error Handling

- **No C++ exceptions** are thrown by this function.  
- If any element in `path` is a null pointer, behavior is undefined (likely a crash).  
- Invalid or out‑of‑range latitude/longitude values in `coord` or `path` nodes may lead to incorrect results, depending on the underlying distance routine.  
- An empty `path` immediately returns `UINT32_MAX` as a sentinel value—callers should handle this case explicitly.

---

## Examples

### Example 1: Distance to a Simple Two‑Node Path

```cpp
#include <iostream>
#include <vector>
#include "OSM.h"       // Defines OSM::Node, OSM::Coordinate, OSM::distance

int main() {
    // Construct two nodes (latitude, longitude)
    OSM::Node a{ .id = 1, .coordinate = OSM::Coordinate(40.7128, -74.0060) }; // NYC
    OSM::Node b{ .id = 2, .coordinate = OSM::Coordinate(40.7306, -73.9352) }; // Williamsburg, Brooklyn

    std::vector<const OSM::Node*> path = { &a, &b };
    OSM::Coordinate query(40.7200, -73.9800); // Somewhere between

    uint32_t distMeters = OSM::distance(path, query);
    std::cout << "Distance to segment: " << distMeters << " m\n";
    return 0;
}
```

### Example 2: Distance to a Closed‑Loop Path (Polygon)

```cpp
#include <iostream>
#include <vector>
#include "OSM.h"

int main() {
    // A square loop of 4 nodes
    OSM::Node n1{ .id = 10, .coordinate = OSM::Coordinate(51.0,   0.0) };
    OSM::Node n2{ .id = 11, .coordinate = OSM::Coordinate(51.0,   0.01)};
    OSM::Node n3{ .id = 12, .coordinate = OSM::Coordinate(51.01,  0.01)};
    OSM::Node n4{ .id = 13, .coordinate = OSM::Coordinate(51.01,  0.0)  };
    // Close the loop by returning to the first node:
    std::vector<const OSM::Node*> loop = { &n1, &n2, &n3, &n4, &n1 };

    OSM::Coordinate insidePoint(51.005, 0.005); // Inside the square
    uint32_t d1 = OSM::distance(loop, insidePoint);

    OSM::Coordinate outsidePoint(51.020, 0.005); // North of the square
    uint32_t d2 = OSM::distance(loop, outsidePoint);

    std::cout << "Inside distance  : " << d1 << " m\n"
              << "Outside distance : " << d2 << " m\n";
    return 0;
}
```

### Example 3: Empty or Single‑Node Path

```cpp
#include <cassert>
#include "OSM.h"

int main() {
    OSM::Coordinate query(48.8566, 2.3522); // Paris

    // Empty path → sentinel value
    std::vector<const OSM::Node*> emptyPath;
    assert(OSM::distance(emptyPath, query) == std::numeric_limits<uint32_t>::max());

    // Single node → point‑to‑point distance
    OSM::Node single{ .id = 99, .coordinate = OSM::Coordinate(48.8584, 2.2945) }; // Eiffel Tower
    std::vector<const OSM::Node*> oneNode = { &single };
    uint32_t d = OSM::distance(oneNode, query);
    assert(d > 0); // Should be the distance from Paris center to the tower
    return 0;
}
```

---

## Notes

- **Loop detection**  
  When traversing segments, if a segment’s end‐node ID matches the very first node ID, it is treated as loop-closure and skipped. This prevents interpreting polygon‐closing edges as part of an open way.
- **Perpendicular projection**  
  Uses Qt’s `QLineF` to compute the normal vector and intersection point. If the projection lies within the segment (`BoundedIntersection`), the perpendicular (shortest) distance is used; otherwise, the distance to the nearer endpoint is taken.
- **Underlying distance calculation**  
  Delegates to the lower‑level `distance(double lat1, double lon1, double lat2, double lon2)` (e.g., Haversine formula) for point‑to‑point distances in meters.
- **Performance**  
  Runs in _O(n)_ time for a path of _n_ nodes (i.e., _n–1_ segments). No heavy allocations except the QLineF temporaries.
- **Thread safety**  
  Stateless and safe for concurrent calls, provided the nodes in `path` remain valid and no global mutable state is accessed.
- **Sentinel value**  
  An empty `path` returns `std::numeric_limits<uint32_t>::max()`. Clients should explicitly check for this case to avoid misinterpreting it as a real distance.