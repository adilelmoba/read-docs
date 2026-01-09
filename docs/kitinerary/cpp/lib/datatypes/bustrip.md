# departureDay

```markdown
# `departureDay`

## Overview
Retrieves the departure day for a `BusTrip`. If the stored departure day is explicitly known and valid, that value is returned. Otherwise, the method derives the day from the stored departure time—provided that time is valid and represents a date after 1970. This ensures that even when only a departure time is known (e.g., during trip setup), the method can return a meaningful date for display or comparisons. If no valid date information is available, an invalid `QDate` is returned.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `QDate`
- **Description:** Returns the trip’s departure day. The returned `QDate` is valid when either `departureDay` is explicitly set, or when a valid `departureTime` with a post-1970 date is available. Otherwise, an invalid `QDate` is returned to indicate the absence of a known departure day.

## Exceptions/Errors
- This method does not throw exceptions.
- It safely handles invalid or incomplete internal state by returning an invalid `QDate`.

## Examples
### Example 1: Explicit departure day
```cpp
BusTrip trip;
trip.setDepartureDay(QDate(2024, 11, 5));
QDate day = trip.departureDay();  // Returns 2024-11-05
```

### Example 2: Derive from departure time
```cpp
BusTrip trip;
trip.setDepartureTime(QDateTime(QDate(2024, 12, 1), QTime(08, 30)));
QDate day = trip.departureDay();  // Returns 2024-12-01 because the stored time is post-1970
```

### Example 3: No valid date information
```cpp
BusTrip trip;
QDate day = trip.departureDay();  // Returns an invalid QDate
```

## Notes
- The method relies on `d->departureDay` being explicitly set in the internal data (`d`). If it is not, it falls back to `d->departureTime`.
- Dates prior to 1970 are treated as transient values used for representing time-only information and are therefore ignored when deriving the departure day. This avoids misinterpreting temporary placeholder values as actual dates.
- The method is marked `const`, indicating that calling it does not modify the `BusTrip` instance.
- Consumers should always check `QDate::isValid()` on the returned value before using it in date calculations or UI rendering.
```

# setDepartureDay

```markdown
# `setDepartureDay`

## Overview
Sets the explicit departure day for the `BusTrip`. When a new value is provided that differs from the current stored departure day, the method ensures the shared internal data is detached before updating to preserve copy-on-write semantics. This allows callers to control the date used by `departureDay()` without affecting other shared copies unless a change actually occurs.

## Parameters
- `value` (**const QDate &**): The desired departure day to store with the trip. Providing an invalid `QDate` effectively clears any previously set explicit departure day, causing `departureDay()` to fall back to deriving a date from `departureTime()` if possible.

## Returns
- **void**  
  No value is returned.

## Exceptions/Errors
- This method does not throw exceptions.
- It safely handles the case where the new value is equal to the existing departure day by avoiding unnecessary detachment or mutations.

## Examples
### Example 1: Specify a departure day explicitly
```cpp
BusTrip trip;
trip.setDepartureDay(QDate(2025, 4, 20));
QDate day = trip.departureDay();  // Returns 2025-04-20
```

### Example 2: Clear the explicit day to rely on departure time
```cpp
BusTrip trip;
trip.setDepartureTime(QDateTime(QDate(2025, 6, 15), QTime(9, 15)));
trip.setDepartureDay(QDate());     // Clears the explicit day
QDate day = trip.departureDay();   // Returns 2025-06-15 (derived from departureTime)
```

### Example 3: Avoid redundant updates
```cpp
BusTrip trip;
trip.setDepartureDay(QDate(2025, 9, 10));
trip.setDepartureDay(QDate(2025, 9, 10));  // No detach or overwrite occurs because the value is unchanged
```

## Notes
- The method checks the current departure day via `departureDay()` before mutating the internal data. If the provided value matches the existing value (including derived values), no action is taken.
- When a change is required, `d.detach()` is called to ensure that any shared `BusTrip` data sticks to copy-on-write expectations before `d->departureDay` is updated.
- Providing an invalid `QDate` clears the explicit departure day, allowing `departureDay()` to derive the date from `departureTime()` when possible.
- The change affects only the instance whose data was detached; other shared instances remain unaffected until they perform their own mutation.
```