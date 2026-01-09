# departureDay

## Overview
`departureDay` is a read-only accessor function that retrieves the departure date of a train trip. It returns the explicitly stored `departureDay` if it is valid. If that is not available, it falls back to using the date portion of a stored `departureTime`, provided that this time represents a post-1970 date. The method ensures that the function only yields a meaningful departure date when sufficient data is present, otherwise it returns an empty `QDate`.

## Parameters
This function does not accept any parameters.

## Returns
- **Type**: `QDate`
- **Description**: The departure day for the train trip. Returns the stored `departureDay` when valid. If `departureDay` is invalid but a valid `departureTime` is present with a post-1970 date, returns the corresponding date. If neither condition is satisfied, returns an invalid `QDate`.

## Exceptions/Errors
This function does not throw any exceptions. It always safely returns a `QDate`, which may be invalid to signal the absence of a valid departure date.

## Examples

```cpp
TrainTrip trip;
trip.setDepartureDay(QDate(2023, 10, 5));
QDate day = trip.departureDay();
// day == QDate(2023, 10, 5)
```

```cpp
TrainTrip trip;
trip.setDepartureTime(QDateTime(QDate(2024, 6, 12), QTime(14, 30)));
QDate day = trip.departureDay();
// day == QDate(2024, 6, 12) because departureDay was not explicitly set
```

## Notes
- The method gives priority to the explicitly stored `departureDay` to avoid ambiguity.
- A stored `departureTime` is only used when it represents a date after 1970, as pre-1970 dates are used internally to represent transient states where only time is known.
- An invalid `QDate` return value signals that the departure day could not be determined from the current trip data.

# setDepartureDay

```markdown
# `setDepartureDay`

## Overview
Sets the explicit departure day for a `TrainTrip`. If the provided date differs from the currently stored day, the method detaches the shared internal data (copy-on-write semantics) and updates the stored departure day. This ensures the trip’s departure date is only changed when a new value is provided.

## Parameters
- **`value`** (`const QDate &`): The new departure day to apply to the trip. Only valid, meaningful dates should be passed; invalid dates effectively reset the stored day.

## Returns
- **Type:** `void`
- **Description:** This setter does not return a value.

## Exceptions/Errors
- The method does not throw exceptions.
- It relies on the caller to provide a valid `QDate`; passing an invalid date simply updates the stored day to that invalid value, which may cause subsequent reads to return an invalid date.

## Examples
### Example 1: Updating the departure day
```cpp
TrainTrip trip;
trip.setDepartureDay(QDate(2025, 3, 14));
// Later logic can safely assume the trip now departs on 2025-03-14
```

### Example 2: Avoiding redundant updates
```cpp
TrainTrip trip;
trip.setDepartureDay(QDate(2024, 12, 31));
trip.setDepartureDay(QDate(2024, 12, 31)); // No internal update occurs because the value is unchanged
```

## Notes
- The setter guards against redundant writes by comparing the new value with the current one before modifying internal data.
- When a change is needed, `d.detach()` ensures any shared internal state is copied before modification, preserving copy-on-write semantics.
- The method does not validate the date beyond what `QDate` already enforces; callers should ensure the provided date is meaningful within the context of the trip.
 ```