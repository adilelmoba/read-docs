# isPlausibleDistanceForDuration

```markdown
# `isPlausibleDistanceForDuration`

## Overview
`isPlausibleDistanceForDuration` determines whether a given flight distance is consistent with a flight duration based on typical airplane ground speeds. The function converts the duration into hours and applies empirically derived lower and upper speed bounds to ensure the distance falls within a plausible range, adjusting for very short flights to account for takeoff and landing overhead.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `distance` | `int` | The total flight distance, typically expressed in kilometers. |
| `duration` | `std::chrono::seconds` | The total elapsed flight time. Used to calculate the implied average speed. |

## Returns
- **Type:** `bool`
- **Description:** Returns `true` if the implied average speed (distance divided by duration) lies between `AirplaneSpeedLowerBound` and `AirplaneSpeedUpperBound`. Returns `false` otherwise.

## Exceptions/Errors
- This function does not throw exceptions.
- It assumes `distance` is non-negative and `duration` is positive; behavior is undefined for negative values but will still compute based on raw arithmetic.

## Examples

```cpp
#include <chrono>
#include "FlightUtil.h"

// Example 1: A medium-haul flight (about 900 km in 2 hours)
bool plausible = FlightUtil::isPlausibleDistanceForDuration(
    900,
    std::chrono::hours(2)
);
// plausible is true if 900 km falls between the configured min/max distances for 2 hours.

```

```cpp
#include <chrono>
#include "FlightUtil.h"

// Example 2: Ultra short-hop flight (about 100 km but only 10 minutes)
bool plausibleShort = FlightUtil::isPlausibleDistanceForDuration(
    100,
    std::chrono::minutes(10)
);
// Because of the special short-duration adjustment, the lower bound is halved to accommodate the large takeoff/landing overhead.
```

## Notes
- The function converts `duration` into hours by dividing `duration.count()` by 3.6 (since `duration.count()` is in seconds, dividing by 3.6 yields hours).
- `AirplaneSpeedLowerBound` and `AirplaneSpeedUpperBound` are constants (likely defined elsewhere) representing the plausible speed range in kilometers per hour.
- For flights shorter than one hour, the lower bound is divided by two to avoid rejecting legitimate ultra-short flights where takeoff/landing reduces average speed.
- It is a pure utility function with no side effects—suitable for validating flight data before further processing.
```