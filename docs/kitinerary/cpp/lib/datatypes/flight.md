# departureDay

## `departureDay`

### Overview
`departureDay` retrieves the most accurate known departure date for a `Flight` object. It first returns any explicitly stored departure day. If that is unavailable, it falls back to the date component of the departure time or, failing that, the boarding time, provided those timestamps represent real dates (post-1970). This ensures the method provides the best obtainable departure day even when only partial timing information is available.

### Parameters
This method does not take any parameters.

### Returns
- **Type**: `QDate`  
- **Description**: The most accurate known departure date for the flight. If no valid departure-related dates are available, an invalid `QDate` is returned.

### Exceptions/Errors
This method does not throw exceptions. All return values are valid `QDate` instances; when no information is available, it returns an invalid `QDate`.

### Examples
```cpp
Flight flight;
// ... later in code
if (flight.departureDay().isValid()) {
    qDebug() << "Departure day:" << flight.departureDay().toString();
} else {
    qDebug() << "Departure day is not yet known.";
}
```

```cpp
Flight flight;
flight.setDepartureTime(QDateTime::fromString("2024-05-15T09:30:00", Qt::ISODate)); // sets departure time only
QDate knownDay = flight.departureDay(); // falls back to departureTime date (2024-05-15)
```

### Notes
- The method relies on an internal data structure (`d`) that stores optional departure, departure time, and boarding time values.
- Dates prior to 1970 are treated as transient placeholders when only a time-of-day is known; such placeholders are therefore ignored in favor of real dates (i.e., year > 1970).
- Caller code should always check `QDate::isValid()` before using the returned date to handle cases where no departure information exists yet.

# setDepartureDay

```markdown
# Flight::setDepartureDay

## Overview
`setDepartureDay` is a setter method for the `Flight` class that explicitly assigns the flight’s departure **day** (`QDate`). To avoid unnecessary deep copies in shared data scenarios, it only mutates the internal state when the new date differs from the current one. Internally, it uses Qt’s copy‑on‑write mechanism (`d.detach()`) to preserve value semantics.

---

## Parameters

| Name   | Type        | Description                                                                              |
| ------ | ----------- | ---------------------------------------------------------------------------------------- |
| value  | `const QDate &` | The new departure day to assign. If this date is the same as the currently stored one, the method does nothing. |

---

## Returns

- **Type:** `void`  
- **Description:** No return value. The flight’s internal departure day is updated (or left unchanged if the new date matches the old one).

---

## Exceptions / Errors

- This method does **not** throw exceptions.
- You can pass an invalid `QDate` (e.g. default-constructed); in that case, `departureDay()` will subsequently return an invalid `QDate`. Consumers should always verify validity with `QDate::isValid()` before using the result.

---

## Examples

### Example 1: Setting a valid departure day
```cpp
Flight flight;
QDate newDate(2024, 11, 5);

flight.setDepartureDay(newDate);
QDate day = flight.departureDay();

if (day.isValid()) {
    // day == 2024-11-05
    qDebug() << "Departure day set to:" << day.toString();
}
```

### Example 2: Clearing the departure day (invalid QDate)
```cpp
Flight flight;
flight.setDepartureDay(QDate());  // QDate() is invalid by default

QDate day = flight.departureDay();
Q_ASSERT(!day.isValid());  // departureDay() is now invalid
```

### Example 3: No-op when assigning the same date
```cpp
Flight flight;
QDate d1(2024, 12, 1);
flight.setDepartureDay(d1);

// Attempt to set the exact same value again
flight.setDepartureDay(d1);
// Internally, no detach() or data mutation happens because departureDay() == d1
```

---

## Notes

- **Conditional Update:**  
  The `if (departureDay() != value)` guard prevents unnecessary detach operations and preserves performance when the date is unchanged.

- **Copy‑On‑Write:**  
  Calling `d.detach()` ensures that if the private data is shared among multiple `Flight` instances, a deep copy is made before mutating. This preserves value semantics without penalizing read-only access.

- **Interaction with `departureTime`:**  
  This setter only affects the explicit `departureDay`. If you rely on the complementary `departureDay()` getter (which can derive a day from `departureTime` when no explicit day is set), be aware that setting an explicit day overrides any fallback derived from `departureTime`.

- **Invalid Dates:**  
  Assigning an invalid `QDate` explicitly clears any previously stored departure day. Consumers of `departureDay()` must check `QDate::isValid()` before performing date-based logic or UI rendering.
```