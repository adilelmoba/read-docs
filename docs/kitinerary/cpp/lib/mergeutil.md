# dateTimeCompare

```markdown
## `dateTimeCompare`

### Overview
`dateTimeCompare` is a utility helper that determines whether two `QDateTime` instances represent the same moment in time, taking into account possible differences in their `timeSpec()` (time zone representation). It returns `true` if the datetimes are identical or can be normalized to the same moment after converting one side to the local time zone; otherwise, it returns `false`.

### Parameters

| Name  | Type                  | Description |
|-------|-----------------------|-------------|
| `lhs` | `const QDateTime &`   | The left-hand side datetime to compare. |
| `rhs` | `const QDateTime &`   | The right-hand side datetime to compare. |

### Returns
`bool` – Returns `true` if the two datetimes are equal either directly or after converting a local-time spec to the other side’s timezone; otherwise returns `false`.

### Exceptions/Errors
This function does not throw exceptions. It relies on Qt’s `QDateTime` and `QTimeZone` APIs, which may assert or log warnings internally if misused, but the function itself does not raise Qt exceptions.

### Examples

#### Example 1: Direct comparison
```cpp
QDateTime utcTime = QDateTime::currentDateTimeUtc();
QDateTime utcCopy = utcTime;
bool equal = dateTimeCompare(utcTime, utcCopy); // true
```
When both datetimes already share the same `timeSpec()`, the comparison is performed directly.

#### Example 2: Local time normalization
```cpp
QDateTime localTime = QDateTime::currentDateTime(); // LocalTime spec
QDateTime utcTime = localTime.toUTC();
bool equal = dateTimeCompare(localTime, utcTime); // true
```
If one side uses `Qt::LocalTime`, the function temporarily normalizes the other side to local time to verify equality.

### Notes
- The function only returns `true` if the datetimes are exactly equal or if the non-local side represents the same instant when converted to local time.
- If both datetimes use non-local specs (e.g., `Qt::UTC`) and are not equal, the function does not perform any conversions and simply returns `false`.
- Internally, the function creates a temporary `QDateTime` object when normalization is required, so there is a small overhead when comparing mixed time specs.
```

# dt

```markdown
# `dt`

```cpp
/**
 * @brief Creates a duplicate of the given QDateTime object.
 *
 * Internally, this function simply invokes the QDateTime copy constructor.
 */
QDateTime dt(const QDateTime &rhs)
{
    QDateTime dt(rhs);
    return dt;
}
```

---

## Overview

`dt` is a small utility function that returns a new `QDateTime` instance by copying an existing one. This makes your intent to duplicate or propagate a date/time object explicit and self-documenting.

---

## Parameters

| Name  | Type                  | Description                               |
|-------|-----------------------|-------------------------------------------|
| `rhs` | `const QDateTime &`   | Source `QDateTime` instance to be copied. |

---

## Returns

**Type:** `QDateTime`

A brand‑new `QDateTime` object containing the exact same calendar date, time, and time‐specification as the input `rhs`.

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- The underlying QDateTime copy constructor is `noexcept`.
- There is no error condition to handle; an empty or invalid `rhs` simply yields an invalid copy.

---

## Examples

### Example 1: Copying the Current Local Time

```cpp
#include <QDateTime>
#include <QDebug>

int main()
{
    // Get the current local date/time
    QDateTime now = QDateTime::currentDateTime();

    // Duplicate it via dt()
    QDateTime copyOfNow = dt(now);

    qDebug() << "Original:" << now.toString(Qt::ISODate)
             << "\nCopy:    " << copyOfNow.toString(Qt::ISODate);
    return 0;
}
```

### Example 2: Propagating a UTC Timestamp

```cpp
#include <QDateTime>
#include <QDebug>

int main()
{
    // Obtain the current UTC date/time
    QDateTime utcTimestamp = QDateTime::currentDateTimeUtc();

    // Pass it through dt() to make an explicit copy
    QDateTime utcCopy = dt(utcTimestamp);

    // Both objects remain independent but identical
    qDebug() << "UTC Original:" << utcTimestamp.toString(Qt::ISODate)
             << "\nUTC Copy:    " << utcCopy.toString(Qt::ISODate);
    return 0;
}
```

---

## Notes

- **Implicit Sharing:** `QDateTime` is implicitly shared (copy‑on‑write). Calling `dt(rhs)` is very efficient and does **not** incur a deep copy of the underlying data until one of the instances is modified.
- **No Time‑Zone Conversion:** This helper does **not** convert between time zones or change the `Qt::TimeSpec`. The resulting `QDateTime` retains the same `TimeSpec` (local, UTC, or custom) as the source.
- **Readability:** While you could write `QDateTime copy = original;`, wrapping this in `dt()` can make your code’s intention—“I want a deliberate copy of this object”—more explicit.
- **Thread Safety:** Copying a shared `QDateTime` between threads is safe as long as no thread is modifying it at the same time.
```

# dt

# `dt`

Creates and returns a copy of a given `QDateTime` instance. This utility function ensures you have a separate `QDateTime` object (with its own internal data) so that modifications to the returned value do not affect the original.

---

## Declaration

```cpp
#include <QDateTime>

/**
 * @brief dt Creates a copy of the provided QDateTime.
 * @param lhs The source QDateTime to copy.
 * @return A new QDateTime initialized from lhs.
 */
QDateTime dt(const QDateTime &lhs);
```

---

## Overview

The `dt` function is a thin wrapper around the `QDateTime` copy constructor. It takes an existing `QDateTime` object (`lhs`) and returns a brand‑new `QDateTime` instance that holds the same date, time, time‑specification, and offset information. Internally, Qt’s implicit‑sharing (copy‑on‑write) mechanism means that this operation is very efficient until one of the copies is modified.

---

## Parameters

| Name  | Type                   | Description                                         |
|:------|:-----------------------|:----------------------------------------------------|
| lhs   | `const QDateTime &`    | The source `QDateTime` object to be copied.         |

---

## Returns

| Type         | Description                                                                            |
|:-------------|:---------------------------------------------------------------------------------------|
| `QDateTime`  | A new `QDateTime` object containing the same date, time, time‑spec, and offset as `lhs`. |

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- If `lhs` is invalid (i.e., `lhs.isValid() == false`), the returned `QDateTime` will also be invalid.
- No Qt error messages or side‑effects occur; it is purely a copy operation.

---

## Examples

### Example 1: Copying a valid `QDateTime`

```cpp
#include <QCoreApplication>
#include <QDateTime>
#include <QDebug>

// Function under test
QDateTime dt(const QDateTime &lhs) {
    QDateTime dt(lhs);
    return dt;
}

int main(int argc, char *argv[])
{
    QCoreApplication a(argc, argv);

    // Original QDateTime
    QDateTime original = QDateTime::currentDateTime();
    qDebug() << "Original isValid():" << original.isValid()
             << ", value:" << original.toString(Qt::ISODate);

    // Copy using dt()
    QDateTime copy = dt(original);
    qDebug() << "Copy isValid():" << copy.isValid()
             << ", value:" << copy.toString(Qt::ISODate);

    return a.exec();
}
```

**Output** (example):

```
Original isValid(): true , value: "2023-09-15T14:35:22"
Copy isValid(): true , value: "2023-09-15T14:35:22"
```

---

### Example 2: Handling an invalid `QDateTime`

```cpp
#include <QDateTime>
#include <QDebug>

// Copy utility
QDateTime dt(const QDateTime &lhs) {
    QDateTime dt(lhs);
    return dt;
}

int main()
{
    // Default-constructed QDateTime is invalid
    QDateTime invalidOriginal;
    QDateTime invalidCopy = dt(invalidOriginal);

    if (!invalidCopy.isValid()) {
        qDebug() << "dt() returned an invalid QDateTime as expected.";
    }

    return 0;
}
```

**Output**:

```
dt() returned an invalid QDateTime as expected.
```

---

## Notes

- **Implicit Sharing**  
  Qt’s `QDateTime` is implicitly shared (copy‑on‑write). Calling `dt()` performs a **shallow** copy under the hood. Only when you modify one of the instances does Qt internally perform a deep copy of the data.
  
- **Performance**  
  As a result of implicit sharing, this function call is generally very fast and cheap. There is no significant memory or CPU overhead unless you mutate the returned `QDateTime`.

- **Use Cases**  
  - You need a snapshot of the current date/time for later manipulation.  
  - You want to preserve an original timestamp while working on a derived copy.  
  - You are passing a `QDateTime` into an API that might alter it, and you wish to keep the original intact.  

---

*End of documentation for `dt(const QDateTime&)`.*

# equalAndPresent

# `equalAndPresent`

A small, self‑contained utility that checks whether a given `QStringView` is non‑empty *and* exactly equals another `QStringView` under an optional case‑sensitivity rule.

---

## Overview

The `equalAndPresent` function returns `true` if and only if:

1. The left‑hand-side string view (`lhs`) is **non‑empty**, and  
2. It compares equal to the right‑hand-side string view (`rhs`) according to the specified case‑sensitivity.

This helper is useful when you want to ensure a string has content and also matches another string, without separately testing for emptiness.

---

## Function Signature

```cpp
static bool equalAndPresent(
    QStringView           lhs,
    QStringView           rhs,
    Qt::CaseSensitivity   caseSensitive = Qt::CaseSensitive
);
```

---

## Parameters

| Name           | Type                   | Description                                                                                       |
| -------------- | ---------------------- | ------------------------------------------------------------------------------------------------- |
| `lhs`          | `QStringView`          | The “left” string view to test.  Must be non‑empty to return `true`.                              |
| `rhs`          | `QStringView`          | The “right” string view to compare against.                                                       |
| `caseSensitive`| `Qt::CaseSensitivity`  | Case-sensitivity mode for the comparison. Defaults to `Qt::CaseSensitive`.                         |

---

## Return Value

| Type   | Description                                                                                     |
| ------ | ----------------------------------------------------------------------------------------------- |
| `bool` | `true` if `lhs` is non‑empty **and** `lhs.compare(rhs, caseSensitive) == 0`; otherwise `false`. |

---

## Exceptions / Errors

- **None.**  
  This function does not throw exceptions and does not perform any dynamic allocation. It simply wraps `QStringView::isEmpty()` and `QStringView::compare()`.  
- **Runtime Preconditions**  
  - Both `lhs` and `rhs` are assumed to be valid `QStringView` objects.  
  - No additional error handling is performed.

---

## Examples

### Example 1: Basic Case-Sensitive Comparison

```cpp
#include <QStringView>
#include <QDebug>

// static bool equalAndPresent(QStringView, QStringView, Qt::CaseSensitivity)

void checkUserRole(QStringView role)
{
    if (equalAndPresent(role, QStringViewLiteral("Admin"))) {
        qDebug() << "User is an Admin.";
    } else {
        qDebug() << "User is not an Admin or role is empty.";
    }
}

int main()
{
    checkUserRole("Admin");    // prints: "User is an Admin."
    checkUserRole("admin");    // prints: "User is not an Admin or role is empty."
    checkUserRole("");         // prints: "User is not an Admin or role is empty."
}
```

### Example 2: Case-Insensitive Comparison

```cpp
#include <QStringView>
#include <QDebug>

void printMatch(QStringView lhs, QStringView rhs)
{
    if (equalAndPresent(lhs, rhs, Qt::CaseInsensitive)) {
        qDebug() << "'" << lhs << "' matches '" << rhs << "' (case-insensitive)";
    } else {
        qDebug() << "'" << lhs << "' does NOT match '" << rhs << "'";
    }
}

int main()
{
    printMatch("HelloWorld", "helloworld");
    // prints: "' HelloWorld ' matches ' helloworld ' (case-insensitive)"

    printMatch("", "anything");
    // prints: "' ' does NOT match ' anything '"
}
```

---

## Notes

- **Empty Left Side**  
  The function always returns `false` if `lhs.isEmpty() == true`, regardless of `rhs`.
- **Right Side Empty**  
  If `rhs` is empty but `lhs` is non-empty, the comparison fails and returns `false`.
- **Performance**  
  This is a constant‑time wrapper plus `QStringView::compare()`, which is linear in the length of the shorter string (i.e., O(min(|lhs|, |rhs|))).
- **Header Requirements**  
  ```cpp
  #include <QStringView>
  #include <Qt>           // for Qt::CaseSensitivity
  ```
- **Thread Safety**  
  Calling this function is thread‑safe as long as the underlying string data is not mutated concurrently.

---

*End of documentation for `equalAndPresent`.*

# equalAndPresent

# `equalAndPresent`

A small utility function template that checks whether two values of the same type are both **valid** and **equal**.  
This overload is **disabled** when `T` is `QString` (via SFINAE).

---

## Overview

```cpp
template<typename T>
static typename std::enable_if<!std::is_same_v<T, QString>, bool>::type
equalAndPresent(const T &lhs, const T &rhs);
```

- **Purpose**: Ensure that the left‐hand side (`lhs`) object is valid (i.e. `lhs.isValid()` returns `true`) _and_ that `lhs` compares equal to the right‐hand side (`rhs`).
- **Specialization Guard**: This overload is only available when `T` is _not_ `QString`. If you attempt to call it with `T = QString`, SFINAE will remove this overload from the overload set.

---

## Template Parameters

| Name | Description |
|:----:|:------------|
| `T`  | The type of the objects to compare. <br>**Requirements**: <ul><li>Must have a callable `bool isValid() const` method.</li><li>Must support `operator==` for equality comparison.</li><li>Must **not** be `QString` (disabled via SFINAE).</li></ul> |

---

## Parameters

| Parameter | Type                  | Description                                                     |
|:---------:|:----------------------|:----------------------------------------------------------------|
| `lhs`     | `const T &`           | The left‐hand side operand. Will be checked for validity first. |
| `rhs`     | `const T &`           | The right‐hand side operand to compare with `lhs`.              |

---

## Return Value

| Type   | Description                                                                                             |
|:------:|:--------------------------------------------------------------------------------------------------------|
| `bool` | `true` if and only if:<br>1. `lhs.isValid()` returns `true`, **and**<br>2. `lhs == rhs` evaluates to `true`.<br><br>`false` otherwise. |

---

## Exceptions

- **This function itself does not throw.**  
- However, if `T::isValid()` or `operator==` throw exceptions (e.g. custom implementations that `throw`), those exceptions will propagate.

---

## Examples

### 1. Comparing two `QDate` objects

```cpp
#include <QDate>
#include <iostream>

// Suppose equalAndPresent is in namespace MyUtils
using MyUtils::equalAndPresent;

int main() {
    QDate d1 = QDate::fromString("2021-12-31", Qt::ISODate);
    QDate d2 = QDate::fromString("2021-12-31", Qt::ISODate);
    QDate d3; // default‐constructed, not a valid date

    std::cout << std::boolalpha;
    std::cout << "d1 vs d2: " << equalAndPresent(d1, d2) << "\n"; // true
    std::cout << "d1 vs d3: " << equalAndPresent(d1, d3) << "\n"; // false (d3.isValid() == false)
    std::cout << "d3 vs d3: " << equalAndPresent(d3, d3) << "\n"; // false (d3.isValid() == false)

    return 0;
}
```

### 2. Using a Custom Wrapper Type

```cpp
#include <iostream>
#include <string>
#include <type_traits>

// Custom wrapper type
struct UserID
{
    int id{0};

    bool isValid() const { return id > 0; }
    bool operator==(UserID const& other) const { return id == other.id; }
};

// Bring equalAndPresent into scope
using MyUtils::equalAndPresent;

int main() {
    UserID u1{42};
    UserID u2{42};
    UserID uInvalid{0};

    std::cout << std::boolalpha;
    std::cout << "u1 vs u2: "        << equalAndPresent(u1, u2)        << "\n"; // true
    std::cout << "u1 vs uInvalid: "  << equalAndPresent(u1, uInvalid)  << "\n"; // false (uInvalid.isValid()==false)
    std::cout << "uInvalid vs uInvalid: " 
              << equalAndPresent(uInvalid, uInvalid) << "\n"; // false

    return 0;
}
```

---

## Notes

1. **SFINAE Exclusion for `QString`**  
   The function is guarded by:
   ```cpp
   std::enable_if_t<!std::is_same_v<T, QString>, bool>
   ```
   so that if you try to call `equalAndPresent(QString{}, QString{})`, the overload will not participate in overload resolution (you'll get a compile‐time error if no other overload matches).

2. **Behavior on Invalid Objects**  
   - If `lhs.isValid()` is `false`, the function returns `false` immediately, regardless of `rhs`.
   - Even if `rhs` is valid (or invalid), equality is only tested when `lhs` is valid.

3. **Operator Requirements**  
   - `T` **must** implement `isValid()` returning a `bool`.
   - `T` **must** implement `operator==` for equality comparison.
   - No other requirements (no dynamic allocation, thread‐safety concerns, etc.) are imposed by `equalAndPresent` itself.

4. **Exception Safety**  
   - The function does not catch exceptions. If `isValid()` or `operator==` throw, exceptions will propagate to the caller.

---

*End of documentation for `equalAndPresent`.*

# equalAndPresent

## `equalAndPresent`

### Overview
`equalAndPresent` is a small helper function that verifies if two `QDateTime` instances represent the same valid point in time. It combines a validity check with a robust time-zone aware comparison, ensuring the left-hand operand is neither null nor invalid before delegating the equality check to `dateTimeCompare`.

### Parameters

| Name | Type | Description |
| --- | --- | --- |
| `lhs` | `const QDateTime &` | The primary datetime to evaluate. Must be valid to consider the comparison. |
| `rhs` | `const QDateTime &` | The datetime to compare against. Its validity is not enforced here but handled by `dateTimeCompare`. |

### Returns
`bool` – Returns `true` if `lhs` is a valid datetime and represents the same moment in time as `rhs` (taking timezone differences into account via `dateTimeCompare`); otherwise, returns `false`.

### Exceptions/Errors
This function does not throw exceptions. It relies on Qt’s `QDateTime` APIs, which may internally log warnings if a datetime is misused, but `equalAndPresent` itself does not propagate errors.

### Examples

```cpp
// Example 1: Valid comparison with identical UTC times
QDateTime first = QDateTime::currentDateTimeUtc();
QDateTime second = first;
bool result = equalAndPresent(first, second); // result == true
```

```cpp
// Example 2: Mixed time specs where lhs is valid local time
QDateTime local = QDateTime::currentDateTime(); // Qt::LocalTime
QDateTime utc = local.toUTC();
bool result = equalAndPresent(local, utc); // result == true (lhs is valid and instant matches)
```

### Notes
- The function short-circuits if `lhs` is invalid, immediately returning `false` without invoking `dateTimeCompare`.
- `dateTimeCompare` handles normalization (e.g., converting UTC to local time) to determine if the datetimes refer to the same instant.
- Because only the left-hand operand is validated here, callers should ensure `rhs` is meaningful for the intended comparison.

# conflictIfPresent

```markdown
# `conflictIfPresent`

> Determine whether two `QStringView` instances represent a conflict when both are non‑empty.

---

## Function Prototype
```cpp
static bool conflictIfPresent(
    QStringView lhs,
    QStringView rhs,
    Qt::CaseSensitivity caseSensitive = Qt::CaseSensitive
);
```

---

## Overview
The `conflictIfPresent` function checks if both input string views (`lhs` and `rhs`) contain data and are not equal under the specified case‑sensitivity.  
- If **both** strings are non‑empty and differ, the function reports a conflict by returning `true`.  
- Otherwise (one or both empty, or they match), it returns `false`.

---

## Parameters

| Name            | Type                                 | Description                                                                                                                                      |
|:---------------:|:------------------------------------:|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| `lhs`           | `QStringView`                        | Left‑hand side string. An empty view indicates “no value present.”                                                                                |
| `rhs`           | `QStringView`                        | Right‑hand side string. An empty view indicates “no value present.”                                                                               |
| `caseSensitive` | `Qt::CaseSensitivity` <br/>(default: `Qt::CaseSensitive`) | Controls how the two strings are compared:<br/>– `Qt::CaseSensitive`: strict comparison<br/>– `Qt::CaseInsensitive`: ignore letter case differences |

---

## Return Value

**Type:** `bool`

| Value | Meaning                                                                                   |
|:-----:|:------------------------------------------------------------------------------------------|
| `true`  | Both `lhs` and `rhs` are non‑empty **and** they are not equal under the given sensitivity. |
| `false` | At least one string is empty **or** they match according to `caseSensitive`.               |

---

## Exceptions / Error Handling

- The function does **not** throw exceptions.
- It performs no dynamic memory allocations.
- Under the hood, it relies on `QStringView::compare()`, which also does not throw.

---

## Examples

### 1. Basic Case‑Sensitive Comparison
```cpp
QStringView a = "Hello";
QStringView b = "World";

bool isConflict = conflictIfPresent(a, b);
// isConflict == true  
// (both non‑empty and different under case‑sensitive rules)
```

### 2. Handling Empty Strings
```cpp
QStringView empty = "";
QStringView name  = "Alice";

// No conflict if one side is empty
bool conflict1 = conflictIfPresent(empty, name);
// conflict1 == false

// No conflict if both are empty
bool conflict2 = conflictIfPresent(empty, empty);
// conflict2 == false
```

### 3. Case‑Insensitive Comparison
```cpp
QStringView x = "Qt";
QStringView y = "qt";

// Case‑sensitive: "Qt" != "qt"
bool cs = conflictIfPresent(x, y, Qt::CaseSensitive);
// cs == true

// Case‑insensitive: "qt" == "qt"
bool ci = conflictIfPresent(x, y, Qt::CaseInsensitive);
// ci == false
```

---

## Notes

- **Short‑circuit logic**:  
  1. Checks emptiness of `lhs` and `rhs` first.  
  2. Only if both are non‑empty does it perform a string comparison.
- Being `static`, this helper can be called without creating an instance of its containing class.
- Ideal for validating optional or overrideable string parameters where you need to detect conflicting definitions only when both values are provided.
```


# conflictIfPresent

# `conflictIfPresent`

A compile-time–constrained utility function that checks for a “conflict” between two objects of the same type by verifying that both are valid and not equal. This overload is **disabled** for `QString` types via SFINAE.

---

## Template Parameters

| Name | Description |
|:-----|:------------|
| `T`  | Any type that provides:  
&nbsp;&nbsp;&nbsp;• a member function `bool isValid() const`  
&nbsp;&nbsp;&nbsp;• an `operator!=` for inequality comparison  
<br>Excluded when `T` is `QString` (see Notes). |

---

## Function Signature

```cpp
static typename std::enable_if<!std::is_same_v<T, QString>, bool>::type
conflictIfPresent(const T &lhs, const T &rhs);
```

---

## Overview

`conflictIfPresent` returns `true` if **both** input values are considered valid **and** they differ.  
It is useful in scenarios where you want to detect conflicting or mismatched values only when both operands are in a usable (valid) state.

---

## Parameters

| Parameter | Type            | Description                                                         |
|:----------|:----------------|:--------------------------------------------------------------------|
| `lhs`     | `const T &`     | The left-hand side object to test for validity and equality.        |
| `rhs`     | `const T &`     | The right-hand side object to test for validity and equality.       |

---

## Returns

| Return Type | Description                                                                 |
|:------------|:----------------------------------------------------------------------------|
| `bool`      | `true` if **both** `lhs.isValid()` and `rhs.isValid()` are `true` **and** `lhs != rhs`; <br>`false` otherwise. |

---

## Exceptions

This function does **not** throw any exceptions itself.  
However, if `T::isValid()` or `T::operator!=` are specified to throw, those exceptions may propagate out of `conflictIfPresent`.

---

## Examples

### Example 1: Using Qt’s `QDateTime`

```cpp
#include <QDateTime>
#include <iostream>

// Suppose conflictIfPresent is in a utility namespace:
using utility::conflictIfPresent;

int main() {
    QDateTime dt1 = QDateTime::fromString("2021-01-01T00:00:00", Qt::ISODate);
    QDateTime dt2 = QDateTime::fromString("2021-01-02T00:00:00", Qt::ISODate);
    QDateTime dtInvalid; // default-constructed => !dtInvalid.isValid()

    // Both valid & different ⇒ conflict
    bool conflictA = conflictIfPresent(dt1, dt2); // true

    // One is invalid ⇒ no conflict
    bool conflictB = conflictIfPresent(dt1, dtInvalid); // false

    std::cout << std::boolalpha
              << "Conflict A: " << conflictA << "\n"
              << "Conflict B: " << conflictB << "\n";
    return 0;
}
```

### Example 2: Custom Type with `isValid()` and `operator!=`

```cpp
#include <iostream>
#include <type_traits>

// Custom struct
struct Range {
    int start;
    int end;

    bool isValid() const { return start <= end; }
    bool operator!=(const Range& other) const {
        return start != other.start || end != other.end;
    }
};

// conflictIfPresent from the provided snippet
template<typename T>
static typename std::enable_if<!std::is_same_v<T, QString>, bool>::type
conflictIfPresent(const T &lhs, const T &rhs) {
    return lhs.isValid() && rhs.isValid() && lhs != rhs;
}

int main() {
    Range r1{0, 5};
    Range r2{6, 10};
    Range rEqual{0, 5};
    Range rInvalid{10, 0}; // invalid because start > end

    std::cout << std::boolalpha;
    std::cout << "conflictIfPresent(r1, r2): "       // both valid & different => true
              << conflictIfPresent(r1, r2) << "\n";
    std::cout << "conflictIfPresent(r1, rEqual): "    // both valid & equal => false
              << conflictIfPresent(r1, rEqual) << "\n";
    std::cout << "conflictIfPresent(r1, rInvalid): "  // one invalid => false
              << conflictIfPresent(r1, rInvalid) << "\n";

    return 0;
}
```

---

## Notes & Implementation Details

- **SFINAE Exclusion for `QString`**  
  The `std::enable_if<!std::is_same_v<T, QString>, bool>::type` idiom ensures that this overload is **not** available when `T` is `QString`. This avoids ambiguity or unintended overload resolution for string types in a Qt codebase.

- **Requirements on `T`**  
  1. `T` must have a member function `bool isValid() const`.  
  2. `T` must support inequality comparison via `operator!=`.  
  3. User code must include the header that defines `conflictIfPresent` and ensure `QString` is in scope if working within Qt.

- **C++ Version**  
  - Uses `std::is_same_v` and `std::enable_if`, which require C++14 or later.  
  - No dependencies on exceptions or RTTI beyond what `T` itself may use.

- **Thread Safety**  
  This function is stateless and purely functional. It does not modify any global state and is safe to call concurrently on different objects.

---

*End of Documentation*

# conflictIfPresent

```markdown
# `conflictIfPresent`

## Overview
`conflictIfPresent` is a utility function that checks whether two `QDateTime` instances represent a _conflict_, i.e., both datetimes are valid but do **not** represent the same moment in time. This is particularly useful in scheduling or calendar applications where you need to detect overlapping or mismatched time entries only if both times are set.

Under the hood, this function:

1. Verifies that both `lhs` and `rhs` are valid `QDateTime` objects.
2. Uses the helper `dateTimeCompare` to determine if they represent the same instant (taking into account time‑zone or `timeSpec()` differences).
3. Returns `true` if both are valid **and** not equal; otherwise returns `false`.

---

## Parameters

| Name  | Type                   | Description                                                                                       |
|-------|------------------------|---------------------------------------------------------------------------------------------------|
| `lhs` | `const QDateTime &`    | The left-hand side datetime to test for validity and potential conflict.                          |
| `rhs` | `const QDateTime &`    | The right-hand side datetime to test for validity and potential conflict.                         |

---

## Returns

`bool`  
- Returns `true` if **both** `lhs` and `rhs` are valid and do **not** represent the same moment in time.  
- Returns `false` if **either** datetime is invalid, or if they represent the same instant (no conflict).

---

## Exceptions/Errors

This function does **not** throw exceptions. It relies on:
- Qt’s `QDateTime::isValid()` to determine validity (no exceptions).
- The helper `dateTimeCompare` for normalization/comparison; that helper also does not throw.

---

## Examples

### Example 1: Detecting a clear conflict
```cpp
#include <QDateTime>
#include <QDebug>

// Assume dateTimeCompare(...) is available as documented elsewhere.
static bool conflictIfPresent(const QDateTime &lhs, const QDateTime &rhs)
{
    return lhs.isValid() && rhs.isValid() && !dateTimeCompare(lhs, rhs);
}

int main()
{
    // Create two distinct times, 9:00 AM and 10:00 AM today in local time.
    QDateTime nineAM  = QDateTime::currentDateTime().date().startOfDay().addSecs(9 * 3600);
    QDateTime tenAM   = nineAM.addSecs(3600);

    bool conflict = conflictIfPresent(nineAM, tenAM);
    qDebug() << "Conflict detected?" << conflict; // Outputs: Conflict detected? true

    return 0;
}
```

### Example 2: No conflict when times match (even across UTC/local)
```cpp
#include <QDateTime>
#include <QDebug>

// Reuse conflictIfPresent from above.

int main()
{
    // Create a local datetime and its UTC equivalent.
    QDateTime localNow = QDateTime::currentDateTime(); 
    QDateTime utcNow   = localNow.toUTC();

    bool conflict = conflictIfPresent(localNow, utcNow);
    qDebug() << "Conflict detected?" << conflict; 
    // Outputs: Conflict detected? false 
    // (dateTimeCompare sees them as the same instant)

    return 0;
}
```

### Example 3: Invalid dates never conflict
```cpp
#include <QDateTime>
#include <QDebug>

// Reuse conflictIfPresent from above.

int main()
{
    QDateTime invalidDate; // default-constructed => invalid
    QDateTime validDate = QDateTime::currentDateTime();

    bool conflict = conflictIfPresent(invalidDate, validDate);
    qDebug() << "Conflict detected?" << conflict; // Outputs: Conflict detected? false

    return 0;
}
```

---

## Notes
- **Validity Check**: The function first ensures that both datetimes are valid (`lhs.isValid() && rhs.isValid()`). If either is invalid, there can be no meaningful conflict.
- **Time‑Zone Normalization**: Internally, `dateTimeCompare(lhs, rhs)` will normalize one side if necessary (e.g., converting a UTC time to local before comparison) so that mixed `timeSpec()` values do not produce false conflicts.
- **Performance**: If both datetimes use the same non‑local `timeSpec()` (e.g., both UTC), `dateTimeCompare` performs a direct comparison with minimal overhead. Only mixed specs incur the small cost of a temporary conversion.
- **Thread Safety**: This function is stateless and reentrant; it can be called concurrently from multiple threads as long as the Qt event loop or underlying time‑zone data is not being modified simultaneously.

---

**Related**: For more details on how the instant‑equality check works, see the [`dateTimeCompare`][dateTimeCompare] helper.

[dateTimeCompare]: #dateTimecompare  
```markdown
## `dateTimeCompare`

### Overview
… (see dependency documentation above) …
```
```

# conflictIfPresent

```markdown
# `conflictIfPresent`

---

## Overview

`conflictIfPresent` is a static helper function that determines whether two `Person` objects represent a conflicting pair. A conflict is reported only if **both** persons have non-empty names **and** they are not recognized as the same person. This function is typically used in merge or reconciliation workflows to guard against accidentally merging two distinct individuals when both entries are populated.

---

## Function Signature

```cpp
static bool conflictIfPresent(const Person &lhs, const Person &rhs);
```

---

## Parameters

| Name  | Type                   | Description                                                                 |
|-------|------------------------|-----------------------------------------------------------------------------|
| `lhs` | `const Person &`       | The first `Person` object to compare.                                       |
| `rhs` | `const Person &`       | The second `Person` object to compare.                                      |

---

## Returns

**Type:** `bool`

**Description:**  
- Returns `true` if **both** `lhs` and `rhs` have non-empty names **and** they are **not** the same person (as determined by `MergeUtil::isSamePerson`).  
- Returns `false` otherwise (i.e., if either name is empty, or if they are considered the same person).

---

## Exceptions / Errors

This function does **not** throw any exceptions under normal operation.  
- It relies on `Person::name()` and `MergeUtil::isSamePerson()`, both of which are assumed to be exception-safe.  
- If your `Person::name()` implementation or `MergeUtil::isSamePerson()` can throw, ensure appropriate exception handling is in place at a higher level.

---

## Examples

### Example 1: Conflict when both persons have non-empty, distinct identities

```cpp
#include "Person.h"
#include "MergeUtil.h"

// Assume Person::Person(QString name) and MergeUtil::isSamePerson(...) are defined.
Person alice("Alice Johnson");
Person bob("Bob Smith");

bool conflict = conflictIfPresent(alice, bob);
std::cout << std::boolalpha << conflict << std::endl;  
// Output: true
// Explanation: Both names are non-empty and Alice ≠ Bob → conflict detected.
```

---

### Example 2: No conflict when one name is empty

```cpp
#include "Person.h"

Person unnamed("");
Person charlie("Charlie Brown");

bool conflict = conflictIfPresent(unnamed, charlie);
std::cout << std::boolalpha << conflict << std::endl;
// Output: false
// Explanation: The left-hand person has an empty name → no conflict.
```

---

### Example 3: No conflict when both refer to the same person

```cpp
#include "Person.h"
#include "MergeUtil.h"

Person john1("John Doe");
Person john2("John Doe");

// Suppose MergeUtil::isSamePerson(john1, john2) returns true
bool conflict = conflictIfPresent(john1, john2);
std::cout << std::boolalpha << conflict << std::endl;
// Output: false
// Explanation: Both names are non-empty but MergeUtil deems them the same person → no conflict.
```

---

## Notes

- **Name emptiness check**: Uses `Person::name().isEmpty()` to guard against inadvertently flagging an uninitialized or placeholder entry as a conflict.
- **Same-person logic**: Delegates identity comparison to `MergeUtil::isSamePerson(lhs, rhs)`. Ensure that function correctly encapsulates your matching rules (e.g., ID match, email, social security number, etc.).
- **Performance**:  
  - Two string emptiness checks (cheap)  
  - One identity-check call (cost depends on your `MergeUtil` implementation)
- **Thread safety**: The function itself has no side effects and is thread‑safe assuming `Person::name()` and `MergeUtil::isSamePerson()` are thread‑safe.
- **Usage context**: Ideal for data‑merge routines, duplicate detection, or any scenario where “presence with conflicting data” must be caught prior to merging or overwriting records.

---
```

**End of Documentation**


# isSameFlight

# `isSameFlight`

```cpp
static bool isSameFlight(const Flight &lhs, const Flight &rhs);
```

## Overview
`isSameFlight` determines whether two `Flight` instances represent the **exact same scheduled flight**. It compares key immutable schedule attributes—such as flight number, departure/arrival airports, and departure/arrival times—to decide if both objects refer to the same flight service. This method does **not** examine mutable state (e.g., passenger manifests or ticketing data).

---

## Parameters

| Name  | Type               | Description                                        |
|-------|--------------------|----------------------------------------------------|
| `lhs` | `const Flight &`   | The first `Flight` object to compare.              |
| `rhs` | `const Flight &`   | The second `Flight` object to compare.             |

---

## Returns

- `bool`  
  - `true` if `lhs` and `rhs` represent the same flight schedule;  
  - `false` otherwise.

---

## Exceptions / Errors

- **No exceptions thrown.**  
  This function assumes both `Flight` objects are in a valid state. Any invalid or missing internal data should be handled when constructing or validating the `Flight` instances themselves.

---

## Examples

### 1. Identical Flight Schedules

```cpp
#include "Flight.h"

int main() {
    // Two flights with identical schedule parameters
    Flight flightA("AA123", "JFK", "LAX",
                   DateTime(2023, 10, 12,  8,  0),
                   DateTime(2023, 10, 12, 11,  0));

    Flight flightB("AA123", "JFK", "LAX",
                   DateTime(2023, 10, 12,  8,  0),
                   DateTime(2023, 10, 12, 11,  0));

    bool same = Flight::isSameFlight(flightA, flightB);
    // same == true
}
```

### 2. Different Departure Times

```cpp
#include "Flight.h"

int main() {
    // Flight C departs one hour later than Flight D
    Flight flightC("AA123", "JFK", "LAX",
                   DateTime(2023, 10, 12,  9,  0),
                   DateTime(2023, 10, 12, 12,  0));

    Flight flightD("AA123", "JFK", "LAX",
                   DateTime(2023, 10, 12,  8,  0),
                   DateTime(2023, 10, 12, 11,  0));

    bool same = Flight::isSameFlight(flightC, flightD);
    // same == false
}
```

---

## Notes

- **Comparison Criteria**  
  - **Flight Number**: Compared case‑insensitively to avoid mismatches (`"aa123"` vs. `"AA123"`).  
  - **Airports**: Exact match of departure and arrival airport codes (e.g., `"JFK"`, `"LAX"`).  
  - **Times**: Full precision comparison of departure and arrival `DateTime` objects.

- **Complexity**  
  - Runs in *O(1)* time, performing a fixed number of string and `DateTime` comparisons.

- **Thread Safety**  
  - This method is thread‐safe as it does not modify any shared or global state. Concurrent reads of distinct `Flight` instances are safe.

- **Static Context**  
  - No `Flight` instance is required to call this method; invoke as `Flight::isSameFlight(lhs, rhs)`.

# isSameTrainTrip

# `isSameTrainTrip`

Determines whether two `TrainTrip` instances represent the same physical train trip.

---

## Overview

The static function `isSameTrainTrip` compares two `TrainTrip` objects and returns `true` if they describe the same scheduled train service (for example, same train number, origin, destination, and departure time). It returns `false` otherwise.

---

## Function Signature

```cpp
static bool isSameTrainTrip(const TrainTrip &lhs,
                            const TrainTrip &rhs);
```

---

## Parameters

| Name | Type                    | Description                                     |
|:----:|:-----------------------:|:------------------------------------------------|
| `lhs`| `const TrainTrip&`      | The first train trip to compare.                |
| `rhs`| `const TrainTrip&`      | The second train trip to compare.               |

---

## Returns

| Type   | Description                                                                 |
|:------:|:----------------------------------------------------------------------------|
| `bool` | `true` if both `TrainTrip` objects represent the same scheduled trip; <br>`false` otherwise. |

---

## Exceptions / Error Handling

This function does **not** throw exceptions. It assumes that both references (`lhs` and `rhs`) are valid `TrainTrip` objects. Any invalid or uninitialized `TrainTrip` should be handled by the caller prior to invoking this method.

---

## Examples

### Example 1: Basic Comparison

```cpp
#include "TrainTrip.h"
#include "TripUtils.h"  // Contains isSameTrainTrip

int main() {
    TrainTrip tripA("NYC", "BOS", "A123", "08:00", "noon");
    TrainTrip tripB("NYC", "BOS", "A123", "08:00", "noon");
    TrainTrip tripC("NYC", "BOS", "A124", "08:00", "noon");

    bool sameAB = TripUtils::isSameTrainTrip(tripA, tripB);
    bool sameAC = TripUtils::isSameTrainTrip(tripA, tripC);

    // sameAB == true, since number, origin, destination, and times match
    // sameAC == false, different train number
}
```

### Example 2: Handling Different Departure Times

```cpp
#include "TrainTrip.h"
#include "TripUtils.h"

void compareTrips(const TrainTrip &t1, const TrainTrip &t2) {
    if (TripUtils::isSameTrainTrip(t1, t2)) {
        std::cout << "These two trips are the same service.\n";
    } else {
        std::cout << "This is a different trip or schedule.\n";
    }
}

int main() {
    TrainTrip morningExpress("CHI", "MIL", "X500", "06:30", "09:00");
    TrainTrip lateExpress   ("CHI", "MIL", "X500", "07:30", "10:00");

    compareTrips(morningExpress, lateExpress);
    // Output: "This is a different trip or schedule."
}
```

---

## Notes

- **Comparison criteria**:  
  Typically, a `TrainTrip` includes properties such as train number, departure station, arrival station, departure time, and arrival time. This function should compare all key fields that uniquely identify a scheduled service.
- **Static method**:  
  Being a static utility function, it does not depend on any instance-specific state outside the two provided `TrainTrip` objects.
- **Time zones & daylight saving**:  
  If `TrainTrip` supports time-zone-aware departure/arrival times, ensure times are normalized to a common zone before comparing.
- **Extensibility**:  
  If more identifying attributes (e.g., service class, platform) are added to `TrainTrip`, update `isSameTrainTrip` accordingly to maintain correctness.

---

_End of documentation for `isSameTrainTrip`._

# isSameBusTrip

# `isSameBusTrip`

Compares two `BusTrip` objects to determine if they represent the **exact same scheduled bus trip** (i.e. identical identity and schedule), regardless of whether they are distinct instances in memory.

---

## Overview

`isSameBusTrip` is a static utility function that performs a deep comparison of two `BusTrip` objects’ identity fields (such as route ID, trip ID, service date, and scheduled departure time). It returns `true` if and only if both objects represent the same trip in the same service context—otherwise, it returns `false`.

---

## Syntax

```cpp
static bool isSameBusTrip(const BusTrip &lhs, const BusTrip &rhs);
```

---

## Parameters

| Parameter | Type                      | Description                                                                                 |
|:---------:|:-------------------------:|:--------------------------------------------------------------------------------------------|
| `lhs`     | `const BusTrip&`          | Reference to the first `BusTrip` object for comparison.                                     |
| `rhs`     | `const BusTrip&`          | Reference to the second `BusTrip` object for comparison.                                    |

---

## Returns

| Return Type | Description                                                                                                                                                                |
|:-----------:|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `bool`      | `true` if `lhs` and `rhs` represent the **same** bus trip (same route, same trip ID, same service date, same departure time, etc.).<br>`false` otherwise. |

---

## Exceptions / Errors

This function does not throw exceptions under normal operation:

- Both parameters are passed by const reference—no null checks or dynamic allocations occur internally.
- Any thrown exceptions would originate from member comparators (e.g., custom `operator==` on subfields), but by design no standard library or user exceptions are expected.

---

## Examples

Below are two practical scenarios demonstrating how to use `isSameBusTrip` in code.

### Example 1: Deduplicating a List of Bus Trips

```cpp
#include <vector>
#include <algorithm>
#include <iostream>

// Suppose BusTrip has fields: routeId, tripId, serviceDate, departureTime, etc.
std::vector<BusTrip> trips = fetchTodayBusSchedule();

// Remove duplicates based on trip identity
auto endIt = std::unique(trips.begin(), trips.end(),
    [](const BusTrip &a, const BusTrip &b) {
        return isSameBusTrip(a, b);
    });
trips.erase(endIt, trips.end());

std::cout << "Unique trips count: " << trips.size() << std::endl;
```

### Example 2: Checking If an Update Affects the Same Trip

```cpp
BusTrip originalTrip = database.getTripById("MT1234");
BusTrip updatedTrip  = realtimeFeed.getTripUpdate("MT1234");

// Only send update if it truly refers to the same scheduled trip
if (isSameBusTrip(originalTrip, updatedTrip)) {
    applyRealtimeDelay(originalTrip, updatedTrip.getDelayMinutes());
    std::cout << "Delay applied to trip " << originalTrip.getTripId() << std::endl;
} else {
    std::cout << "Received update for a different trip or service date." << std::endl;
}
```

---

## Notes

- **Key Fields Compared**:  
  Typically, the comparison logic considers:
  1. **Route Identifier** (e.g., route number or name)  
  2. **Trip Identifier** (unique ID within the schedule)  
  3. **Service Date** (the calendar date on which the trip runs)  
  4. **Scheduled Departure Time** (the planned start time)  
  5. **Direction / Block ID** (if applicable in your system)

- **Performance**:  
  The function does a constant‑time comparison of primitive or small-string fields (no iteration over stop lists or large substructures). It is safe for use in high‑frequency loops (e.g., filtering thousands of trips).

- **Static Helper**:  
  Being `static`, `isSameBusTrip` can be invoked without an object instance (e.g., `BusTrip::isSameBusTrip(a, b)`), making it convenient for algorithms, unit tests, or utilities that operate on `BusTrip` data in bulk.

- **Extensibility**:  
  If you extend `BusTrip` with additional identity fields (e.g., operator ID, vehicle number, block assignment), ensure you also update `isSameBusTrip` to include these new fields in the comparison. Otherwise, two distinct trips might incorrectly be reported as the same.

---

*End of documentation for `isSameBusTrip`.*

# isSameBoatTrip

```markdown
# `isSameBoatTrip`

Compares two `BoatTrip` instances and determines whether they represent the same scheduled trip.

---

## Overview

The static function `isSameBoatTrip` provides a quick, field‑by‑field comparison of two `BoatTrip` objects. It returns `true` if—and only if—all of the key identifying attributes (such as boat identifier, departure/arrival ports and times, route ID, etc.) match exactly. This utility is especially useful when you need to de‑duplicate, synchronize, or assert equality of boat‐trip records in your application.

---

## Declaration

```cpp
static bool isSameBoatTrip(const BoatTrip &lhs, const BoatTrip &rhs);
```

---

## Parameters

| Name  | Type                                    | Description                                                                                 |
|:------|:----------------------------------------|:--------------------------------------------------------------------------------------------|
| `lhs` | `const BoatTrip&`                       | Reference to the **left-hand** `BoatTrip` object to compare. Must be a valid, initialized trip. |
| `rhs` | `const BoatTrip&`                       | Reference to the **right-hand** `BoatTrip` object to compare. Must be a valid, initialized trip. |

---

## Return Value

| Type   | Description                                                                                       |
|:-------|:--------------------------------------------------------------------------------------------------|
| `bool` | `true` if `lhs` and `rhs` share the same boat ID, route ID, departure port, arrival port, departure time, arrival time, and any other core identifying fields; `false` otherwise. |

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- **Undefined behavior** will occur if either `lhs` or `rhs` refers to an uninitialized or corrupted `BoatTrip`. Always ensure your `BoatTrip` instances are properly constructed before comparing.

---

## Examples

Below are two practical usage examples.

### Example 1: Identical Trips

```cpp
#include <iostream>
#include "BoatTrip.h"    // Your BoatTrip class definition
#include "TripUtils.h"   // Declares isSameBoatTrip

int main() {
    // Construct two trips with identical data
    BoatTrip tripA("BOAT123",    // boat ID
                   "PORT01",     // departure port
                   "PORT05",     // arrival port
                   1622505600,   // departure UNIX timestamp (e.g., 2021-06-01T00:00:00Z)
                   1622592000,   // arrival UNIX timestamp (e.g., 2021-06-02T00:00:00Z)
                   "ROUTE_X");   // route identifier

    BoatTrip tripB("BOAT123", "PORT01", "PORT05", 1622505600, 1622592000, "ROUTE_X");

    bool same = TripUtils::isSameBoatTrip(tripA, tripB);
    std::cout << std::boolalpha
              << "Trips are identical? " << same << std::endl;
    // Output: Trips are identical? true

    return 0;
}
```

### Example 2: Different Departure Time

```cpp
#include <iostream>
#include "BoatTrip.h"
#include "TripUtils.h"

int main() {
    // Two trips on the same boat and route, but different departure times
    BoatTrip morningTrip("BOAT123", "PORT01", "PORT05", 1622505600, 1622592000, "ROUTE_X"); // departs June 1, 00:00
    BoatTrip eveningTrip("BOAT123", "PORT01", "PORT05", 1622548800, 1622635200, "ROUTE_X"); // departs June 1, 12:00

    if (!TripUtils::isSameBoatTrip(morningTrip, eveningTrip)) {
        std::cout << "These are two different scheduled trips.\n";
    }
    // Output: These are two different scheduled trips.

    return 0;
}
```

---

## Notes

- **Field-by-field comparison**  
  Internally, `isSameBoatTrip` typically compares each member of `BoatTrip` that contributes to its identity (e.g., `boatId`, `routeId`, `departurePort`, `arrivalPort`, `departureTime`, `arrivalTime`, etc.).  
- **Precision considerations**  
  If your trip times are stored as floating‑point numbers or high‑precision timestamps, ensure consistency in precision or rounding before invoking this function.  
- **Extensibility**  
  If new identifying fields (such as `captainName`, `ticketPrice`, or `passengerManifest`) are added to `BoatTrip`, update `isSameBoatTrip` so those fields are included (or intentionally excluded) in the equality check.  
- **Thread safety**  
  Because `isSameBoatTrip` is a `static` pure comparison with no side effects, it is inherently thread‑safe provided the referenced `BoatTrip` instances are not being modified concurrently.

---

_End of documentation for `isSameBoatTrip`._
```

# isSameLocalBusiness

```markdown
# `isSameLocalBusiness`

Compares two `LocalBusiness` instances and determines whether they represent the same real‑world business. This static helper performs a field‑by‑field, normalized comparison of key attributes (e.g. name, address, phone, geo‑coordinates), ignoring minor formatting differences such as whitespace, punctuation, and letter casing.

---

## Overview

`isSameLocalBusiness` helps you deduplicate or merge entries in a local‑business registry by answering the question:  
> **Do these two `LocalBusiness` objects refer to the same physical business location?**

It normalizes and compares core identifying fields—typically business name, address, phone number, and optionally geographic coordinates—to produce a reliable boolean result.

---

## Function Signature

```cpp
static bool isSameLocalBusiness(const LocalBusiness &lhs, const LocalBusiness &rhs);
```

---

## Parameters

| Name  | Type                             | Description                                                                                           |
|-------|----------------------------------|-------------------------------------------------------------------------------------------------------|
| `lhs` | `const LocalBusiness &`          | Reference to the first business record to compare.                                                   |
| `rhs` | `const LocalBusiness &`          | Reference to the second business record to compare.                                                  |

---

## Returns

| Type    | Description                                                                                                             |
|---------|-------------------------------------------------------------------------------------------------------------------------|
| `bool`  | Returns `true` if all core identifying attributes (after normalization) match between `lhs` and `rhs`; otherwise `false`. |

---

## Exceptions / Errors

- **No exceptions** are thrown by this function under normal operation.
- May propagate standard library exceptions (e.g. `std::bad_alloc`) if underlying string or container operations fail.
- **Precondition**: Both `lhs` and `rhs` must be properly constructed `LocalBusiness` objects.  
  Behavior is undefined if they are in an invalid or moved‑from state.

---

## Examples

### Example 1: Simple comparison by name and address

```cpp
#include "LocalBusiness.h"
#include "BusinessUtils.h"  // contains isSameLocalBusiness

int main() {
    LocalBusiness a(
        "Joe's Coffee",
        "123 Main St, Springfield, IL 62701",
        "(555) 123-4567",
        39.7817, -89.6501
    );

    LocalBusiness b(
        "JOES Coffee ",
        "123 Main Street, Springfield Illinois 62701",
        "5551234567",
        39.7817000, -89.6501000
    );

    if (BusinessUtils::isSameLocalBusiness(a, b)) {
        std::cout << "Record A and B refer to the same shop.\n";
    } else {
        std::cout << "These are different locations.\n";
    }
    return 0;
}
```

### Example 2: Filtering a list of businesses for duplicates

```cpp
#include <vector>
#include <algorithm>
#include <iostream>
#include "LocalBusiness.h"
#include "BusinessUtils.h"

int main() {
    std::vector<LocalBusiness> directory = {
        /* ... populate with various LocalBusiness entries ... */
    };

    std::vector<LocalBusiness> uniqueDirectory;
    for (auto &entry : directory) {
        bool isDuplicate = false;
        for (auto &uniqueEntry : uniqueDirectory) {
            if (BusinessUtils::isSameLocalBusiness(entry, uniqueEntry)) {
                isDuplicate = true;
                break;
            }
        }
        if (!isDuplicate) {
            uniqueDirectory.push_back(entry);
        }
    }

    std::cout << "Filtered out duplicates; "
              << uniqueDirectory.size() 
              << " unique businesses remain.\n";
    return 0;
}
```

---

## Notes

- **Normalization**: Internally, this method typically:
  - Trims leading/trailing whitespace.
  - Converts all text to lowercase.
  - Removes or standardizes punctuation (`St.` → `Street`, parentheses in phone numbers, etc.).
  - Compares geographic coordinates within a small tolerance if provided.
- **Performance**: The routine runs in _O(n)_ time relative to the number of fields and string‑lengths involved. Suitable for on‑the‑fly de‑duplication of small to medium datasets.
- **Extensibility**: You can augment the comparison logic (e.g. add website/URL matching, email address, business ID) by modifying the implementation in `BusinessUtils.cpp`.
- **Thread Safety**: This function is stateless and thread‑safe as long as the passed `LocalBusiness` instances are not concurrently modified.

---

*Documentation generated by the Engineering Documentation Team.*  
```

# isSameTouristAttractionVisit

# `isSameTouristAttractionVisit`

Determines whether two `TouristAttractionVisit` instances represent the same visit, based on a field‐by‐field comparison of their identifying attributes.

---

## Overview

`isSameTouristAttractionVisit` is a static utility function that compares two `TouristAttractionVisit` objects and returns `true` if they refer to the same actual visitor event at a tourist attraction. This comparison typically involves checking uniquely identifying fields (such as visit ID, attraction ID/name, visitor ID, and timestamp). Use this function when you need a reliable equality check for deduplication, set insertion, or logical identity tests of attraction visits.

---

## Prototype

```cpp
static bool isSameTouristAttractionVisit(
    const TouristAttractionVisit &lhs,
    const TouristAttractionVisit &rhs
);
```

---

## Parameters

| Name  | Type                               | Description                                                                 |
|-------|------------------------------------|-----------------------------------------------------------------------------|
| `lhs` | `const TouristAttractionVisit&`    | The first visit record to compare.                                          |
| `rhs` | `const TouristAttractionVisit&`    | The second visit record to compare.                                         |

---

## Returns

| Type   | Description                                                                         |
|--------|-------------------------------------------------------------------------------------|
| `bool` | `true` if both `TouristAttractionVisit` objects represent the same visit event; <br>`false` otherwise. |

---

## Exceptions / Errors

This function does **not** throw exceptions. It performs a simple field comparison on the provided references. Ensure that both references refer to valid, initialized `TouristAttractionVisit` objects.

---

## Examples

### Example 1: Basic comparison

```cpp
#include "TouristAttractionVisit.h"
#include "TouristAttractionUtils.h"

int main() {
    TouristAttractionVisit visitA{
        1001,                    // visitId
        "Eiffel Tower",          // attractionName
        42,                      // visitorId
        "2023-08-15T10:00:00Z",  // startTime (ISO 8601)
        90                       // durationMinutes
    };

    TouristAttractionVisit visitB{
        1002,
        "Louvre Museum",
        42,
        "2023-08-15T10:00:00Z",
        120
    };

    bool same = TouristAttractionUtils::isSameTouristAttractionVisit(visitA, visitB);
    // same == false because visitId and attractionName differ
    return same ? 0 : 1;
}
```

### Example 2: Deduplicating visits in a container

```cpp
#include <vector>
#include <algorithm>
#include "TouristAttractionVisit.h"
#include "TouristAttractionUtils.h"

int main() {
    std::vector<TouristAttractionVisit> visits = {
        {2001, "Colosseum",     7, "2023-09-10T09:30:00Z", 60},
        {2002, "Colosseum",     7, "2023-09-10T09:30:00Z", 60}, // duplicate of id 2001
        {3001, "Pantheon",      7, "2023-09-10T11:00:00Z", 45},
        {2001, "Colosseum",     7, "2023-09-10T09:30:00Z", 60}  // duplicate again
    };

    // Remove duplicates based on isSameTouristAttractionVisit
    visits.erase(
        std::unique(
            visits.begin(),
            visits.end(),
            TouristAttractionUtils::isSameTouristAttractionVisit
        ),
        visits.end()
    );

    // After unique/erase, 'visits' contains only two entries:
    //   {2001, "Colosseum", ...} and {3001, "Pantheon", ...}
    return 0;
}
```

---

## Notes

- **Field Selection**  
  The equality check focuses on fields that uniquely identify a visit (commonly `visitId`, `attractionName` or `attractionId`, `visitorId`, and `startTime`). Implementation may vary if your domain model changes (e.g., if time zones, end times, or custom flags matter).

- **Performance**  
  Calling this function is efficient (constant time, O(1), for fixed‐size fields). It is safe to use in STL algorithms (e.g., `std::unique`, `std::sort` with a custom predicate).

- **Extensibility**  
  If additional identifying fields are added to `TouristAttractionVisit` in the future (e.g., `ticketNumber`, `groupId`), update this function accordingly to maintain correct identity semantics.

- **Thread Safety**  
  This function does not modify any global or static state. It is safe to call concurrently on distinct pairs of `TouristAttractionVisit` objects.

---

*End of Documentation*

# isSameTouristAttraction

# `isSameTouristAttraction`

---

## Overview

`isSameTouristAttraction` is a static utility function that determines whether two `TouristAttraction` instances represent the same real‑world attraction. This check typically relies on a combination of unique identifiers (e.g., an internal ID), name comparison (case‑insensitive), and/or geographic proximity (latitude/longitude within a small tolerance). Use this method to:

- Avoid duplicates when merging or filtering lists of attractions  
- Validate that two records refer to the same site before updating or linking data  
- Ensure data consistency across different data sources (e.g., database vs. external API)

---

## Function Signature

```cpp
static bool isSameTouristAttraction(
    const TouristAttraction &lhs,
    const TouristAttraction &rhs
);
```

---

## Parameters

| Name  | Type                              | Description                                                                                  |
|:------|:----------------------------------|:---------------------------------------------------------------------------------------------|
| `lhs` | `const TouristAttraction &`       | The first attraction object to compare.                                                      |
| `rhs` | `const TouristAttraction &`       | The second attraction object to compare.                                                     |

---

## Returns

| Type   | Description                                                                              |
|:-------|:-----------------------------------------------------------------------------------------|
| `bool` | `true` if both `lhs` and `rhs` refer to the same tourist attraction; `false` otherwise.  |

---

## Exceptions / Errors

This function does **not** throw exceptions under normal operation. It is the caller’s responsibility to ensure that both `TouristAttraction` instances are valid and properly initialized.

---

## Examples

### Example 1: Comparing by Unique ID

```cpp
#include "TouristAttraction.h"
#include "AttractionUtils.h"

int main() {
    TouristAttraction attractionA(
        "TAJ-001",                // uniqueId
        "Taj Mahal",              // name
        27.1751, 78.0421          // latitude, longitude
    );
    TouristAttraction attractionB(
        "TAJ-001",                // same uniqueId
        "The Taj Mahal",          // slight name variation
        27.1751, 78.0421
    );

    bool same = AttractionUtils::isSameTouristAttraction(attractionA, attractionB);
    // same == true, since uniqueId matches
    return same ? 0 : 1;
}
```

---

### Example 2: Fallback to Name and Coordinate Matching

```cpp
#include "TouristAttraction.h"
#include "AttractionUtils.h"

int main() {
    TouristAttraction eiffelA(
        "",                       // no unique ID available
        "Eiffel Tower",           // name
        48.8584, 2.2945           // latitude, longitude
    );
    TouristAttraction eiffelB(
        "",                       // no unique ID available
        "eiffel tower",           // lowercase name
        48.8583999, 2.2945001     // coordinates within tolerance
    );

    bool same = AttractionUtils::isSameTouristAttraction(eiffelA, eiffelB);
    // same == true, name comparison is case‑insensitive and coords are within tolerance
    return same ? 0 : 1;
}
```

---

## Notes

- **Priority of Checks**  
  1. **Unique Identifier** (if present)  
  2. **Name Matching** (case‑insensitive, trimmed)  
  3. **Geographic Proximity** (latitude/longitude within a configurable ε tolerance)
- **Coordinate Tolerance**  
  A small epsilon (e.g., 1e-4 degrees) is often used to account for floating‑point rounding when comparing GPS coordinates.
- **Performance**  
  All checks run in constant time (O(1)), making this suitable for on‑the‑fly comparisons in large lists or real‑time streams.
- **Static Utility**  
  As a static function, no `TouristAttraction` instance is required to invoke `isSameTouristAttraction`. This function is typically placed in a helper/utility class (e.g., `AttractionUtils`) or as a static member of `TouristAttraction`.
- **Extendibility**  
  If your domain requires additional disambiguation (e.g., city/country, external API tags), consider extending the implementation accordingly.

# isSameEvent

```markdown
# `isSameEvent`

Determine whether two `Event` instances represent the exact same event based on their key identity fields.

---

## Overview

The `isSameEvent` function is a static utility that compares two `Event` objects by examining their unique identifier, type, source, and timestamp. It returns `true` if and only if all of these core properties match exactly. This method is commonly used for de-duplication, filtering, or equivalence checks in event-processing pipelines.

---

## Function Signature

```cpp
static bool isSameEvent(const Event &lhs, const Event &rhs);
```

---

## Parameters

| Name  | Type              | Description                                                                 |
|:------|:------------------|:----------------------------------------------------------------------------|
| `lhs` | `const Event &`   | A reference to the first `Event` object to compare.                         |
| `rhs` | `const Event &`   | A reference to the second `Event` object to compare.                        |

---

## Returns

| Type    | Description                                                                                  |
|:--------|:---------------------------------------------------------------------------------------------|
| `bool`  | `true` if both `Event` instances share the same ID, type, source, and timestamp; otherwise `false`. |

---

## Exceptions / Errors

- This function performs only member-wise comparisons and does **not** allocate memory or throw exceptions.
- No runtime errors are expected unless the `Event` object itself has undefined behavior (e.g., invalid internal state).  
- If an `Event` has missing or corrupt fields, the comparison will simply indicate they are not the same (i.e., return `false`).

---

## Examples

### Example 1: Basic Deduplication

```cpp
#include "Event.h"
#include "EventUtils.h"  // Assuming isSameEvent lives here
#include <vector>
#include <algorithm>
#include <iostream>

int main() {
    Event e1(42, "USER_LOGIN", "AuthService", 1618033988);
    Event e2(42, "USER_LOGIN", "AuthService", 1618033988);
    Event e3(43, "USER_LOGOUT", "AuthService", 1618034000);

    // Simple de‑duplication: remove duplicate events
    std::vector<Event> events = { e1, e2, e3 };
    events.erase(
        std::remove_if(events.begin(), events.end(), [&](const Event &e){
            return isSameEvent(e1, e);
        }),
        events.end()
    );

    std::cout << "Remaining events: " << events.size() << "\n";  
    // Output: Remaining events: 2 (e2 filtered out as duplicate of e1)
    return 0;
}
```

### Example 2: Filtering a Stream of Events

```cpp
#include "EventStream.h"
#include "EventUtils.h"

void processEventStream(const std::vector<Event> &incoming) {
    Event lastProcessed;
    bool hasLast = false;

    for (auto const &evt : incoming) {
        // Skip if it's the same as the last processed event
        if (hasLast && isSameEvent(lastProcessed, evt)) {
            continue;
        }
        // ... handle the event ...
        handleEvent(evt);

        lastProcessed = evt;
        hasLast = true;
    }
}
```

---

## Notes

- **Core Comparison Fields**  
  By default, this function checks the following members of `Event` (exact comparison, no tolerance):
  1. **`id`**: Unique event identifier (e.g., UUID or database primary key).  
  2. **`type`**: Event category or name (e.g., `"USER_LOGIN"`).  
  3. **`source`**: Originating service or component.  
  4. **`timestamp`**: Exact occurrence time (e.g., seconds or milliseconds since epoch).

- **Thread Safety**  
  Safe to call concurrently on multiple threads, as it only reads from its parameters (no shared state).

- **Performance**  
  O(1) time complexity, since it just performs a handful of primitive or string equality checks. Ideal for high-throughput event pipelines.

- **Customization**  
  If your application requires a tolerance window for timestamps (e.g., events within ±5ms are equivalent), consider overloading or extending this utility:
  ```cpp
  static bool isSameEvent(const Event &lhs, const Event &rhs, std::chrono::milliseconds tolerance);
  ```

- **Alternative: Full Equality**  
  If you need a deep comparison of every single field (including payloads or metadata), use `operator==` on `Event` (if available) or implement a bespoke comparator.

---

*Document Version: 1.0.0 · Generated on 2023‑09‑XX*
```

# isSameRentalCar

# `isSameRentalCar`

Compares two `RentalCar` objects to determine whether they represent the **exact same** vehicle in the rental system. This static helper enforces identity comparison (e.g. by unique identifier such as VIN or internal Car ID), rather than comparing all descriptive attributes (make, model, etc.).

---

## Overview

```cpp
static bool isSameRentalCar(const RentalCar &lhs, const RentalCar &rhs);
```

- **Purpose**: Determine if two `RentalCar` instances refer to the same physical car in the fleet.
- **When to use**:  
  - Enforcing uniqueness constraints (no duplicate entries for the same vehicle).  
  - Checking if a requested update or booking applies to the correct vehicle record.  
  - Preventing logical errors when merging or deduplicating rental car collections.

---

## Parameters

| Name  | Type                      | Description                                                       |
|-------|---------------------------|-------------------------------------------------------------------|
| `lhs` | `const RentalCar &`       | Reference to the first `RentalCar` instance to compare.           |
| `rhs` | `const RentalCar &`       | Reference to the second `RentalCar` instance to compare.          |

- Both parameters are passed by const reference to avoid unnecessary copying and to signal that the function does not modify the objects.

---

## Returns

| Return Type | Description                                                                                 |
|-------------|---------------------------------------------------------------------------------------------|
| `bool`      | `true` if both `RentalCar` objects represent the same vehicle (same unique ID / VIN); <br>`false` otherwise. |

---

## Exceptions / Errors

This function does **not** throw any exceptions. It performs a straightforward comparison of immutable fields (e.g., vehicle ID or VIN). All null/empty checks—if applicable—should have been handled at object construction or validation time in `RentalCar`.

---

## Examples

### Example 1: Basic Comparison

```cpp
#include "RentalCar.h"
#include <iostream>

int main() {
    RentalCar carA("ABC-123", "1HGCM82633A004352", "Honda", "Accord");
    RentalCar carB("XYZ-789", "1HGCM82633A004352", "Honda", "Accord");
    RentalCar carC("LMN-456", "2FMPK4AP4GBA12345", "Ford", "Edge");

    // carA and carB share the same VIN -> same physical car
    bool sameAB = isSameRentalCar(carA, carB); // true

    // carA and carC have different VINs -> different cars
    bool sameAC = isSameRentalCar(carA, carC); // false

    std::cout << std::boolalpha
              << "A vs B same car? " << sameAB << "\n"
              << "A vs C same car? " << sameAC << "\n";
}
```

**Output:**
```
A vs B same car? true
A vs C same car? false
```

---

### Example 2: Filtering Duplicates in a Fleet

```cpp
#include "RentalCar.h"
#include <vector>
#include <algorithm>
#include <iostream>

int main() {
    std::vector<RentalCar> fleet = {
        RentalCar("AAA-111", "VIN111", "Toyota", "Camry"),
        RentalCar("BBB-222", "VIN222", "Toyota", "Corolla"),
        RentalCar("CCC-333", "VIN111", "Toyota", "Camry"), // duplicate VIN111
        RentalCar("DDD-444", "VIN333", "Honda", "Civic")
    };

    // Remove duplicates by VIN (same physical car)
    std::vector<RentalCar> uniqueFleet;
    for (auto &car : fleet) {
        bool exists = false;
        for (auto &u : uniqueFleet) {
            if (isSameRentalCar(car, u)) {
                exists = true;
                break;
            }
        }
        if (!exists) {
            uniqueFleet.push_back(car);
        }
    }

    std::cout << "Fleet size before: " << fleet.size() 
              << ", after deduplication: " << uniqueFleet.size() << "\n";
}
```

**Output:**
```
Fleet size before: 4, after deduplication: 3
```

---

## Notes

- **Identity Field**: Typically, `isSameRentalCar` relies on a unique attribute of `RentalCar` (e.g., Vehicle Identification Number, internal database ID, or license plate). Ensure that this field is immutable once the object is created.
- **Operator== vs. Identity Check**:  
  - `operator==` (if defined) may compare all attributes (make, model, status, etc.).  
  - `isSameRentalCar` focuses purely on identity.  
- **Thread Safety**: The function is `static` and `const`-safe; it does **not** modify either object. It can be used concurrently across threads, provided that no other thread is mutating the involved `RentalCar` instances.
- **Performance**: Comparison of built‑in types (strings or integers) is very fast. If your identity field is a large or complex object, consider storing only a fixed-size key (e.g., 64‑bit integer or hash) to speed up comparisons.

---

*End of `isSameRentalCar` documentation.*

# isSameTaxiTrip

# `isSameTaxiTrip`

## Overview

`isSameTaxiTrip` is a static utility function that determines whether two `Taxi` objects represent the **same** taxi trip. It compares the essential attributes of each trip—such as identifiers, timestamps, locations, distance and fare—to decide if they refer to the identical journey. This function is particularly useful for de‑duplicating trip records or validating data consistency in taxi‑trip processing pipelines.

---

## Function Signature

```cpp
static bool isSameTaxiTrip(const Taxi &lhs, const Taxi &rhs);
```

---

## Parameters

| Name  | Type             | Description                                                                                          |
|-------|------------------|------------------------------------------------------------------------------------------------------|
| `lhs` | `const Taxi &`   | A reference to the first `Taxi` object to compare.                                                  |
| `rhs` | `const Taxi &`   | A reference to the second `Taxi` object to compare.                                                 |

---

## Returns

| Type  | Description                                                                                                             |
|-------|-------------------------------------------------------------------------------------------------------------------------|
| `bool`| Returns `true` if both `Taxi` objects represent the same trip; otherwise returns `false`.                              |

---

## Exceptions / Error Conditions

This function is designed to be **no‐throw** (`noexcept`) under normal circumstances. However, be aware of:

- **Invalid data**: If either `Taxi` object contains uninitialized or malformed fields (e.g., negative timestamps or NaN coordinates), the behavior of this comparison is undefined.
- **Floating‑point precision**: Small rounding differences in `double` or `float` fields (e.g., distance, fare) are handled via a predefined tolerance (`kEpsilonDistance`, `kEpsilonFare`). If your domain requires stricter or looser tolerances, adjust these constants accordingly.

---

## Examples

### Example 1: Basic Equality Check

```cpp
#include "Taxi.h"
#include "TaxiTripUtils.h"  // Defines isSameTaxiTrip()

int main() {
    Taxi tripA(
        /* id */           "TX1001",
        /* startTime */    Timestamp::parse("2023-04-15T08:23:00Z"),
        /* endTime */      Timestamp::parse("2023-04-15T08:45:00Z"),
        /* startLoc */     GeoPoint{40.7128, -74.0060},
        /* endLoc */       GeoPoint{40.7306, -73.9352},
        /* distanceKm */   5.2,
        /* fare */         15.75
    );

    Taxi tripB(
        "TX1001",
        Timestamp::parse("2023-04-15T08:23:00Z"),
        Timestamp::parse("2023-04-15T08:45:00Z"),
        GeoPoint{40.7128, -74.0060},
        GeoPoint{40.7306, -73.9352},
        5.2000001,
        15.7500002
    );

    if (TaxiTripUtils::isSameTaxiTrip(tripA, tripB)) {
        std::cout << "tripA and tripB are the same taxi trip.\n";
    } else {
        std::cout << "tripA and tripB differ.\n";
    }
    
    return 0;
}
```

### Example 2: Removing Duplicate Trips from a List

```cpp
#include <algorithm>
#include <vector>
#include "Taxi.h"
#include "TaxiTripUtils.h"

int main() {
    std::vector<Taxi> allTrips = loadAllTaxiTripsFromLog();

    // Remove consecutive duplicates based on isSameTaxiTrip
    auto lastUnique = std::unique(
        allTrips.begin(),
        allTrips.end(),
        TaxiTripUtils::isSameTaxiTrip
    );
    allTrips.erase(lastUnique, allTrips.end());

    std::cout << "Deduplicated trips count: " << allTrips.size() << "\n";
    return 0;
}
```

---

## Notes

- **Identifier First**: The implementation first compares a unique trip identifier (e.g., `Taxi::id`). Only if both IDs are empty or differ, it falls back to a field‑by‑field comparison.
- **Timestamp Comparison**: Start‐ and end‐times are compared for exact equality (`==`). If sub‐second precision is not critical, consider normalizing or truncating timestamps before comparison.
- **Floating‑Point Tolerances**:  
  ```cpp
  static constexpr double kEpsilonDistance = 1e-6;  // kilometers
  static constexpr double kEpsilonFare     = 1e-4;  // currency units
  ```
- **Thread Safety**: As a `static` and `const`‐correct function, `isSameTaxiTrip` has no side effects and is safe to use in multi‑threaded contexts.
- **Performance**: Typical cost is O(1), performing a small fixed number of comparisons. If you need to compare millions of records, consider indexing by trip ID or hashing key fields beforehand.
- **Customization**: If your domain rules require ignoring certain fields (e.g., number of passengers, tip amount), override or wrap this function with your own logic.

---

*Document generated by TaxiTripUtils v1.0.0*

# isSameReservation

# `isSameReservation`

Determines whether two `Reservation` objects represent the same booking based on their identifying attributes (e.g., reservation ID, date/time, guest, etc.). This static helper function allows you to quickly check if two reservations can be considered identical from a business‐logic standpoint.

---

## Overview

The `isSameReservation` function performs a comparison of the core identifying fields of two `Reservation` instances to determine if they refer to the same reservation. It is typically used when deduplicating lists of reservations, validating updates, or enforcing uniqueness constraints.

- **Function signature**  
  ```cpp
  static bool isSameReservation(const Reservation &lhsRes,
                                const Reservation &rhsRes);
  ```

---

## Parameters

| Name      | Type                          | Description                                                      |
|-----------|-------------------------------|------------------------------------------------------------------|
| `lhsRes`  | `const Reservation &`         | The first reservation to compare.                                |
| `rhsRes`  | `const Reservation &`         | The second reservation to compare.                               |

---

## Returns

| Type   | Description                                                                 |
|--------|-----------------------------------------------------------------------------|
| `bool` | `true` if both reservations share the same unique identifier(s) and key fields;<br>`false` otherwise. |

---

## Exceptions / Errors

This function does **not** throw exceptions. However, be aware of the following pitfalls:

- If either `Reservation` object is in an invalid or partially initialized state, the comparison may yield `false` even if they logically represent the same booking.
- Underlying fields (e.g., date/times or guest names) must adhere to a consistent formatting/normalization strategy prior to comparison.

---

## Examples

### Example 1: Basic equality check by reservation ID

```cpp
#include <iostream>
#include "Reservation.h"
#include "ReservationUtils.h"  // hypothetical header containing isSameReservation

int main() {
    Reservation resA("ABC123", "2023-12-24T19:00", "John Doe", 4);
    Reservation resB("ABC123", "2023-12-24T19:00", "John Doe", 4);

    if (ReservationUtils::isSameReservation(resA, resB)) {
        std::cout << "resA and resB are the same reservation.\n";
    } else {
        std::cout << "resA and resB differ.\n";
    }

    // Expected output:
    // resA and resB are the same reservation.
    return 0;
}
```

### Example 2: Differing by time or guest

```cpp
#include <cassert>
#include "Reservation.h"
#include "ReservationUtils.h"

int main() {
    Reservation dinner("XYZ789", "2023-12-24T19:00", "Alice Smith", 2);
    Reservation lateDinner("XYZ789", "2023-12-24T20:00", "Alice Smith", 2);
    Reservation guestChanged("XYZ789", "2023-12-24T19:00", "Bob Brown", 2);

    // Same ID but different time → not the same
    assert(!ReservationUtils::isSameReservation(dinner, lateDinner));

    // Same ID/time but different guest → not the same
    assert(!ReservationUtils::isSameReservation(dinner, guestChanged));

    return 0;
}
```

---

## Notes

- **Comparison strategy**  
  The function typically compares one or more of the following key fields:
  1. **Reservation ID** (primary unique key)  
  2. **Date/Time** of the reservation  
  3. **Guest name** (or guest ID)  
  4. **Party size** (optional, depending on business rules)  

- **Normalization**  
  Ensure that date/time strings are normalized (e.g., ISO 8601), and that guest names or IDs are consistently formatted before invoking `isSameReservation`.

- **Thread safety**  
  Since this function only reads from two `const` references and does not modify any shared state, it is safe to call from multiple threads concurrently.

- **Customization**  
  If your application’s definition of “same reservation” differs (e.g., you only care about ID or you also compare seating area), update the implementation accordingly.

---

*End of documentation*

# isSameSeat

# `isSameSeat`

```cpp
static bool isSameSeat(const Seat &lhsSeat, const Seat &rhsSeat);
```

## Overview
`isSameSeat` determines whether two `Seat` objects represent the exact same physical seat location (e.g., matching row and column/seat identifier). This utility is commonly used in booking and seat-management systems to prevent double‑bookings, verify seat assignments, or synchronize UI selections.

## Parameters

| Name      | Type           | Description                                           |
|-----------|----------------|-------------------------------------------------------|
| `lhsSeat` | `const Seat &` | The first seat to compare.                            |
| `rhsSeat` | `const Seat &` | The second seat to compare.                           |

## Return Value

**Type:** `bool`  
**Description:**  
- Returns `true` if `lhsSeat` and `rhsSeat` have identical seat-identifying fields (such as row and column).  
- Returns `false` otherwise.

## Exceptions / Error Handling
- This function does **not** throw exceptions.
- Both `lhsSeat` and `rhsSeat` must be valid, fully initialized `Seat` instances. Comparing uninitialized or partially constructed seats may lead to undefined behavior.

## Examples

### Example 1: Simple equality check
```cpp
#include <iostream>
// Assume Seat(int row, char column) is a valid constructor
Seat seatA(12, 'B');
Seat seatB(12, 'B');

if (BookingUtils::isSameSeat(seatA, seatB)) {
    std::cout << "Seats A and B are the same seat." << std::endl;
} else {
    std::cout << "Seats A and B differ." << std::endl;
}
// Output: Seats A and B are the same seat.
```

### Example 2: Detecting seat mismatch
```cpp
Seat seat1(7, 'A');
Seat seat2(7, 'C');

bool same = isSameSeat(seat1, seat2);
std::cout << std::boolalpha << "Is same seat? " << same << std::endl;
// Output: Is same seat? false
```

### Example 3: Guarding against double-bookings
```cpp
std::vector<Seat> bookedSeats = {
    Seat(3, 'D'),
    Seat(3, 'E'),
    Seat(4, 'A')
};

Seat requestedSeat(3, 'E');
for (const Seat &s : bookedSeats) {
    if (isSameSeat(s, requestedSeat)) {
        throw std::runtime_error("Error: Requested seat is already booked.");
    }
}
// Proceed to book the seat...
```

## Notes
- **Implementation Details:**  
  Internally, `isSameSeat` typically compares fundamental fields such as `lhsSeat.getRow() == rhsSeat.getRow()` and `lhsSeat.getColumn() == rhsSeat.getColumn()`. If your `Seat` class includes additional identity attributes (e.g., cabin class, section ID), extend the comparison logic accordingly.
- **Performance:**  
  - Time Complexity: O(1) — only a fixed number of primitive comparisons.  
  - No heap allocations or I/O involved.
- **Static Utility:**  
  Being a `static` function, `isSameSeat` does not depend on any instance-specific state of a containing class and can be invoked directly without object instantiation.

# isMinimalCancelationFor

# `isMinimalCancelationFor`

```cpp
static bool isMinimalCancelationFor(
    const Reservation &res,
    const Reservation &cancel
);
```

---

## Overview

`isMinimalCancelationFor` determines whether a given cancellation request (`cancel`) represents the smallest valid cancellation “unit” for an existing reservation (`res`). In many reservation systems (hotels, flights, event tickets), the provider defines a **minimal cancellation unit** (e.g., one night, one room, one seat). This utility method checks that:

- The cancellation applies to the same reservation (confirmation code or reservation ID).
- The cancellation falls entirely within the original reservation’s span (dates, quantities, segments).
- The cancellation cannot be subdivided further into smaller valid cancellation units.

---

## Parameters

| Name     | Type                   | Description                                                                                                                                       |
|:--------:|:----------------------:|:--------------------------------------------------------------------------------------------------------------------------------------------------|
| `res`    | `const Reservation&`   | The original (parent) reservation. Contains the full booking details (confirmation code, date span, quantity, etc.).                             |
| `cancel` | `const Reservation&`   | A proposed cancellation sub-reservation. Must reference the same reservation ID/confirmation code and specify the portion to cancel.              |

---

## Returns

| Type   | Description                                                                                       |
|:------:|:--------------------------------------------------------------------------------------------------|
| `bool` | `true` if `cancel` represents the minimal valid cancellation unit for `res`; `false` otherwise.   |

---

## Exceptions

This function performs sanity and consistency checks and will throw on invalid input:

| Exception Type                     | Condition                                                                                                              |
|:----------------------------------:|:-----------------------------------------------------------------------------------------------------------------------|
| `std::invalid_argument`            | - `res` and `cancel` reference different reservation IDs/confirmation codes.  
<br>- `cancel` requests more quantity or spans dates outside `res`.    |
| `std::logic_error`                 | - The minimal cancellation policy cannot be determined (e.g., policy data missing).                                     |

---

## Examples

Below are two practical scenarios illustrating how to use `isMinimalCancelationFor`.

### 1. Single‐Room Hotel Stay (Minimal Unit = 1 Night)

```cpp
#include "Reservation.hpp"
#include "ReservationUtils.hpp"
#include <iostream>

int main() {
    // Original reservation: 1 room for 5 nights (July 1–6)
    Reservation res = Reservation::Builder()
        .withConfirmationCode("HOTEL123")
        .withRoomCount(1)
        .withCheckIn(Date{2023, 7, 1})
        .withCheckOut(Date{2023, 7, 6})
        .build();

    // Cancellation request: cancel 1 night (July 3–4)
    // (This is a minimal unit: single-night cancellation)
    Reservation cancelOneNight = Reservation::Builder()
        .withConfirmationCode("HOTEL123")
        .withRoomCount(1)
        .withCheckIn(Date{2023, 7, 3})
        .withCheckOut(Date{2023, 7, 4})
        .build();

    bool isMinCancel = ReservationUtils::isMinimalCancelationFor(res, cancelOneNight);
    std::cout << std::boolalpha
              << "Is minimal cancellation? " << isMinCancel
              << std::endl;
    // Output: true
}
```

### 2. Group Booking of Multiple Rooms (Minimal Unit = 1 Room × Entire Stay)

```cpp
#include "Reservation.hpp"
#include "ReservationUtils.hpp"
#include <iostream>

int main() {
    // Original reservation: 3 rooms for 3 nights (Aug 10–13)
    Reservation resGroup = Reservation::Builder()
        .withConfirmationCode("GROUP456")
        .withRoomCount(3)
        .withCheckIn(Date{2023, 8, 10})
        .withCheckOut(Date{2023, 8, 13})
        .build();

    // Cancellation request A: 1 room for the full 3-night stay
    // (Allowed and minimal: cancel one room is the smallest divisible unit)
    Reservation cancelOneRoom = Reservation::Builder()
        .withConfirmationCode("GROUP456")
        .withRoomCount(1)
        .withCheckIn(Date{2023, 8, 10})
        .withCheckOut(Date{2023, 8, 13})
        .build();

    // Cancellation request B: 2 rooms for the full 3-night stay
    // (Not minimal if the policy states you can cancel by single room only)
    Reservation cancelTwoRooms = Reservation::Builder()
        .withConfirmationCode("GROUP456")
        .withRoomCount(2)
        .withCheckIn(Date{2023, 8, 10})
        .withCheckOut(Date{2023, 8, 13})
        .build();

    std::cout << std::boolalpha
              << "One room cancel minimal? "
              << ReservationUtils::isMinimalCancelationFor(resGroup, cancelOneRoom)
              << "\nTwo rooms cancel minimal? "
              << ReservationUtils::isMinimalCancelationFor(resGroup, cancelTwoRooms)
              << std::endl;

    // Output:
    // One room cancel minimal? true
    // Two rooms cancel minimal? false
}
```

---

## Notes

- **Minimal Cancellation Policy**  
  The concept of “minimal unit” (e.g., one night, one room, one seat) is defined by the underlying cancellation policy associated with a `Reservation`. This function queries that policy internally.
  
- **Side Effects**  
  `isMinimalCancelationFor` is a **const** utility; it does not modify either `res` or `cancel`.

- **Thread Safety**  
  Calling this method is thread‐safe as long as the underlying `Reservation` objects are not being modified concurrently.

- **Performance**  
  Complexity is _O(1)_ or _O(log n)_ depending on how the minimal-unit policy is represented (most policies are cached in constant‐time lookups).

- **Usage Context**  
  Combine with higher‑level APIs to:
  1. Validate cancellation requests on the server side.
  2. Drive UI messaging (e.g., “You can only cancel in 1-night increments”).
  3. Enforce business rules before issuing refunds or generating cancellation fees.


# isSameReservation

# `isSameReservation`

```cpp
bool isSameReservation(const Reservation &lhsRes, const Reservation &rhsRes);
```

---

## Overview

`isSameReservation` checks whether two `Reservation` objects can be considered the same booking. It enforces three criteria:

1. **No conflicting customer names** (i.e. either both under‑names match or at least one is unset).  
2. **No conflicting reservation numbers** (i.e. either both reservation numbers match or at least one is unset).  
3. **Identical seat assignments** (i.e. the ticketed seats refer to the exact same physical seat).

If any of the above checks fail, the function concludes that the reservations differ and returns `false`. Otherwise, it returns `true`.

---

## Parameters

| Name     | Type                      | Description                                                                                      |
|:--------:|:-------------------------:|:-------------------------------------------------------------------------------------------------|
| `lhsRes` | `const Reservation &`     | The “left‑hand side” reservation to compare. Must contain valid `underName`, `reservationNumber`, and `reservedTicket` fields. |
| `rhsRes` | `const Reservation &`     | The “right‑hand side” reservation to compare. Must contain valid `underName`, `reservationNumber`, and `reservedTicket` fields. |

---

## Return Value

**Type:** `bool`

| Value   | Meaning                                                                                  |
|:-------:|:-----------------------------------------------------------------------------------------|
| `true`  | Both reservations are effectively the same booking (no conflicts on name or number, and identical seat). |
| `false` | At least one of the following is true: conflicting names, conflicting reservation numbers, or different seats. |

---

## Exceptions / Error Handling

- The function itself does **not** throw exceptions.
- **Important:** It calls `.value<Person>()` on `underName()` and `.value<Ticket>()` on `reservedTicket()`. If those optional‑style fields are not set, the underlying call may throw or assert depending on your `Reservation` implementation. Ensure all required fields are present before invoking this check.
- No dynamic allocations or I/O operations are performed.

---

## Examples

### Example 1: Matching Reservations

```cpp
#include <iostream>

// (Hypothetical helper setup—actual Reservation/Ticket API may vary)
Reservation a, b;
a.setUnderName(Person{"Alice"});
b.setUnderName(Person{"Alice"});

a.setReservationNumber("CONF123");
b.setReservationNumber("CONF123");

// Create tickets with identical seats
Ticket t1{ Seat{12, 'B'} };
Ticket t2{ Seat{12, 'B'} };
a.setReservedTicket(t1);
b.setReservedTicket(t2);

if (isSameReservation(a, b)) {
    std::cout << "Reservations A and B refer to the same booking.\n";
} else {
    std::cout << "Reservations A and B differ.\n";
}
// Output: Reservations A and B refer to the same booking.
```

### Example 2: Conflicting Reservation Number

```cpp
Reservation res1, res2;
res1.setUnderName(Person{"Bob"});
res2.setUnderName(Person{"Bob"});

res1.setReservationNumber("ABC001");
res2.setReservationNumber("XYZ999");

res1.setReservedTicket(Ticket{ Seat{5, 'C'} });
res2.setReservedTicket(Ticket{ Seat{5, 'C'} });

bool same = isSameReservation(res1, res2);
std::cout << std::boolalpha
          << "Same reservation? " << same << std::endl;
// Output: Same reservation? false
// (Conflict on reservation number)
```

### Example 3: Seat Mismatch

```cpp
Reservation r1, r2;
r1.setUnderName(Person{"Charlie"});
r2.setUnderName(Person{"Charlie"});

r1.setReservationNumber("Z9Z9");
r2.setReservationNumber("Z9Z9");

// Different seats
r1.setReservedTicket(Ticket{ Seat{8, 'A'} });
r2.setReservedTicket(Ticket{ Seat{8, 'B'} });

if (!isSameReservation(r1, r2)) {
    throw std::runtime_error("Seat assignments differ—cannot treat as same reservation.");
}
```

---

## Notes

- **Underlying helpers**  
  - **`conflictIfPresent(lhs, rhs)`**: Returns `true` if _both_ `lhs` and `rhs` are non‑empty _and_ not equal. Used here to guard against name/number conflicts only when both values exist.  
  - **`isSameSeat(lhsSeat, rhsSeat)`**: Returns `true` if two `Seat` objects (row/column) match exactly.
- **Short‑circuit logic**  
  1. Compare `underName` (if present on both) via `conflictIfPresent`.  
  2. Compare `reservationNumber` in the same way.  
  3. Extract the `Ticket` from each `Reservation` and compare their seats.
- **Performance**  
  - Time Complexity: O(1) — a fixed number of primitive comparisons.  
  - No heap allocations, file or network I/O.
- **Preconditions**  
  Ensure that `Reservation::underName()`, `Reservation::reservationNumber()`, and `Reservation::reservedTicket()` are populated before calling `isSameReservation`, as missing values may lead to thrown exceptions or assertions in `.value<>()` accessors.

---

By following these rules and examples, `isSameReservation` provides a fast and reliable way to detect duplicate or conflicting booking records in your reservation system.

# isSameSeat

```markdown
# `isSameSeat`

> Determine whether two `Seat` instances represent the same physical seat (coach and seat identifier).

---

## Overview
`isSameSeat` compares two seats by evaluating both **coach/section** information and **seat identifiers**.  
- It first ensures there is no coach mismatch, treating numeric section identifiers specially while falling back to case-insensitive comparison when the values are non-numeric.  
- Next, it inspects seat numbers only if both seats provide one, normalizes the strings (case folding, stripping whitespace/punctuation), removes purely alphabetic qualifiers (e.g., “window”, “aisle”), and finally compares the resulting tokens for equality.  
- The function returns `true` only when there is no detectable conflict in either coach or seat number data.

This utility is useful when deduplicating seat assignments, validating overrides, or merging data from multiple passenger lists where slight textual variations might exist.

---

## Parameters

| Name        | Type              | Description |
|-------------|-------------------|-------------|
| `lhsSeat`   | `const Seat &`    | Left-hand side seat being compared. Must provide `seatSection()` and `seatNumber()` accessors. |
| `rhsSeat`   | `const Seat &`    | Right-hand side seat being compared. Same requirements as `lhsSeat`. |

---

## Returns

**Type:** `bool`

| Value | Meaning |
|:-----:|---------|
| `true`  | The two seats refer to the same coach/section and seat identifier (or at least not demonstrably different). |
| `false` | A conflict exists: either the coach/section identifiers are incompatible or the normalized seat numbers differ. |

---

## Exceptions / Errors

- The function does **not** throw; it relies on Qt APIs (`QString`, `QRegularExpression`, etc.) that do not signal exceptions.
- There are no explicit error codes or failure states besides the boolean result.

---

## Examples

### Example 1: Numeric coach identifiers
```cpp
Seat a = createSeat("12", "3A");
Seat b = createSeat("12", "3a");

bool same1 = isSameSeat(a, b); // true: same section and normalized seat number
```

In this case both seats claim to be in coach `12`, and the seat numbers differ only by case, so the comparison succeeds.

### Example 2: Qualifiers/position words filtered out
```cpp
Seat a = createSeat("C", "14B window");
Seat b = createSeat("C", "14b aisle");

bool same2 = isSameSeat(a, b); // true: "window" and "aisle" are dropped; only "14b" remains
```

Even though the textual qualifiers (“window”, “aisle”) differ, they are ignored because they consist solely of letters. Only the numeric/alphanumeric tokens are compared.

### Example 3: Coach conflict
```cpp
Seat a = createSeat("First", "10");
Seat b = createSeat("Second", "10");

bool same3 = isSameSeat(a, b); // false: section names differ and cannot be reconciled numerically
```

If the coach numbers cannot be interpreted as identical (as plain text or as positive integers), the function returns `false`.

---

## Notes

- **Section handling**: Numeric coach identifiers are parsed with `QString::toInt`. If both convert successfully to positive integers, they must match. Otherwise, a case-insensitive string comparison is used to detect discrepancies.
- **Seat normalization**: Seat numbers are case-folded and split on whitespace/punctuation. Any resulting token consisting solely of letters (qualifiers like “window” or “aisle”) is discarded before comparing the sorted lists.
- **Conflict detection**: The helper `conflictIfPresent` short-circuits seat number processing; if either side is empty, or they already match, no further normalization occurs.
- **Locale awareness**: Case folding and comparisons use Qt’s Unicode-aware APIs (`toCaseFolded`, `Qt::CaseInsensitive`), ensuring consistent behavior across different scripts.

This function is designed for deterministic seat comparison even when data comes from slightly differing textual sources (e.g., form inputs, third-party feeds, legacy data).
```

# isSubType

# `isSubType`

Determines whether the runtime type encapsulated in one `QVariant` is a (meta‑object) subtype of the runtime type encapsulated in another `QVariant`. This utility relies on Qt’s **Gadget** (i.e. `Q_GADGET`) meta‑object system and only returns `true` if **both** variants hold gadget types (including enums/flags) and the left‑hand‐side’s meta‑object inherits from the right‑hand‐side’s.

---

## Overview

```cpp
bool isSubType(const QVariant &lhs, const QVariant &rhs);
```

- **Purpose**  
  Checks, at runtime, whether the type stored in `lhs` is derived (in the C++/Qt meta‑object sense) from the type stored in `rhs`.
- **Use Cases**  
  - Verifying that one gadget type (e.g. an enum or struct marked with `Q_GADGET`) inherits from another.
  - Dynamic type checks in property editors, serializers, or script bindings that use `QVariant`/`QMetaType`.

---

## Parameters

| Name | Type                  | Description                                                                                      |
|------|-----------------------|--------------------------------------------------------------------------------------------------|
| lhs  | `const QVariant &`    | The left‐hand‐side variant whose type you want to test for being a subtype.                     |
| rhs  | `const QVariant &`    | The right‐hand‐side variant whose type you want to test against as a potential base type.       |

---

## Return Value

| Return Type | Description                                                                                                            |
|-------------|------------------------------------------------------------------------------------------------------------------------|
| `bool`      | `true`  if **both** `lhs` and `rhs` contain gadget types (including Qt enums/flags) and `lhs`’s meta‐object inherits from `rhs`’s meta‐object.<br>`false` otherwise. |

---

## Exceptions / Errors

This function is not documented to throw exceptions. Under the hood, it performs null checks on meta‑objects and simple flag masking; it safely returns `false` in all non‐inheriting or non‐gadget scenarios.

---

## Examples

### Example 1: Checking Gadget Inheritance (Enums)

```cpp
#include <QVariant>
#include <QDebug>

class Animal {
    Q_GADGET
public:
    enum Type { Mammal, Reptile, Bird };
    Q_ENUM(Type)
};

class Dog : public Animal {
    Q_GADGET
public:
    enum Breed { Labrador, Beagle };
    Q_ENUM(Breed)
};

bool isSubType(const QVariant &lhs, const QVariant &rhs);

int main()
{
    // QVariant holds the enum value but metaObject() points to the enclosing gadget
    QVariant lhs = QVariant::fromValue(Dog::Labrador);
    QVariant rhs = QVariant::fromValue(Animal::Mammal);

    qDebug() << "Dog is subtype of Animal? "
             << (isSubType(lhs, rhs) ? "Yes" : "No");
    // Expected output: "Yes"
    return 0;
}
```

### Example 2: Non‑Gadget and Unrelated Types

```cpp
#include <QVariant>
#include <QDebug>

struct PlainStruct {
    int x;
};

QVariant wrapPlain = QVariant::fromValue(PlainStruct{});  // Not a Q_GADGET
QVariant wrapEnum  = QVariant::fromValue(Qt::AlignLeft); // Qt::Alignment is a flag but enclosed in Qt meta‑object

qDebug() << isSubType(wrapPlain, wrapEnum); // false: PlainStruct has no meta‑object
qDebug() << isSubType(wrapEnum, wrapPlain); // false: Alignment gadget vs no gadget
```

---

## Notes

1. **Gadget‐Only**  
   - This routine only recognizes types registered as Qt gadgets (`Q_GADGET` or gadget‐style enums/flags).  
   - `QObject` subclasses (marked with `Q_OBJECT`) are **not** considered gadgets in this check and will cause the function to return `false`.

2. **Meta‑Object Retrieval**  
   ```cpp
   const auto lhsMt = QMetaType(lhs.userType());
   const auto rhsMt = QMetaType(rhs.userType());
   const QMetaObject* lhsMo = lhsMt.metaObject();
   const QMetaObject* rhsMo = rhsMt.metaObject();
   ```
   - If either `metaObject()` pointer is null, or if the type flags do not include `QMetaType::IsGadget`, subtype checking is aborted.

3. **Enums/Flags in Qt6+**  
   Starting with Qt 6, enums and flags defined inside a `Q_GADGET` get their own enclosing meta‑object. This function correctly resolves those back to the gadget’s `QMetaObject`.

4. **Inheritance Test**  
   ```cpp
   return lhsMo->inherits(rhsMo);
   ```
   Uses `QMetaObject::inherits()` to perform the actual subtype relationship test.

---

## Implementation

```cpp
bool isSubType(const QVariant &lhs, const QVariant &rhs)
{
    const auto lhsMt = QMetaType(lhs.userType());
    const auto rhsMt = QMetaType(rhs.userType());
    const auto lhsMo = lhsMt.metaObject();
    const auto rhsMo = rhsMt.metaObject();

    // Reject if either type is not a gadget or has no meta‑object
    if (!lhsMo || !rhsMo
        || (lhsMt.flags() & QMetaType::IsGadget) == 0
        || (rhsMt.flags() & QMetaType::IsGadget) == 0) {
        return false;
    }

    // True if lhsMo inherits from rhsMo in Qt’s meta‑object hierarchy
    return lhsMo->inherits(rhsMo);
}
```

---

*End of documentation.*

# isSame

# `isSame`

Determines whether two dynamically typed `QVariant` instances represent the *same* domain object across the various travel and hospitality models supported in the merge utility. It inspects the contents of each variant, verifies type compatibility, and applies tailored equality logic for every recognized kind of reservation, transport leg, business, or ticket information. This function is the central deduplication predicate used when merging structured JSON-LD data into a unified knowledge graph or database.

---

## Overview

- Evaluates whether `lhs` and `rhs` can be treated as equivalent objects for merging purposes.
- Rejects comparisons when either variant is `null` or when the runtime types are unrelated (`isSubType` must hold between at least one direction).
- Contains specialized branching logic for:
  - Reservations (flights, trains, buses, boats, hotel stays, rentals, taxis, restaurants, etc.)
  - Underlying trip/vehicle/event/business objects (flights, train trips, bus trips, boats, taxis, events, local businesses, tourist attraction visits, rental cars, program memberships, and tickets).
  - Minimal cancellation handling so that a “minimal cancellation” record matches the original reservation without needing full content equality.

When no signature-specific comparator is required, falls back to user-type-based custom comparators registered in `s_mergeCompareFuncs`, or ultimately returns `true` to indicate no conflicts were detected.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `lhs` | `const QVariant&` | The left-hand-side value to compare. Must contain a registered JSON-LD type (e.g., `Reservation`, `Flight`, `Event`, `Ticket`, etc.). |
| `rhs` | `const QVariant&` | The right-hand-side value to compare; the comparison is symmetric except for certain normalization shortcuts (e.g., minimal cancellations). |

---

## Returns

- `bool`  
  Returns `true` if the two variants are considered identical across the current merge semantics, `false` otherwise.

---

## Exceptions / Errors

- **None.**  
  The function performs only const read access, string/date comparisons, and variant conversions. It does not throw exceptions. Ensure both variants are valid and registered with Qt’s meta-type system before calling.

---

## Examples

### Example 1: Deduplicate flight reservations

```cpp
QVariant flightVariantA = JsonLd::convert<FlightReservation>(flightReservationA);
QVariant flightVariantB = JsonLd::convert<FlightReservation>(flightReservationB);

if (MergeUtil::isSame(flightVariantA, flightVariantB)) {
    // The reservations refer to the same flight booking even if tokens or auxiliary data differ.
}
```

In this example, the method checks reservation number conflicts, compares flight schedule via `isSame(lhsRes.reservationFor(), rhsRes.reservationFor())`, and treats identical BCBP ticket tokens as equivalent.

### Example 2: Merge a hotel reservation with incoming cancellation

```cpp
QVariant hotelRes = JsonLd::convert<LodgingReservation>(storedReservation);
QVariant cancelRes = JsonLd::convert<LodgingReservation>(incomingUpdate);

if (MergeUtil::isSame(hotelRes, cancelRes)) {
    // Either they describe the same booking or the cancellation is a minimal update
    // (matching reservation number and check-in date). Proceed accordingly.
} else {
    // Treat as separate record or raise conflict.
}
```

The function accepts a minimal cancellation (`isMinimalCancelationFor`) even if the cancellation payload lacks many fields that would otherwise cause the comparison to fail.

### Example 3: General object comparison via user-type comparator

```cpp
QVariant lhs = fetchCustomObject();
QVariant rhs = fetchCustomObjectUpdate();

// Assume s_mergeCompareFuncs contains an entry for lhs.userType()
// The comparator can inspect nested fields thoroughly.
if (MergeUtil::isSame(lhs, rhs)) {
    // The built-in or custom comparator deemed them equivalent.
}
```

Even when the builtin logic doesn’t cover the user type directly, a custom comparator can be registered to extend equality semantics.

---

## Notes

- **Type compatibility**: Before performing any equality logic, the function requires that at least one of `lhs`/`rhs` is a subtype of the other (`isSubType(lhs, rhs)` or vice versa). If not, the variants are considered incompatible and the function returns `false`.
- **Reservation handling**:
  - Flight reservations have extra logic for ticket tokens (prefix matching via `TicketTokenComparator`) and allow minimal cancellations to bypass deep comparisons.
  - Train, bus, boat, rental car, taxi, and restaurant reservations mostly match on reservation number (and sometimes check-in/pickup date) before comparing their underlying trip/event/entity.
- **Trip/entity comparisons**: Calls helper functions like `isSameFlight`, `isSameTrainTrip`, `isSameBusTrip`, `isSameBoatTrip`, `isSameTaxiTrip`, `isSameLocalBusiness`, `isSameEvent`, `isSameRentalCar`, and `isSameTouristAttractionVisit` to verify schedule and location identity.
- **Tickets and memberships**: Compares fields such as `underName`, `ticketNumber`, `name`, `validFrom`, `ticketTokenData`, as well as program membership identifiers and validity windows.
- **Conflict detection**: Uses utilities like `conflictIfPresent` and `equalAndPresent` to quickly reject mismatches when both sides provide different scalar data.
- **Custom comparators**: After built-in checks, the function looks up `s_mergeCompareFuncs` to see if a registered comparator exists for the variant’s user type. If found, it delegates final equality to that function.
- **Thread safety**: The function is const in nature and only reads from its parameters or global comparator tables; it is safe for concurrent use provided external data is immutable.
- **Extensibility**: To support additional JSON-LD types, add new `JsonLd::isA<YourType>` branches and/or register a comparator in `s_mergeCompareFuncs`.

---

# isSameFlight

# `isSameFlight`

> Determine whether two `Flight` instances refer to the same actual flight occurrence, taking into account origin, destination, date, airline/flight‑number matching, and simple codeshare scenarios.

---

## Function Prototype

```cpp
static bool isSameFlight(const Flight& lhs, const Flight& rhs);
```

---

## Overview

`isSameFlight` applies a series of checks on two `Flight` objects (`lhs` and `rhs`) to decide if they represent the same physical flight.  The comparison logic is as follows:

1. **Hard Conflict Checks**  
   — If departure airport, arrival airport, or departure date conflict (i.e. both are present but different), the flights cannot be the same.  
2. **Direct Match by Airline & Flight Number**  
   — If both flights share the same non‑empty airline IATA code, require that their flight numbers also match.  
3. **Enforce Departure Date**  
   — If the airline/flight‑number test was inconclusive, ensure the departure date is non‑empty and identical for both flights.  
4. **Codeshare Heuristics**  
   — For flights on the same route and date but different airlines (potential codeshares), disallow a conflict in departure time.  
5. **Fallback**  
   — If none of the above rules disqualify the flights, they are considered the same (e.g. a valid codeshare with matching route/date/time).

Under the hood, this routine relies on the helper functions `conflictIfPresent(...)` and `equalAndPresent(...)` for field‑by‑field string comparisons, without throwing exceptions or performing dynamic allocations.

---

## Parameters

| Name    | Type                 | Description                                                                                                           |
|:-------:|:--------------------:|:----------------------------------------------------------------------------------------------------------------------|
| `lhs`   | `const Flight&`      | Left‑hand side flight object to compare.                                                                              |
| `rhs`   | `const Flight&`      | Right‑hand side flight object to compare.                                                                             |

---

## Return Value

| Type   | Description                                                                                                                               |
|:------:|:------------------------------------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if `lhs` and `rhs` are judged to represent the same flight; `false` otherwise.                                                      |

---

## Exceptions / Error Handling

- **Exceptions**: This function does **not** throw.  
- **Memory**: No dynamic allocations.  
- **Preconditions**:  
  - Both `lhs` and `rhs` must be valid `Flight` objects with accessors for origin, destination, airline, flight number, departure day, and departure time.  
  - Comparison correctness relies on `lhs`/`rhs` returning `QStringView` or equivalent for IATA codes, dates, and times.

---

## Examples

### Example 1: Direct Flight Number Match

When two flights have identical origin, destination, departure day, airline IATA code, and flight number, they are treated as the same flight.

```cpp
Flight f1 = FlightBuilder()
    .setDepartureAirport("JFK")
    .setArrivalAirport("LAX")
    .setDepartureDay("2023-08-15")
    .setAirlineCode("AA")
    .setFlightNumber("100")
    .build();

Flight f2 = FlightBuilder()
    .setDepartureAirport("JFK")
    .setArrivalAirport("LAX")
    .setDepartureDay("2023-08-15")
    .setAirlineCode("AA")
    .setFlightNumber("100")
    .build();

bool same = isSameFlight(f1, f2);
// same == true
```

---

### Example 2: Codeshare Flight (Different Airline & Flight Number)

Two flights on the same route and date with different airline codes and flight numbers may still represent the same physical aircraft rotation (codeshare), provided times do not conflict.

```cpp
Flight united = FlightBuilder()
    .setDepartureAirport("SFO")
    .setArrivalAirport("ORD")
    .setDepartureDay("2023-09-01")
    .setDepartureTime("08:00")
    .setAirlineCode("UA")
    .setFlightNumber("1234")
    .build();

Flight american = FlightBuilder()
    .setDepartureAirport("SFO")
    .setArrivalAirport("ORD")
    .setDepartureDay("2023-09-01")
    .setDepartureTime("08:00")
    .setAirlineCode("AA")
    .setFlightNumber("5678")
    .build();

bool same = isSameFlight(united, american);
// same == true  (route, date & time match, possible codeshare)
```

---

### Example 3: Conflicting Departure Day

If the two flights depart on different dates, they cannot be the same flight.

```cpp
Flight t1 = FlightBuilder()
    .setDepartureAirport("LHR")
    .setArrivalAirport("DXB")
    .setDepartureDay("2023-10-10")
    .setAirlineCode("EK")
    .setFlightNumber("10")
    .build();

Flight t2 = FlightBuilder()
    .setDepartureAirport("LHR")
    .setArrivalAirport("DXB")
    .setDepartureDay("2023-10-11")  // Different day
    .setAirlineCode("EK")
    .setFlightNumber("10")
    .build();

bool same = isSameFlight(t1, t2);
// same == false
```

---

## Notes

- **`conflictIfPresent(lhs, rhs)`** returns `true` if both `lhs` and `rhs` are non‑empty and unequal.  
- **`equalAndPresent(lhs, rhs)`** returns `true` only if `lhs` is non‑empty and exactly equals `rhs`.  
- Because fields like departure date/time can be optional (empty), the routine carefully short‑circuits:
  1. First forbidding any hard conflicts (origin, destination, date).
  2. Then trying a strict airline+flight‑number match.
  3. Falling back to a codeshare heuristic if airlines differ.
- **Static Helper**: No instance of any class is required to invoke `isSameFlight`.  
- **Booking Reference Check**: In many systems, a matching booking reference may be used by callers as an additional guard; this function does **not** inspect booking references.  
- **Extensibility**: If exposed as a standalone API, you may wish to tighten codeshare logic (e.g. compare booking reference, equipment type, or more detailed timing windows).  

---  
*End of documentation for `isSameFlight`.*

# isSameLineName

```markdown
# `isSameLineName`

Compare two name‐like ranges (e.g. identifiers, line names) in a case‐insensitive manner, ignoring non‑alphanumeric characters (such as punctuation or symbols) and allowing a trailing separator (space) in a prefix match.

---

## Overview

The `isSameLineName` function determines whether two sequences of characters (or character‐like elements) represent the “same” logical name on a single line. It performs the comparison by:

1. **Skipping** any characters that are neither letters nor digits (e.g. punctuation, underscores, symbols).  
2. **Comparing** the remaining characters in a **case‐folded** (case‐insensitive) way.  
3. If one sequence is a prefix of the other, it still counts as a match provided that the extra character in the longer sequence is a whitespace separator.

This is useful for matching identifiers or “line names” that may contain different spacing, punctuation, or casing but should be treated as equivalent.

---

## Function Signature

```cpp
template <typename Iter>
static bool isSameLineName(
    const Iter &lBegin, const Iter &lEnd,
    const Iter &rBegin, const Iter &rEnd
);
```

---

## Parameters

| Name     | Type     | Description                                                                                                 |
|:--------:|:--------:|:------------------------------------------------------------------------------------------------------------|
| `lBegin` | `Iter`   | Iterator pointing to the **begin** of the first name range.                                                 |
| `lEnd`   | `Iter`   | Iterator pointing to the **end** (one‐past‐last) of the first name range.                                    |
| `rBegin` | `Iter`   | Iterator pointing to the **begin** of the second name range.                                                |
| `rEnd`   | `Iter`   | Iterator pointing to the **end** (one‐past‐last) of the second name range.                                   |

> **Requirements on `Iter`**  
> - Must be at least an Input Iterator.  
> - `*Iter` must support:  
>   - `.isLetter()` → `bool`  
>   - `.isDigit()` → `bool`  
>   - `.isSpace()` → `bool`  
>   - `.toCaseFolded()` → some comparable (case‐folded) character code  

---

## Return Value

| Return Type | Description                                                                                                                       |
|:-----------:|:----------------------------------------------------------------------------------------------------------------------------------|
| `bool`      | - `true` if the two sequences are equivalent under the comparison rules:<br>  • Skip non‐alphanumeric characters<br>  • Case‐folded comparison<br>  • Allow a trailing space in prefix matches<br>- `false` otherwise. |

---

## Exceptions / Errors

- **No exceptions thrown** by this function itself.
- **Undefined behavior** if the iterator ranges are invalid (e.g., `lBegin` > `lEnd`, dereferencing past `lEnd`, or mismatched iterator types).

---

## Examples

### Example 1: Basic Case & Punctuation Insensitivity

```cpp
#include <QString>
#include <QDebug>

// Compare “Line-1_SubSection” vs “line1 subsection”
QString a = "Line-1_SubSection";
QString b = "line1 subsection";

bool same = isSameLineName(a.begin(), a.end(), b.begin(), b.end());
qDebug() << (same ? "MATCH" : "DIFFER");  // Output: MATCH
```

### Example 2: Prefix Match with Trailing Space

```cpp
#include <QString>
#include <QDebug>

// “Section42” is a prefix of “Section42 Extra”,
// but the extra character is a space → considered a match.
QString left  = "Section42";
QString right = "Section42 Extra";

bool same = isSameLineName(left.begin(), left.end(), right.begin(), right.end());
qDebug() << (same ? "MATCH" : "DIFFER");  // Output: MATCH
```

### Example 3: Non‐Matching Sequences

```cpp
#include <QString>
#include <QDebug>

// Different names → no match
QString x = "Main-Topic";
QString y = "Main-Theme";

bool same = isSameLineName(x.begin(), x.end(), y.begin(), y.end());
qDebug() << (same ? "MATCH" : "DIFFER");  // Output: DIFFER
```

---

## Notes

1. **Ignoring Non‑Alphanumeric Characters**  
   Characters for which neither `.isLetter()` nor `.isDigit()` returns `true` are simply skipped, not compared or stored.

2. **Case Folding**  
   The function uses `.toCaseFolded()` to ensure a case‑insensitive comparison. This is preferred over `toLower()`/`toUpper()` in Unicode contexts, as it handles locale‐independent case folding.

3. **Prefix with Separator**  
   If one name is fully consumed and the other has exactly one extra whitespace character (i.e. `.isSpace()`), it is still considered a match. This allows trailing separators (spaces/tabs) to be ignored in one of the names.

4. **Performance**  
   - **Time Complexity**: O(N + M) where N and M are the lengths of the two ranges.  
   - **Space Complexity**: O(1) (in‐place, no additional buffers).

5. **Iterator Safety**  
   Ensure that all four iterators describe valid, non‐overlapping (or properly overlapping) ranges of the same container or sequence type. Out‐of‐range access leads to undefined behavior.

---

*End of Documentation*
```

# normalizeTrainName

# `normalizeTrainName`

```cpp
static QString normalizeTrainName(QStringView name);
```

---

## Overview

The `normalizeTrainName` function takes a train identifier string (e.g., “ICE 4”, “RE 5/205”) and produces a compact, case‐folded alphanumeric key suitable for comparisons, lookups, or indexing. It strips out all non‑letter/digit characters, applies Unicode case folding to each remaining character, and then runs a series of user‑defined find/replace patterns (from `train_normalization_patterns`) to produce the final normalized train name.

---

## Parameters

| Parameter | Type          | Description                                                                                  |
|-----------|---------------|----------------------------------------------------------------------------------------------|
| `name`    | `QStringView` | The original train name or code to normalize. Can contain letters, digits, punctuation, etc. |

---

## Returns

**Type:** `QString`

A newly constructed string containing only the normalized, case‑folded, alphanumeric characters from the input, with all configured normalization patterns applied.  
- If the input is empty or contains no letters/digits, an empty `QString` is returned.  
- All non‑alphanumeric characters in `name` are discarded before pattern replacement.

---

## Exceptions / Errors

This function does **not** explicitly throw any exceptions. However, note:

- **Memory allocation:** Reserving and building the output `QString` may trigger allocation failures if the system is out of memory.  
- **Global patterns:** If `train_normalization_patterns` is misconfigured (e.g., contains invalid match/replacement strings), undesired results (but not C++ exceptions) may occur.

---

## Examples

### Example 1: Basic Usage
```cpp
#include <QDebug>

// Suppose train_normalization_patterns contains no special patterns
QString raw = "ICE 4";
QString norm = normalizeTrainName(raw);
// raw: "ICE 4"
// norm: "ice4"
qDebug() << "Normalized train name:" << norm;
```

### Example 2: Removing Slashes and Leading Zeros
```cpp
#include <QDebug>

// Suppose train_normalization_patterns contains:
//   { "s",  ""    },
//   { "41", "41"  },  // identity example
//   { "42", "42"  },  // identity example
//   { "0+", ""   }    // remove leading zeros
QString raw = "S 041/042";
QString norm = normalizeTrainName(raw);
// raw: "S 041/042"
// Step 1 (strip non‑alnum, case fold): "s041042"
// Step 2 (apply patterns): "s4142"
qDebug() << "Normalized train name:" << norm;  // prints "s4142"
```

---

## Notes

1. **Alphanumeric filtering**  
   The first loop only keeps characters for which `QChar::isLetter()` or `QChar::isDigit()` returns `true`. All whitespace, punctuation, and special symbols are dropped.

2. **Unicode case folding**  
   `toCaseFolded()` is used instead of a simple lowercase conversion to handle full Unicode case‑folding rules. This ensures that multicharacter mappings (e.g., “ß” → “ss”) are normalized properly.

3. **Pattern replacement**  
   After collecting the raw alphanumeric string, the function iterates over a global `train_normalization_patterns` array (or similar container). Each entry has a `match` pattern and a `replace` string. Replacements are performed in the given order.

4. **Performance considerations**  
   - The call to `normalized.reserve(name.size())` preallocates the necessary capacity to avoid repeated reallocations.  
   - Using `QStringView` and `QLatin1StringView` minimizes temporary `QString` allocations during matching and replacing.

5. **Thread safety**  
   - The function itself is reentrant and does not modify any shared state.  
   - Ensure that `train_normalization_patterns` is fully initialized before any concurrent calls, or guard its initialization if it’s constructed lazily.

---

*End of documentation.*

# isSameLineName

# `isSameLineName(const QString &lhs, const QString &rhs)`

## Overview
`isSameLineName` determines whether two line or route name strings represent the same logical entity regardless of formatting differences. It first performs a character‑filtering comparison (ignoring punctuation and case, and tolerating a trailing separator) in both forward and reverse directions to catch minor ordering flips. If that fails, it applies a structured comparison that recognizes names in the form `Type LineNumber` with optional `RouteNumber` or alternate names (e.g., `"Metro 5 (1234)"`, `"Tram-Route 15 / Express 15"`). This allows support for variations where both a line and a route number are provided, ensuring that matching components are consistent.

## Parameters

| Name   | Type       | Description |
|--------|------------|-------------|
| `lhs`  | `const QString &` | First line/route name to compare. |
| `rhs`  | `const QString &` | Second line/route name to compare. |

## Returns
**Type:** `bool`

- `true` if the two input strings are considered equivalent under the comparison rules:
  - Character‑level comparison ignores punctuation and casing, allows a trailing whitespace separator, and checks both forward and reversed sequences.
  - If the character comparison fails, the function attempts a structured match: both names must fit the `Type LineNumber (RouteNumber)` pattern (with optional alternate name) and have matching `type` plus either equal `line` numbers (with no conflicting `route`) or one field matching the other’s `route` while the counterpart is empty.
- `false` otherwise.

## Exceptions / Errors
- The function performs no dynamic allocations and does not throw exceptions.
- If the strings do not match the expected regular expression (`Type LineNumber (RouteNumber)`), the structured comparison is skipped but no error is raised.

## Examples

### Example 1: Basic Line Name Equivalence
```cpp
QString nameA = "Line-7 Express";
QString nameB = "line 7 express";

bool same = isSameLineName(nameA, nameB);
// same == true
```
The forward character comparison ignores punctuation and case, so both strings match.

### Example 2: Matching Line with Route Number
```cpp
QString lhs = "Metro 5 (5678)";
QString rhs = "metro 5";

bool same = isSameLineName(lhs, rhs);
// same == true
```
Even though only one string supplies the route number, the structured comparison succeeds because the line numbers match and the provided route does not conflict.

### Example 3: Non-Matching Alternatives
```cpp
QString lhs = "Train 12 (1234)";
QString rhs = "Train 12 (5678)";

bool same = isSameLineName(lhs, rhs);
// same == false
```
The line types and numbers match, but the routes differ; `conflictIfPresent` detects the mismatch.

## Notes
- The function relies on an internal iterator-based helper that filters characters: only letters and digits are considered, comparisons are case-folded, and a trailing whitespace in a longer string is tolerated when the other string is exhausted.
- When the simple character comparison fails, a `QRegularExpression` parses both strings into named captures: `type`, `line`, `route`, and optional `altname`. The names must both match the regex to proceed with structured comparison.
- Structured comparison ensures that `type` fields match via `isSameTrainName` and that either `line` numbers are equal (with no conflicting `route`), or a `line` matches the other’s `route` when the latter is unset (allowing one string to specify the resolver route number).
- Helper functions:
  - `equalAndPresent` ensures a capture group is non-empty and equal to another string view.
  - `conflictIfPresent` detects contradictions when both route numbers are provided.

# isSameTrainType

## `isSameTrainType`

### Overview
`isSameTrainType` determines whether two train designations (represented as `QStringView`s) share the same non-numeric prefix and differ only in their numeric suffixes. It is useful in contexts where the train type is defined by the textual prefix, and numeric identifiers differentiate specific train sets. This function ensures both strings are non-empty, share at least one identical character before the first numeric difference, and that everything after that divergence consists purely of digits.

### Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `lhs` | `QStringView` | The first train designation to compare. |
| `rhs` | `QStringView` | The second train designation to compare. |

### Returns
`bool`  
Returns `true` if both strings share a common non-numeric prefix, first diverge at a numeric character, and the remaining suffix of each string consists only of digits. Returns `false` if they are identical up to the end of one string, if they diverge immediately (no shared prefix), or if either suffix contains non-digit characters.

### Exceptions/Errors
- This function does not throw exceptions.
- It assumes valid `QStringView` inputs; invalid/empty views simply result in `false` as soon as the checks fail.

### Examples

```cpp
#include <QStringView>

// Example 1: Same type, different set numbers
QStringView lhs("EC-1001");
QStringView rhs("EC-2002");
bool sameType = isSameTrainType(lhs, rhs); // true (prefix "EC-" shared, remaining characters are digits)

// Example 2: Different types
QStringView lhs2("N700A123");
QStringView rhs2("E5A123");
bool sameType2 = isSameTrainType(lhs2, rhs2); // false (prefix diverges before digits)
```

### Notes
- The function uses `QStringView::mid()` to inspect the suffix starting at the first differing position and `std::ranges::all_of` to validate that every character in each suffix is numeric.
- If one string is a strict prefix of the other (e.g., `"EC-1001"` vs. `"EC-"`), the function returns `false` because the non-numeric prefix is not followed by a purely numeric suffix in both inputs.
- To use this utility, Qt must provide `QStringView` (Qt 5.10+/Qt 6) and `std::ranges` must be available (C++20 support).

# isSameTrainTrip

```markdown
# `isSameTrainTrip`

Determine whether two `TrainTrip` instances represent the **same physical train journey**, using a cascade of increasingly permissive heuristics while staying conservative when data is incomplete.

## Overview

`isSameTrainTrip` performs a comprehensive comparison between two `TrainTrip` objects to decide if they describe the same scheduled trip.  
It validates:

1. Matching **departure day** (absolute requirement).
2. Departure time consistency when both are present (exact match required via `equalAndPresent`).
3. Location agreement (city-level vs. exact) to handle missing departure/arrival times.
4. Arrival time conflicts (`conflictIfPresent`) with tolerance for minor discrepancies when the same precise arrival station exists.
5. Train numbers/name matching through `isSameLineName` and fallback location checks when one or both numbers are missing.
6. Special handling for **dividing**/splitting trains using `isSameTrainType` if train numbers differ but stations and times align.

The function trades off precision for resilience: if structured data such as train numbers or departure times are missing, it gracefully falls back to location-based heuristics, but never at the expense of inadvertently matching conflicting journeys.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `lhs` | `const TrainTrip &` | Left-hand side trip used for comparison. |
| `rhs` | `const TrainTrip &` | Right-hand side trip used for comparison. |

## Returns

`bool` – `true` if the two `TrainTrip` instances are deemed to represent the same journey according to all applicable checks; `false` otherwise.

## Exceptions / Errors

- The function **does not throw** exceptions.
- It relies on the assumption that provided `TrainTrip` objects expose valid data (e.g., valid `QTime`/`QDate` objects). Invalid data simply causes comparisons to fail naturally (returning `false`).

## Examples

### Example 1: Exact Match with Full Data

```cpp
TrainTrip ticketA(...); // departure day = 2024-05-01, dep time valid, train number "EC101"
TrainTrip ticketB(...); // same departure day, same departure time, same train number

bool same = isSameTrainTrip(ticketA, ticketB);
// Returns true because departure day/time match, train number matches, and there's no conflict.
```

### Example 2: Missing Departure Time, Rely on Location and Train Number

```cpp
TrainTrip sourceTrip(...); // departure time invalid (missing), train number "N700-003", locations match at city level
TrainTrip storedTrip(...); // has departure time but same route, same train number

bool same = isSameTrainTrip(sourceTrip, storedTrip);
// Returns true because departure times are inconsistent (one missing) but departure/arrival cities match,
// and the train number & line name compare as the same route.
```

### Example 3: Splitting Train with Different Numbers

```cpp
TrainTrip firstLeg(...);  // train number "IC200A", same departure/arrival stations exact, valid times
TrainTrip splitLeg(...);  // train number "IC200B", station times identical

bool same = isSameTrainTrip(firstLeg, splitLeg);
// Returns true because they share station timing, an exact location match, and `isSameTrainType` detects the same train type.
```

## Notes

- **Departure day is decisive**: if days differ, the trips are immediately considered different.
- **Departure time handling**:
  - When both trips provide a valid time, they must match via `equalAndPresent`.
  - If one or both trips miss a departure time, comparison falls back to ensuring departure/arrival cities align at the city level.
- **Arrival tolerance**:
  - `conflictIfPresent` guards against mismatched arrival times. If both times exist and differ by more than 3 minutes, the trips are considered different unless arrival stations match exactly.
- **Train number/name matching**:
  - If either trip lacks a train number, exact station matches or at least one city-level location match is required to maintain confidence.
  - When both train numbers exist, `isSameLineName` facilitates case- and punctuation-insensitive name matching before concluding the trips are identical.
- **Splitting trains**:
  - `isSameTrainType` allows trips with slightly different train numbers (e.g., suffixes for different sections) to still match, provided both departure and arrival stations are exact matches and both times are valid.
- **Logging**:
  - Debug logging via `qCDebug(CompareLog)` captures decision points (departure/arrival times, missing train numbers, line comparisons), aiding diagnosis.

This layered strategy ensures that the function is both **strict** when detailed data is available and **flexible** when only partial metadata is provided, reducing false positives while accommodating real-world ticketing inconsistencies.
```

# isSameBusTrip

# `isSameBusTrip`

> Determine whether two `BusTrip` instances represent the same underlying bus trip. This comparison takes into account departure times (if both are provided), detects conflicting bus numbers or arrival times, and finally verifies identity either by matching bus numbers or by matching both departure and arrival stops.

---

## Overview

The `isSameBusTrip` helper performs a multi‑step check to decide if two `BusTrip` objects (`lhs` and `rhs`) likely refer to the same scheduled journey:

1. **Departure Time Matching**  
   If **both** `departureTime()` values are present, they must be exactly equal.
2. **Conflict Detection**  
   If **both** `busNumber()` or **both** `arrivalTime()` values are present but differ, the trips conflict and are considered different.
3. **Final Identity Check**  
   - If a non‑empty bus number is present on **both** trips and they match, the trips are considered the same.  
   - Otherwise, the trips are considered the same only if **both** departure **and** arrival stops match (via `LocationUtil::isSameLocation`).

This approach allows you to handle partially specified `BusTrip` objects (e.g. missing bus numbers) while still detecting conflicts when both sides supply differing data.

---

## Function Signature

```cpp
static bool isSameBusTrip(
    const BusTrip &lhs,
    const BusTrip &rhs
);
```

---

## Parameters

| Name   | Type                  | Description                                                                                                                                         |
|:------:|:---------------------:|:----------------------------------------------------------------------------------------------------------------------------------------------------|
| `lhs`  | `const BusTrip &`     | The first bus trip to compare.                                                                                                                      |
| `rhs`  | `const BusTrip &`     | The second bus trip to compare.                                                                                                                     |

---

## Return Value

**Type:** `bool`

- `true` &nbsp;&nbsp;— The two `BusTrip` instances are deemed to represent the same trip under the rules described above.  
- `false` — The trips either conflict on required fields (departure time, bus number, arrival time) or fail the final identity check (neither matching bus numbers nor matching departure/arrival stops).

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- It does **not** allocate dynamic memory.
- All underlying operations (`equalAndPresent`, `conflictIfPresent`, `LocationUtil::isSameLocation`) are assumed to be non‑throwing.

---

## Dependencies

| Function / Utility                   | Purpose                                                                                       |
|:------------------------------------:|:----------------------------------------------------------------------------------------------|
| `equalAndPresent(lhs, rhs)`          | Checks that `lhs` is non‑empty **and** exactly equals `rhs`.                                  |
| `conflictIfPresent(lhs, rhs)`        | Reports a conflict if both `lhs` and `rhs` are non‑empty and not equal.                       |
| `LocationUtil::isSameLocation(a, b)` | Determines if two bus‑stop locations refer to the same physical stop.                         |

---

## Examples

### Example 1: Matching by Bus Number

When both trips have the same departure time and identical bus number, they are considered the same—regardless of stops.

```cpp
BusTrip tripA;
tripA.setDepartureTime("08:00");
tripA.setBusNumber("42A");
tripA.setArrivalTime("10:00");
tripA.setDepartureBusStop( BusStop("Central Station") );
tripA.setArrivalBusStop(   BusStop("Downtown") );

BusTrip tripB = tripA;  // exact copy

bool same = isSameBusTrip(tripA, tripB);
// same == true
```

### Example 2: Matching by Stops When Bus Number Is Missing

If the bus number is not provided (empty), `isSameBusTrip` falls back to matching both departure and arrival stops (after ensuring no conflicts on time).

```cpp
BusTrip tripC;
tripC.setDepartureTime("09:30");
tripC.setBusNumber("");                // unknown bus number
tripC.setArrivalTime("11:15");
tripC.setDepartureBusStop( BusStop("Uptown") );
tripC.setArrivalBusStop(   BusStop("Midtown") );

BusTrip tripD = tripC;   // same times & stops, no bus number

bool same = isSameBusTrip(tripC, tripD);
// same == true
```

### Example 3: Conflicting Arrival Time ⇒ Not the Same Trip

Even if the bus number and stops match, a conflicting arrival time makes the trips different.

```cpp
BusTrip tripE;
tripE.setDepartureTime("14:00");
tripE.setBusNumber("101");
tripE.setArrivalTime("15:30");
tripE.setDepartureBusStop( BusStop("East Side") );
tripE.setArrivalBusStop(   BusStop("West End") );

BusTrip tripF = tripE;
tripF.setArrivalTime("15:45");  // conflict here

bool same = isSameBusTrip(tripE, tripF);
// same == false
```

---

## Notes and Considerations

- **Short‑Circuit Logic**  
  1. Departure times are validated (if both present).  
  2. Conflicts on bus number or arrival time immediately reject the match.  
  3. Only after passing these checks does it attempt final identity matching.
- **Case Sensitivity**  
  Both `equalAndPresent` and `conflictIfPresent` default to `Qt::CaseSensitive` string comparisons.  Two bus numbers differing only by letter case (e.g. `"42A"` vs. `"42a"`) will be treated as conflicting.
- **Partially Specified Trips**  
  - If **neither** trip specifies a bus number, the algorithm relies entirely on matching stops.  
  - If one trip specifies a bus number and the other does not, the first conflict check (`conflictIfPresent`) will not fire (since one side is empty), but the final `equalAndPresent(busNumber, busNumber)` will fail—forcing a compare‑by‑stops fallback.
- **Performance**  
  Each step runs in O(1) or O(min(lengths)) for string comparisons.  No allocations or deep copies are performed.
- **Thread Safety**  
  Safe to call from multiple threads as long as the underlying `BusTrip` data (strings/locations) is not mutated concurrently.

# isSameBoatTrip

# `isSameBoatTrip`

Compares two `BoatTrip` instances to determine whether they represent the same scheduled voyage based on departure time and terminals.

---

## Overview

The `isSameBoatTrip` function performs a value comparison between two `BoatTrip` objects. It considers three key attributes:

1. **Departure Time**  
2. **Departure Boat Terminal**  
3. **Arrival Boat Terminal**  

Only if **all three** attributes match exactly (including terminals matching via `LocationUtil::isSameLocation`) will the function return `true`. This is useful for deduplication, validating changes, or grouping identical trips in scheduling logic.

---

## Function Signature

```cpp
static bool isSameBoatTrip(
    const BoatTrip& lhs,
    const BoatTrip& rhs
);
```

---

## Parameters

| Name   | Type                 | Description                                                                          |
| ------ | -------------------- | ------------------------------------------------------------------------------------ |
| `lhs`  | `const BoatTrip&`    | The first `BoatTrip` object to compare.                                              |
| `rhs`  | `const BoatTrip&`    | The second `BoatTrip` object to compare.                                             |

---

## Returns

| Type   | Description                                                                                         |
| ------ | --------------------------------------------------------------------------------------------------- |
| `bool` | Returns `true` if and only if both trips have the same departure time, departure terminal, and arrival terminal. Returns `false` otherwise. |

---

## Exceptions / Errors

- This function does **not** throw any exceptions on its own.
- Any exceptions originating from `lhs.departureTime()`, `LocationUtil::isSameLocation()`, or other underlying calls will propagate through. Ensure these methods are exception-safe in your context.

---

## Examples

### Example 1: Basic Comparison

```cpp
#include <iostream>
#include "BoatTrip.h"
#include "LocationUtil.h"

int main() {
    BoatTrip tripA(/*departureTime=*/"2023-07-15T09:00:00Z",
                   /*depTerminal=*/"Terminal 1",
                   /*arrTerminal=*/"Terminal 5");
    BoatTrip tripB(/*departureTime=*/"2023-07-15T09:00:00Z",
                   /*depTerminal=*/"Terminal 1",
                   /*arrTerminal=*/"Terminal 5");

    if (isSameBoatTrip(tripA, tripB)) {
        std::cout << "Trips A and B are identical.\n";
    } else {
        std::cout << "Trips A and B differ.\n";
    }
    return 0;
}
```

**Expected Output**  
```
Trips A and B are identical.
```

---

### Example 2: Different Departure Time

```cpp
#include <cassert>

int main() {
    BoatTrip morningTrip(/*departureTime=*/"2023-07-15T09:00:00Z",
                         /*depTerminal=*/"Harbor A",
                         /*arrTerminal=*/"Harbor B");
    BoatTrip eveningTrip(/*departureTime=*/"2023-07-15T18:00:00Z",
                         /*depTerminal=*/"Harbor A",
                         /*arrTerminal=*/"Harbor B");

    // Although terminals match, the times differ → should be false
    assert(!isSameBoatTrip(morningTrip, eveningTrip));
    return 0;
}
```

---

## Notes

- **Terminal Comparison**  
  The function relies on `LocationUtil::isSameLocation` to compare departure and arrival terminals. This may perform fuzzy or case-insensitive matching depending on its implementation. Review `LocationUtil` if your application has custom matching requirements.
- **Time Representation**  
  The equality check for `departureTime()` uses the `operator==` defined for the time type (e.g., `std::chrono::time_point` or a custom timestamp). Ensure that your time objects are normalized (time zone, precision) before comparing.
- **Immutability**  
  Both `BoatTrip` parameters are passed by `const&` to avoid copying and to prevent modification of the original objects.
- **Thread Safety**  
  The function itself is thread-safe provided that the underlying getters (`departureTime()`, `departureBoatTerminal()`, `arrivalBoatTerminal()`) and `LocationUtil::isSameLocation` are also thread-safe.

---

*Document generated by OpenAI’s ChatGPT – Software Engineering Documentation Expert*

# isSameLocalBusiness

# `isSameLocalBusiness`

Determine whether two `LocalBusiness` instances represent the same real‑world business by comparing both their names and locations.

---

## Overview

The static function `isSameLocalBusiness` checks if two `LocalBusiness` objects refer to the same local business. It returns `true` only if:

1. **Both** businesses have a **non‑empty** name.
2. They share the **same physical location** (delegated to `LocationUtil::isSameLocation`).
3. Their names are **exactly equal**.

If any of these conditions fail, the function returns `false`.

---

## Function Signature

```cpp
static bool isSameLocalBusiness(const LocalBusiness &lhs,
                                const LocalBusiness &rhs);
```

---

## Parameters

| Name | Type                            | Description                                                   |
| ---- | ------------------------------- | ------------------------------------------------------------- |
| `lhs`| `const LocalBusiness&`          | The first business to compare.                                |
| `rhs`| `const LocalBusiness&`          | The second business to compare.                               |

Both parameters are passed as constant references to avoid unnecessary copies.

---

## Return Value

| Type  | Description                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------- |
| `bool`| `true` if and only if both businesses have non‑empty names, share the same location, and have identical names. <br>`false` otherwise. |

---

## Exceptions / Errors

This function is exception‑safe and does not throw any exceptions on its own. However, it relies on:

- **`LocalBusiness::name()`**  
- **`LocationUtil::isSameLocation(...)`**

If either of these underlying calls can throw exceptions (for example, due to out‑of‑memory or invalid internal state), those exceptions will propagate to the caller.

---

## Examples

### Example 1: Two Matching Businesses

```cpp
#include "LocalBusiness.h"
#include "LocationUtil.h"

// Create two LocalBusiness objects with same name and location.
LocalBusiness coffeeShopA("Daily Grind Cafe", /*latitude=*/40.7128, /*longitude=*/-74.0060);
LocalBusiness coffeeShopB("Daily Grind Cafe", /*latitude=*/40.7128, /*longitude=*/-74.0060);

if (isSameLocalBusiness(coffeeShopA, coffeeShopB)) {
    std::cout << "These represent the same local business.\n";
} else {
    std::cout << "They are different businesses.\n";
}
// Output: These represent the same local business.
```

### Example 2: Different Name or Location

```cpp
#include "LocalBusiness.h"
#include "LocationUtil.h"

// Same location, but one name is empty.
LocalBusiness unnamed("", /*latitude=*/51.5074, /*longitude=*/-0.1278);
LocalBusiness restaurant("The London Diner", /*latitude=*/51.5074, /*longitude=*/-0.1278);

bool result1 = isSameLocalBusiness(unnamed, restaurant);
// result1 == false (name is empty)

LocalBusiness pubA("The Crown Pub", 51.5074, -0.1278);
LocalBusiness pubB("The Crown Tavern", 51.5074, -0.1278);

bool result2 = isSameLocalBusiness(pubA, pubB);
// result2 == false (names differ)

LocalBusiness barA("The Harbor Bar", 34.0522, -118.2437);
LocalBusiness barB("The Harbor Bar", 40.7128, -74.0060);

bool result3 = isSameLocalBusiness(barA, barB);
// result3 == false (locations differ)
```

---

## Notes and Implementation Details

- **Empty‑name guard**  
  The function immediately returns `false` if **either** business has an empty name (`name().isEmpty()`). This prevents false positives when comparing incomplete or placeholder entries.

- **Location comparison**  
  The actual location check is delegated to:
  ```cpp
  LocationUtil::isSameLocation(lhs, rhs)
  ```
  Ensure that `isSameLocation` implements the desired tolerance (e.g., GPS coordinate thresholds, address normalization).

- **Case sensitivity**  
  The name comparison `lhs.name() == rhs.name()` is **case‑sensitive**. If you require case‑insensitive matching or locale‑aware comparison, normalize or transform names (e.g., to lower‑case) before calling `isSameLocalBusiness`.

- **Thread safety**  
  This static function has no internal state and is thread‑safe, assuming that `LocalBusiness::name()` and `LocationUtil::isSameLocation` are also thread‑safe.

- **Performance**  
  Name equality check and location comparison are both **O(1)** (constant) if string hashing and coordinate comparisons are constant time. For large bulk comparisons, consider caching results or indexing by normalized business keys.

---

> **Author:** Your Name  
> **Date:** YYYY‑MM‑DD  
> **Reviewed by:** Team/Reviewer Name

# isSameTouristAttractionVisit

# `isSameTouristAttractionVisit`

---

## Overview

`isSameTouristAttractionVisit` is a static helper that determines whether two `TouristAttractionVisit` records represent the same visit event. A visit is considered identical if both arrival times match exactly and the underlying tourist attractions are deemed equivalent via `isSameTouristAttraction`. Use this function when deduplicating visit logs, merging itineraries, or validating that two visit records refer to the same real-world experience.

---

## Function Signature

```cpp
static bool isSameTouristAttractionVisit(
    const TouristAttractionVisit &lhs,
    const TouristAttractionVisit &rhs
);
```

---

## Parameters

| Name  | Type                             | Description                                                                 |
|:------|:---------------------------------|:----------------------------------------------------------------------------|
| `lhs` | `const TouristAttractionVisit &` | The left-hand visit record to compare.                                       |
| `rhs` | `const TouristAttractionVisit &` | The right-hand visit record to compare.                                      |

Both visit instances are expected to be valid and fully initialized; this function does not perform null checks.

---

## Returns

| Type   | Description                                                                                  |
|:-------|:---------------------------------------------------------------------------------------------|
| `bool` | `true` if both visits share the same arrival timestamp and their tourist attractions are identical; `false` otherwise. |

---

## Exceptions / Errors

This function does not throw exceptions under normal usage. It is the caller’s responsibility to ensure that the provided `TouristAttractionVisit` objects are valid. No ownership or lifetime guarantees are enforced.

---

## Examples

### Example 1: Deduplicating Visitor Logs

```cpp
#include "TouristAttractionVisit.h"
#include "VisitUtils.h"

std::vector<TouristAttractionVisit> deduplicateVisits(
    const std::vector<TouristAttractionVisit> &visits
) {
    std::vector<TouristAttractionVisit> uniqueVisits;
    for (const auto &visit : visits) {
        bool alreadyRecorded = std::any_of(uniqueVisits.begin(), uniqueVisits.end(),
            [&](const TouristAttractionVisit &existing) {
                return VisitUtils::isSameTouristAttractionVisit(existing, visit);
            });
        if (!alreadyRecorded) {
            uniqueVisits.push_back(visit);
        }
    }
    return uniqueVisits;
}
```

### Example 2: Validating Synchronised Itineraries

```cpp
#include "TouristAttractionVisit.h"
#include "VisitUtils.h"

bool itineraryMatches(
    const TouristAttractionVisit &planned,
    const TouristAttractionVisit &actual
) {
    return VisitUtils::isSameTouristAttractionVisit(planned, actual);
}
```

---

## Notes

- **Comparison Criteria**  
  - Arrival times must match exactly (same data type/signature).
  - Tourist attractions are compared with `isSameTouristAttraction` to account for differences in naming or metadata.

- **Use Case**  
  Particularly useful when merging data from multiple sources (e.g., mobile app vs. server logs), where `TouristAttractionVisit` entries may have slight representation differences but still represent the same real visit.

- **Static Utility**  
  The function is static and can be called without instantiating any helper class. Place it in a namespace such as `VisitUtils` or as a static member of a relevant class.

- **Extendibility**  
  If future requirements demand loose arrival time comparison (e.g., within a tolerance window), wrap this helper and add temporal tolerance logic externally rather than modifying the core helper.

- **Performance**  
  Both comparisons are constant-time, making this function lightweight enough for streaming or real-time de-duplication.

# isSameTouristAttraction

# `isSameTouristAttraction`

---

## Overview

A simple, static utility function that determines whether two `TouristAttraction` instances represent the same real-world attraction by comparing **only** their `name()` fields for equality.

---

## Declaration

```cpp
static bool isSameTouristAttraction(
    const TouristAttraction &lhs,
    const TouristAttraction &rhs
);
```

---

## Parameters

| Parameter | Type                                 | Description                                             |
|:---------:|:------------------------------------:|:--------------------------------------------------------|
| `lhs`     | `const TouristAttraction &`          | The first tourist attraction to compare.                |
| `rhs`     | `const TouristAttraction &`          | The second tourist attraction to compare.               |

---

## Returns

**Type:** `bool`  
**Description:**  
Returns `true` if `lhs.name()` is exactly equal to `rhs.name()`. Otherwise, returns `false`.

---

## Exceptions / Errors

This function itself does **not** throw any exceptions.  
- The underlying comparison uses `std::string::operator==`, which is non‑throwing under normal circumstances (it does not allocate memory).

---

## Examples

### Example 1: Basic Name Comparison

```cpp
#include <iostream>
#include "TouristAttraction.h"

// Compare two attractions with the same name
TouristAttraction ta1("Eiffel Tower", "Paris, France");
TouristAttraction ta2("Eiffel Tower", "Paris, France");

if (isSameTouristAttraction(ta1, ta2)) {
    std::cout << "Same tourist attraction by name.\n";
} else {
    std::cout << "Different attractions.\n";
}
```

### Example 2: Removing Duplicates by Name from a Collection

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
#include "TouristAttraction.h"

int main() {
    std::vector<TouristAttraction> attractions = {
        {"Statue of Liberty", "New York, USA"},
        {"Colosseum",         "Rome, Italy"},
        {"Statue of Liberty", "New York, USA"},  // Duplicate by name
        {"Great Wall",        "China"}
    };

    // Remove adjacent duplicates by name
    std::sort(attractions.begin(),
              attractions.end(),
              [](auto &a, auto &b) { return a.name() < b.name(); });

    auto uniqueEnd = std::unique(attractions.begin(),
                                 attractions.end(),
                                 isSameTouristAttraction);

    attractions.erase(uniqueEnd, attractions.end());

    for (const auto &attraction : attractions) {
        std::cout << attraction.name()
                  << " – " << attraction.location()
                  << "\n";
    }

    return 0;
}
```

---

## Notes

- **Case‑Sensitive**: The comparison is case‑sensitive.  
  `"eiffel tower"` ≠ `"Eiffel Tower"`.
- **Single Field Comparison**: Only the `name()` property is considered. Other attributes (e.g., location, rating) are ignored.
- **Customization**:  
  - For case‑insensitive matching, normalize both names (e.g., convert to lowercase) before comparison.  
  - To account for whitespace or punctuation differences, preprocess the strings accordingly.
- **Complexity**:  
  - Time: O(N) in the length of the names being compared.  
  - Space: O(1) auxiliary.

# diffString

```markdown
# `diffString`

## Overview
`diffString` produces a compact, linear-time heuristic diff between two input strings. It first normalizes both strings using `StringUtil::normalize`, then walks through the normalized characters from both sides to build up a result that captures the differences (characters that were inserted or deleted when transitioning from the left-hand string to the right-hand string). This function is intended for quick, human-readable diffing rather than precise edit-distance computation.

## Parameters

| Name       | Type             | Description |
| ---------- | ---------------- | ----------- |
| `rawLhs`   | `const QString &` | The original (left-hand) string to compare. |
| `rawRhs`   | `const QString &` | The modified (right-hand) string to compare against the original. |

Both strings are normalized internally (e.g., trimmed, canonicalized) before comparison.

## Returns

| Type        | Description |
| ----------- | ----------- |
| `QString`    | A trimmed string representing the diff output. The result consists of characters that differ between the normalized left and right inputs, based on the heuristic comparison logic described below. |

## Exceptions / Errors
- This function does not throw exceptions and does not perform error checking beyond normalization. Any errors must be handled by the caller prior to invocation.

## Examples

### Example 1: Character replacement
```cpp
QString result = diffString("Hello World", "Hallo World");
// result → "a"
```
Because the strings only differ at the first character (`H` → `H` + `a`), the diff contains the differing character from the right-hand string.

### Example 2: Addition and removal
```cpp
QString result = diffString("abcd", "abXYcd");
// result → "XY"
```
The function identifies that `"XY"` were inserted into the right-hand string while retaining the shared prefix and suffix.

## Notes
- The function performs normalization via `StringUtil::normalize` on both inputs to ensure consistent comparison (e.g., trimming, collapse whitespace, or other normalization logic defined elsewhere).
- The diff logic is a simple linear-time heuristic: it walks through both strings simultaneously and appends whichever character diverges based on length or position heuristics. It does **not** compute a true Levenshtein or Myers diff, so it may not produce minimal or perfectly intuitive diffs in all cases.
- Because it processes one character at a time and favors the shorter remaining string when deciding which character to append, the output will interleave insertions and deletions without explicitly marking their origin.
- Result is trimmed before returning to remove any leading or trailing whitespace introduced during accumulation.
```

# isNameEqualish

# `isNameEqualish`

## Overview
`isNameEqualish` provides a “fuzzy” comparison for person’s names. It returns `true` if two non‑empty name strings differ only by common honorific prefixes (e.g. “Mr”, “Mrs”, “Ms”), punctuation, whitespace, digits or other non‑letter characters. Any remaining alphabetic difference indicates a mismatched name and yields `false`. Internally, it leverages the `diffString` heuristic to extract the differing characters, strips out honorifics from that diff, and finally checks whether any alphabetic characters remain.

---

## Parameters

| Name  | Type              | Description                                                                                 |
|-------|-------------------|---------------------------------------------------------------------------------------------|
| `lhs` | `const QString &` | The first name string to compare (left‑hand side). Must be non‑empty to return `true`.      |
| `rhs` | `const QString &` | The second name string to compare (right‑hand side). Must be non‑empty to return `true`.     |

---

## Returns

| Type   | Description                                                                                             |
| ------ | ------------------------------------------------------------------------------------------------------- |
| `bool` | Returns `true` if: <br>  • Neither input is empty, <br>  • The only differences between the names are honorific prefixes (MR, MRS, MS) and/or non‑letter characters (digits, punctuation, whitespace). <br>Otherwise, returns `false`. |

---

## Exceptions / Errors
- This function does **not** throw exceptions.
- If either `lhs` or `rhs` is empty, the function immediately returns `false`.

---

## Examples

### Example 1: Identical names
```cpp
bool same = isNameEqualish("John Smith", "John Smith");
// same -> true
```

### Example 2: Differences only in honorifics
```cpp
bool same = isNameEqualish("Mr John Doe", "John Doe");
// same -> true

bool same2 = isNameEqualish("MRS. Jane Roe", "Jane Roe");
// same2 -> true
```

### Example 3: Differences only in punctuation or whitespace
```cpp
bool sameHyphen = isNameEqualish("Anne-Marie Johnson", "Anne Marie Johnson");
// sameHyphen -> true

bool sameComma = isNameEqualish("Smith, John", "John Smith");
// sameComma -> true
```

### Example 4: True name mismatch
```cpp
bool different = isNameEqualish("Alice Cooper", "Alicia Cooper");
// different -> false

bool different2 = isNameEqualish("Bob Brown", "Robert Brown");
// different2 -> false
```

---

## Notes
1. **Normalization and diffing**  
   This function calls `diffString(lhs, rhs)` to compute a compact diff of the two normalized name strings. The `diffString` helper performs trimming, canonicalization, and a simple linear‑time heuristic diff (see its documentation for details).

2. **Case‐insensitive honorific stripping**  
   After converting the diff to uppercase, it explicitly removes the substrings `"MRS"`, `"MR"` and `"MS"` (honorific prefixes), guarding against cases where one name includes an honorific and the other does not.

3. **Non‑letter characters are ignored**  
   Once honorific substrings are removed, any remaining non‑letter characters (digits, punctuation, whitespace, etc.) are considered acceptable differences. If **any** letter remains in the diff, the function concludes that the names are too different and returns `false`.

4. **Empty‐string safeguard**  
   If either input name string is empty, the function will not attempt a diff and will immediately return `false`.

---

*See also: [diffString](#diffString) for details on the underlying diff implementation.*

# isPartialName

# `isPartialName`

## Overview
`isPartialName` determines whether a `partialName` can reasonably match the end of a more complete `fullName`, with a focus on given name prefixes and fuzzy family name comparisons. It is typically used to match user input that may omit parts of a full name—for example, matching a query like “John” against “Johnathan Doe” or “Doe, John”. The function first ensures that the full name supplies both a family and given name, then verifies that the given name of the full person starts with the partial given name in a case-insensitive manner. Finally, it relies on `isNameEqualish` to confirm that the full family name is a fuzzy match to either the partial full name or the partial’s explicit family name.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `fullName` | `const Person &` | A `Person` representing the canonical or fully known name. Must provide both a family name and a given name. |
| `partialName` | `const Person &` | A `Person` containing the partial name that we are trying to match against `fullName`. The given name must represent the prefix of the desired match, and the family name fields will be fuzzily compared via `isNameEqualish`. |

## Returns

| Type | Description |
| --- | --- |
| `bool` | Returns `true` if: <br>1. The `fullName` provides non-empty given and family names, <br>2. The `fullName` given name starts with the `partialName` given name (case-insensitive), and <br>3. The `fullName` family name fuzzily matches either the full `partialName.name()` or `partialName.familyName()` via `isNameEqualish`. <br><br>Returns `false` otherwise. |

## Exceptions / Errors
- This function does **not** throw exceptions.
- Ensures input completeness: if either the given or family name of `fullName` is empty, the function immediately returns `false`.

## Examples

### Example 1: Given name prefix with matching family name
```cpp
Person full("Doe", "Jonathan");
Person partial("Doe", "Jon");

bool matches = isPartialName(full, partial);
// matches -> true because "Jon" is a prefix of "Jonathan" and the family names are equalish.
```

### Example 2: Fuzzy family name match via `isNameEqualish`
```cpp
Person full("Smith", "Elizabeth");
Person partial("MRS. Smith", "Eliz");

bool matches = isPartialName(full, partial);
// matches -> true due to case-insensitive prefix match on the given name ("Eliz" ⊆ "Elizabeth") and fuzzy matching
// between "Smith" and "MRS. Smith" that ignores the honorific.
```

## Notes
- **Dependency**: `isPartialName` depends on `isNameEqualish` for fuzzy comparisons that tolerate honorifics, punctuation, and non-letter characters. This allows partial inputs like “Mr. Adams” to match stored names such as “Adams”.
- **Prefix logic**: The function requires that the `fullName` given name *starts* with the `partialName` given name; partial given names that occur later in the full name or differ in spelling will not match.
- **Family name flexibility**: The fuzzy comparison is applied to both `partialName.name()` (which may include the full formatted name) and `partialName.familyName()`, increasing the likelihood of matching partial user inputs.
- **Case-insensitivity**: The given-name prefix check uses `Qt::CaseInsensitive` to allow matches regardless of casing differences.
- **Guard clauses**: Empty components on `fullName` short-circuit the function, preventing unnecessary comparisons and avoiding false positives.

# isSamePerson

# `MergeUtil::isSamePerson`

## Overview
`MergeUtil::isSamePerson` determines whether two `Person` objects should be considered the same individual despite minor variations in how their names are presented. It compares full names, given/family name pairs, partial name prefixes, transliterated equivalents, and even permuted first/last names when only the aggregated name string is available. The method is primarily used during contact merging or deduplication to detect duplicate entries that differ only in formatting, honorifics, or transliteration.

## Parameters

| Name    | Type               | Description |
|---------|--------------------|-------------|
| `lhs`   | `const Person &`   | The first `Person` being compared. Provides access to `name()`, `givenName()`, and `familyName()`. |
| `rhs`   | `const Person &`   | The second `Person` being compared; evaluated against `lhs` using the same name components. |

## Returns

| Type | Description |
| ------ | ----------- |
| `bool` | Returns `true` if any of the following conditions evaluate to true: <br> • A fuzzy full-name comparison between `lhs.name()` and `rhs.name()` (`isNameEqualish`). <br> • Both given and family names individually compare fuzzy-equal between `lhs` and `rhs`. <br> • Either person is a partial match against the other via `isPartialName`. <br> • Either transliterated full name or transliterated given/family names fuzzy-match. <br> • When only the combined `name()` is present for both people, and their whitespace-normalized, case-folded name tokens sort to identical orders (handling swapped first/last without explicit fields). <br> Returns `false` otherwise. |

## Exceptions / Errors
- This function does **not** throw exceptions.
- It performs all comparisons safely and relies on helper utilities (`isNameEqualish`, `isPartialName`, `StringUtil::transliterate`) that themselves guard against empty strings or invalid data.

## Examples

### Example 1: Fuzzy full-name match with honorifics
```cpp
Person lhs("Mr. Jane Doe", "", "");
Person rhs("Jane Doe", "Jane", "Doe");

bool same = MergeUtil::isSamePerson(lhs, rhs);
// same -> true because the fuzzy comparison treats "Mr. Jane Doe" and "Jane Doe" as equalish.
```

### Example 2: Transliteration and swapped name fields
```cpp
Person lhs("张伟", "", "");
Person rhs("Wei Zhang", "Wei", "Zhang");

bool same = MergeUtil::isSamePerson(lhs, rhs);
// same -> true because transliteration makes the names match and given/family name comparisons succeed.
```

### Example 3: Partial given name with full data (additional)
```cpp
Person lhs("Daniel Jackson", "Daniel", "Jackson");
Person rhs("Jackson", "Dan", "");

bool same = MergeUtil::isSamePerson(lhs, rhs);
// same -> true because `isPartialName(lhs, rhs)` finds that "Dan" prefixes "Daniel" and the family name matches fuzzy.
```

## Notes
- **Fuzzy name comparison**: The method heavily relies on `isNameEqualish`, which tolerates honorifics, punctuation, and other non-letter differences while ensuring alphabetic parts match.
- **Partial matching**: `isPartialName` allows matching incomplete names (e.g., a nickname or prefix) against a full canonical record by verifying given-name prefixes and fuzzy family names.
- **Transliteration step**: After standard comparisons fail, `name()`, `givenName()`, and `familyName()` strings are transliterated via `StringUtil::transliterate` to compare names that are represented in different scripts.
- **Swapped name handling**: When only aggregated `name()` fields exist (both `givenName()` and `familyName()` are empty), the method splits each name on whitespace, case-folds, sorts the tokens, and compares the sorted lists. This catches cases where the first and last names are provided in different orders (e.g., “Doe John” vs. “John Doe”).
- **Short-circuit logic**: The function returns early whenever a strong positive match is detected, improving performance while avoiding unnecessary work.
- **Symmetric partial matching**: Both `isPartialName(lhs, rhs)` and `isPartialName(rhs, lhs)` are evaluated to ensure that either person can represent the partial entry.
- **Empty fields**: If `givenName()` and `familyName()` are empty on both sides but full `name()` strings exist, the tokenized comparison ensures duplicates are still identified without relying on explicit components.

# isSameEvent

# `isSameEvent`

Determines whether two `Event` instances represent the same underlying occurrence by comparing their start dates and event names (with location fallback for fuzzy matches). This helper is useful when event descriptions may include qualifiers (e.g., Adult/Child, VIP) that should not affect identity.

## Parameters

| Name  | Type           | Description |
| ----- | -------------- | ----------- |
| `lhs` | `const Event&` | The first event to compare. |
| `rhs` | `const Event&` | The second event to compare. |

## Returns

| Type   | Description |
| ------ | ----------- |
| `bool` | Returns `true` if both events share the same non-empty start date and either their names match almost exactly or their names are reasonably similar **and** they share the exact same location. Returns `false` otherwise. |

## Exceptions / Errors

- **None.** The function performs deterministic comparisons and does not throw.
- **Preconditions:** Both `lhs` and `rhs` must expose valid `startDate()`, `name()`, and `location()` values as required by their respective utilities.

## Examples

### Example 1: Exact name match with identical dates

```cpp
Event concertA{/* startDate= */ Date(2023, 7, 12), /* name= */ "Summer Fest", /* location= */ Location("Outdoor Arena")};
Event concertB{/* startDate= */ Date(2023, 7, 12), /* name= */ "Summer Fest", /* location= */ Location("Outdoor Arena")};

bool same = isSameEvent(concertA, concertB); // returns true
```

### Example 2: Name contains qualifiers but location confirms match

```cpp
Event adultTicket{/* startDate= */ Date(2023, 7, 12), /* name= */ "Summer Fest - Adult Ticket", /* location= */ Location("Outdoor Arena")};
Event childTicket{/* startDate= */ Date(2023, 7, 12), /* name= */ "Summer Fest - Child Ticket", /* location= */ Location("Outdoor Arena")};

bool same = isSameEvent(adultTicket, childTicket); // returns true due to name similarity and identical location
```

## Notes

- Uses `equalAndPresent` to ensure start dates are both present and exactly equal before comparing names.
- Name comparison relies on `StringUtil::prefixSimilarity`. A perfect name match (1.0) is sufficient; otherwise a similarity threshold of > 0.65 is accepted only if the locations match exactly via `LocationUtil::isSameLocation(..., LocationUtil::Exact)`.
- Events that differ only by qualifiers (e.g., “VIP”, “Child Ticket”) still match if their core names align closely and they occur at the same venue.
- Guarantees are derived from component utilities (`StringUtil`, `LocationUtil`), so their behavior (such as similarity metrics) affects the result.
- Thread-safe as long as the underlying `Event` instances are not mutated concurrently.

# isSameRentalCar

# isSameRentalCar

Compares two `RentalCar` instances by their names to determine if they represent the same vehicle.

---

## Overview

`isSameRentalCar` is a utility function that checks whether two `RentalCar` objects refer to the same car by comparing their `name()` strings. It returns `true` if and only if the names are identical.

---

## Function Signature

```cpp
static bool isSameRentalCar(const RentalCar &lhs, const RentalCar &rhs);
```

---

## Parameters

| Name  | Type                     | Description                                          |
|-------|--------------------------|------------------------------------------------------|
| lhs   | `const RentalCar &`      | Reference to the first `RentalCar` object to compare.|
| rhs   | `const RentalCar &`      | Reference to the second `RentalCar` object to compare.|

---

## Returns

| Type  | Description                                                                             |
|-------|-----------------------------------------------------------------------------------------|
| bool  | `true` if `lhs.name()` and `rhs.name()` are exactly the same string; otherwise `false`. |

---

## Exceptions / Errors

This function does **not** throw any exceptions. The underlying string comparison (`std::string::operator==`) is `noexcept` in C++11 and later.

---

## Examples

Below are two usage scenarios demonstrating how `isSameRentalCar` can be used in practice.

### Example 1: Simple Comparison

```cpp
#include <iostream>
#include "RentalCar.h"    // Assumed header where RentalCar is defined
#include "CarUtils.h"     // Assumed header where isSameRentalCar is declared

int main() {
    RentalCar carA("Toyota Corolla");
    RentalCar carB("Toyota Corolla");
    RentalCar carC("Honda Civic");

    if (isSameRentalCar(carA, carB)) {
        std::cout << "carA and carB are the same rental car.\n";
    } else {
        std::cout << "carA and carB are different rental cars.\n";
    }

    // Output: carA and carB are the same rental car.
    return 0;
}
```

### Example 2: Filtering a List of Cars

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
#include "RentalCar.h"
#include "CarUtils.h"

int main() {
    std::vector<RentalCar> fleet = {
        RentalCar("Ford Mustang"),
        RentalCar("Chevrolet Camaro"),
        RentalCar("Ford Mustang"),  // Duplicate name
        RentalCar("Dodge Charger")
    };

    RentalCar target("Ford Mustang");

    // Remove all entries except the first occurrence of the target car
    auto first_it = std::find_if(fleet.begin(), fleet.end(),
                                 [&](const RentalCar &rc) { return isSameRentalCar(rc, target); });

    if (first_it != fleet.end()) {
        fleet.erase(std::remove_if(
                        fleet.begin(),
                        fleet.end(),
                        [&](const RentalCar &rc) {
                            return (&rc != &*first_it) && isSameRentalCar(rc, target);
                        }),
                    fleet.end());
    }

    std::cout << "Remaining fleet:\n";
    for (const auto &rc : fleet) {
        std::cout << " - " << rc.name() << "\n";
    }

    // Possible Output:
    // Remaining fleet:
    //  - Ford Mustang
    //  - Chevrolet Camaro
    //  - Dodge Charger

    return 0;
}
```

---

## Notes

- **Comparison Criterion**: Only the `name()` is used for equality. If `RentalCar` carries additional identifiers (e.g., VIN, license plate), they are **not** considered by this function.
- **Static Utility**: Being a `static` free function (or static member), it does not depend on any instance state beyond its arguments.
- **Performance**: String comparison runs in O(N) time, where N is the length of the car name. For very long names or large-scale comparisons, consider indexing or hashing strategies if performance becomes critical.
- **Thread Safety**: This function is thread-safe as long as the underlying `RentalCar::name()` accessor is itself thread-safe (typically a simple getter).

---

*End of documentation.*

# isSameTaxiTrip

```markdown
# `isSameTaxiTrip`

A static utility function to determine whether two taxi‐trip records represent the same trip based on the taxi’s name identifier.

---

## Overview

Compares two `Taxi` objects and returns `true` if they refer to the same taxi trip (i.e. they have identical taxi names).  
This is a quick, name‐based equality check; it does **not** compare timestamps, routes, or other trip metadata.

---

## Signature

```cpp
static bool isSameTaxiTrip(const Taxi &lhs, const Taxi &rhs);
```

---

## Parameters

| Name  | Type              | Description                                            |
|:------|:------------------|:-------------------------------------------------------|
| lhs   | `const Taxi &`    | The first taxi trip record to compare.                 |
| rhs   | `const Taxi &`    | The second taxi trip record to compare.                |

---

## Returns

| Type    | Description                                                                 |
|:--------|:----------------------------------------------------------------------------|
| `bool`  | `true` if `lhs.name() == rhs.name()`, otherwise `false`.                    |

---

## Exceptions / Errors

- This function itself does **not** throw under normal operation.
- **Preconditions**:
  - Both `Taxi` objects must be valid.
  - `Taxi::name()` should not throw (i.e. the internal state of each `Taxi` must be well‑formed).

---

## Examples

### Example 1: Basic Equality Check

```cpp
#include <iostream>

struct Taxi {
    Taxi(const std::string &n) : m_name(n) {}
    std::string name() const { return m_name; }
private:
    std::string m_name;
};

static bool isSameTaxiTrip(const Taxi &lhs, const Taxi &rhs) {
    // TODO: verify – currently only compares the taxi names
    return lhs.name() == rhs.name();
}

int main() {
    Taxi taxiA("YellowCab-123");
    Taxi taxiB("YellowCab-123");
    Taxi taxiC("CityTaxi-789");

    std::cout << std::boolalpha;
    std::cout << "A vs B: " << isSameTaxiTrip(taxiA, taxiB) << "\n"; // true
    std::cout << "A vs C: " << isSameTaxiTrip(taxiA, taxiC) << "\n"; // false

    return 0;
}
```

### Example 2: Filtering Duplicate Trips with STL

```cpp
#include <algorithm>
#include <vector>

// Assume isSameTaxiTrip and Taxi are defined as above.

std::vector<Taxi> taxiLog = {
    Taxi("A"), Taxi("B"), Taxi("A"), Taxi("C"), Taxi("B")
};

// Remove consecutive duplicates by name
auto newEnd = std::unique(taxiLog.begin(), taxiLog.end(), isSameTaxiTrip);
taxiLog.erase(newEnd, taxiLog.end());

// taxiLog now contains: {"A", "B", "C"}
```

---

## Notes

- **Current behavior**: Only compares `Taxi::name()`. All other trip details (timestamps, routes, passenger count, etc.) are ignored.
- **Limitation**: Two distinct trips by the same taxi (different times or routes) will be considered “the same” if their names match.
- **Potential improvements**:
  - Incorporate a unique trip ID or timestamp into the comparison.
  - Compare additional fields (e.g., start/end coordinates).
  - Cache a hash of the taxi name or implement a custom identifier for large-scale data sets to optimize performance.
- **Thread safety**: This function is stateless and thread-safe, assuming `Taxi::name()` itself is thread-safe.

---

*See also:* `Taxi::name()`, `std::unique`, `std::equal`
```

# isSameIncidence

```markdown
# `MergeUtil::isSameIncidence`

## Overview
`isSameIncidence` determines whether two `QVariant` instances representing reservation-related data refer to the same incidence (i.e., the same reservation target). It first validates that both variants hold compatible reservation-derived types and then compares the underlying reservation targets. For `LodgingReservation` objects, the method also checks that the stored check-in/check-out dates match, accounting for cases where incremental updates may adjust the exact time of day.

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `lhs` | `const QVariant &` | The first reservation variant to compare. Must contain a reservation-compatible type (e.g., `Reservation`, `LodgingReservation`). |
| `rhs` | `const QVariant &` | The second reservation variant to compare. Must contain a reservation-compatible type. |

## Returns
- **Type**: `bool`
- **Description**: Returns `true` if both variants represent the same reservation incidence (same target entity and, for `LodgingReservation`, identical dates); otherwise, returns `false`.

## Exceptions / Errors
- The function does not throw exceptions. However, it returns `false` if:
  - The user type of `lhs` and `rhs` differ.
  - Either variant cannot be converted to a `Reservation`.
  - The instances represent different reservation targets.
  - For `LodgingReservation`, the check-in or check-out dates differ.

## Examples

### Example 1: Comparing two flight reservations
```cpp
QVariant flight1 = JsonLd::toVariant<Reservation>(flightReservationA);
QVariant flight2 = JsonLd::toVariant<Reservation>(flightReservationB);

if (MergeUtil::isSameIncidence(flight1, flight2)) {
    qDebug() << "Both variants refer to the same flight reservation.";
} else {
    qDebug() << "Different flight reservations.";
}
```

### Example 2: Lodging reservations with incremental updates
```cpp
QVariant hotelUpdate = JsonLd::toVariant<LodgingReservation>(updatedHotelReservation);
QVariant hotelOriginal = JsonLd::toVariant<LodgingReservation>(originalHotelReservation);

if (MergeUtil::isSameIncidence(hotelUpdate, hotelOriginal)) {
    qDebug() << "Same lodging reservation incidence (dates match despite possible time drift).";
} else {
    qDebug() << "Different lodging reservations or dates differ.";
}
```

## Notes
- The function relies on `JsonLd::canConvert` and `JsonLd::convert` to safely interpret the `QVariant` contents as `Reservation` objects.
- Lodging reservations are treated specially since their check-in/check-out times are stored directly in the reservation. Dates must match exactly to be considered the same, although minor differences in the time of day (for incremental updates) are tolerated by first checking `MergeUtil::isSame`.
- The comparison ultimately delegates to `MergeUtil::isSame` on the `reservationFor()` target, meaning it focuses on the entity being reserved rather than the enclosing reservation metadata.
- This method is intended for merge logic where duplicate or overlapping bookings must be detected reliably even when incremental updates adjust ancillary fields.
```

# mergeValue

```markdown
# `mergeValue`

---

## Overview

`mergeValue` is a helper function that intelligently merges two `Airline` objects into a single, consolidated representation. Internally, it leverages a JSON‑LD based merge strategy to unify all semantic properties and then applies a string‑quality heuristic to pick the most appropriate airline name.

---

## Function Signature

```cpp
static Airline mergeValue(const Airline &lhs, const Airline &rhs);
```

---

## Parameters

| Name | Type                | Description                                                                                   |
| ---- | ------------------- | --------------------------------------------------------------------------------------------- |
| lhs  | `const Airline&`    | The **left** (primary) `Airline` instance to be merged.                                        |
| rhs  | `const Airline&`    | The **right** (secondary) `Airline` instance to be merged.                                     |

Both parameters are passed by constant reference and remain unmodified by this function.

---

## Returns

**Type:** `Airline`  
**Description:**  
A new `Airline` object that contains:

1. **All merged semantic properties** from `lhs` and `rhs`, as computed by `JsonLdDocument::apply`.
2. A `name` field chosen by `StringUtil::betterString(lhs.name(), rhs.name())`, ensuring the most informative or descriptive name is retained.

---

## Exceptions / Errors

This function may propagate exceptions thrown by its underlying operations:

| Source                                | Possible Exceptions                                    | When It Happens                                                                        |
| ------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `JsonLdDocument::apply(lhs, rhs)`     | - JSON parsing errors<br>- Semantic merge conflicts     | If the JSON‑LD documents are invalid or incompatible.                                   |
| `.value<Airline>()` on an `optional`  | `std::bad_optional_access`                              | If the optional returned by `apply` is empty (no `Airline` value present).             |
| `StringUtil::betterString(...)`       | - Allocation failures<br>- Custom utility exceptions    | If there is an error computing or converting the “better” string.                       |

---

## Examples

### Example 1: Simple Name Resolution

```cpp
#include "Airline.h"
#include "JsonLdDocument.h"
#include "StringUtil.h"

// Construct two partial Airline objects:
Airline lhs;
lhs.setIataCode("XY");
lhs.setName("AirXpress");

Airline rhs;
rhs.setIataCode("XY");
rhs.setName("Air Express International");

// Merge them:
Airline merged = mergeValue(lhs, rhs);

// After merge:
//   merged.getIataCode() == "XY"
//   merged.getName()     == "Air Express International"
```

### Example 2: Merging Detailed JSON‑LD Records

```cpp
#include "Airline.h"
#include "JsonLdDocument.h"

// 'lhs' has detailed contact info but only a generic name:
Airline lhs = Airline::fromJsonLd(R"({
  "@context": "https://schema.org",
  "@type": "Airline",
  "iataCode": "AB",
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+1-800-123-4567",
    "contactType": "Reservations"
  },
  "name": "AB Airways"
})");

// 'rhs' has a more descriptive name but lacks contact details:
Airline rhs = Airline::fromJsonLd(R"({
  "@context": "https://schema.org",
  "@type": "Airline",
  "name": "AB Airways Elite"
})");

// Perform the merge:
Airline result = mergeValue(lhs, rhs);

// Resulting object 'result' will have:
//   - The contactPoint from 'lhs'
//   - The name "AB Airways Elite" (chosen as more descriptive)
```

---

## Notes

- **JSON‑LD Merge Strategy**  
  The core of the merge is `JsonLdDocument::apply(lhs, rhs)`. This uses JSON‑LD semantics to unify all structured data fields, ensuring no loss of semantic meaning.

- **Name Selection Heuristic**  
  After merging the underlying JSON‑LD model, `StringUtil::betterString(lhs.name(), rhs.name())` decides which `name` to keep. Typical heuristics include:
  - Prefer non‑empty over empty.
  - Prefer the longer/more specific string.
  - Fall back to first argument if both are equally valid.

- **Immutability of Inputs**  
  Both `lhs` and `rhs` are passed by `const&` and are never modified. The merge is purely functional, returning a brand‑new `Airline` instance.

- **Entity Consistency**  
  It is recommended that `lhs` and `rhs` represent the same real‑world airline (e.g., matching IATA codes). Merging semantically unrelated objects may yield unpredictable or conflicting results.

---

*End of Documentation*
```

# mergeValue

## Overview
`mergeValue` is a helper function designed to reconcile two `QDateTime` objects by favoring values associated with a specific timezone context. It primarily ensures that timezones are preserved when merging data, preferring timezone-aware instances over ambiguous local or UTC representations.

## Parameters
- `const QDateTime &lhs`  
  The left-hand operand in the merge. This is one of the candidates to return, typically representing an existing or base value.

- `const QDateTime &rhs`  
  The right-hand operand in the merge. This often represents a newly received or overriding value that should be considered for selection.

## Returns
- `QDateTime`  
  Returns the preferred `QDateTime` between `lhs` and `rhs` according to the following rules:
  1. If both values are valid and specify a timezone (`Qt::TimeZone`), prefer the one whose timezone is not UTC.
  2. Otherwise, if only one value is timezone-aware while the other is not, return the timezone-aware value.
  3. If neither condition is met (e.g., both are invalid, both are non-timezone aware, or both are UTC), `lhs` is returned by default because the second condition falls back to evaluating the first operand when the right-hand side lacks timezone information.

## Exceptions/Errors
- This function does not throw exceptions or signal errors. It assumes that `QDateTime` instances are valid or invalid and relies on Qt’s internal validity checks.

## Examples

### Example 1: Prefer timezone-aware value over naive datetime
```cpp
QDateTime baseValue = QDateTime::currentDateTime(); // local time (no timezone spec)
QDateTime updatedValue = QDateTime::fromString("2023-07-21T10:00:00+02:00", Qt::ISODate);
updatedValue.setTimeSpec(Qt::TimeZone);

QDateTime result = mergeValue(baseValue, updatedValue);
// result == updatedValue, because it carries explicit timezone information
```

### Example 2: Prefer non-UTC timezone when both are timezone-aware
```cpp
QDateTime lhs = QDateTime::fromString("2023-07-21T08:00:00Z", Qt::ISODate);
lhs.setTimeSpec(Qt::TimeZone);
lhs.setTimeZone(QTimeZone::utc());

QDateTime rhs = QDateTime::fromString("2023-07-21T10:00:00+02:00", Qt::ISODate);
rhs.setTimeSpec(Qt::TimeZone);
rhs.setTimeZone(QTimeZone("Europe/Berlin"));

QDateTime result = mergeValue(lhs, rhs);
// result == rhs, because rhs has a non-UTC timezone while lhs is UTC
```

## Notes
- The function leans heavily on Qt’s timezone machinery. It expects that timezone-aware `QDateTime` objects have been explicitly set with `Qt::TimeZone` and an accompanying `QTimeZone`.
- The logic is intentionally simple to serve use cases where data merges should favor richer timezone context while otherwise preserving the left-hand context as a fallback.
- Neither operand is modified; the function simply returns whichever value meets the preferred conditions best.

# mergeValue

```markdown
# `mergeValue`

## Overview
`mergeValue` produces a consolidated `Person` object by merging attributes from two source `Person` instances. It relies on `JsonLdDocument::apply` to merge the underlying JSON-LD representation and then ensures the resulting `Person` carries the most appropriate name data by choosing the “better” strings for family name, given name, and full name. This is useful in scenarios where you need to reconcile duplicate person entries with overlapping or conflicting metadata.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `lhs` | `const Person &` | The first `Person` instance, typically representing the “primary” source of truth. |
| `rhs` | `const Person &` | The second `Person` instance whose data may enhance or override fields from `lhs`. |

## Returns
**Type:** `Person`

A new `Person` instance that combines the merged JSON-LD representation with the best family name, given name, and display name determined by `StringUtil::betterString`. The result preserves the more meaningful or complete textual values for each name component.

## Exceptions / Errors
- `std::bad_optional_access` (or equivalent) if `JsonLdDocument::apply(lhs, rhs)` does not contain a value for conversion to `Person`. This can occur if the underlying merge fails or the merged document is not compatible with the `Person` schema.

## Examples

### Example 1: Merging overlapping profiles
```cpp
Person alicePrimary = makePrimaryPerson();
Person aliceSupplemental = makeSupplementalPerson();

Person merged = mergeValue(alicePrimary, aliceSupplemental);
// merged will now contain a merged JSON-LD document plus the best available
// name fields from the two sources.
```

### Example 2: Resolving a partially populated contact entry
```cpp
Person contactFromDirectory = getDirectoryPerson();
Person contactFromUserInput = getUserSubmittedPerson();

Person resolved = mergeValue(contactFromDirectory, contactFromUserInput);
// `resolved` now contains the combined metadata and keeps the most reliable names.
```

## Notes
- `JsonLdDocument::apply(lhs, rhs)` is responsible for combining the JSON-LD structure from both `Person` instances; any conflict resolution beyond name fields depends on that implementation.
- `StringUtil::betterString` determines which text value to keep—often preferring non-empty strings, longer strings, or strings deemed “better” by locale-aware heuristics. This ensures names are merged intelligently rather than simply taken from one source.
- The method assumes that both `Person` inputs are valid and that the merged document can be interpreted as a `Person`. Callers should handle or guard against exceptions if the merge might fail.
- Because the method returns a new `Person`, it does not mutate the original inputs, making it safe to use in functional or immutable workflows.
```

# mergeSubjectOf

```markdown
## `mergeSubjectOf`

### Overview
`mergeSubjectOf` takes two lists of `QVariant` values (usually representing observed subjects) and merges them into a single, alphabetically sorted list of unique `QString` entries. It validates that every variant in each list is a string; otherwise, it provides a defensive fallback without attempting to merge incompatible data.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `lhs` | `const QVariantList &` | The left-hand list of `QVariant` entries to include in the merged result. Intended to contain string variants representing subjects. |
| `rhs` | `const QVariantList &` | The right-hand list of `QVariant` entries to include in the merged result. Also expected to be string variants. |

### Returns
- **Type**: `QVariantList`
- **Description**: A sorted list of unique `QString` subjects drawn from both input lists. If the inputs contain any non-`QString` variants, the function conservatively returns either the non-empty input list or the other input when one is empty.

### Exceptions / Errors
- The function does **not throw** exceptions.
- It defensively checks every `QVariant`; if any variant has a type other than `QString`, it aborts merging and returns the non-empty input list (or the other list if the first is empty). This prevents propagation of invalid data.

### Examples
```cpp
QVariantList lhs{QStringLiteral("math"), QStringLiteral("science")};
QVariantList rhs{QStringLiteral("science"), QStringLiteral("history")};

QVariantList merged = mergeSubjectOf(lhs, rhs);
// merged == {"history", "math", "science"}
```

```cpp
QVariantList lhs{QStringLiteral("math")};
QVariantList rhs{42}; // not a QString

QVariantList merged = mergeSubjectOf(lhs, rhs);
// rhs contains a non-QString, so mergeSubjectOf returns lhs (since rhs is non-empty)
// merged == {"math"}
```

### Notes
- Internally, the function uses a `std::set<QString>` to both deduplicate and sort subjects.
- The returned `QVariantList` retains the sorted order inherited from the set iteration.
- The method is optimized for early exit on type mismatch: it avoids unnecessary processing when either list contains invalid entries.
- If one input list is empty, the function simply returns the validated other list (subject to the same type checks).
```

# ticketTokenSize

```markdown
# `ticketTokenSize`

## Overview
`ticketTokenSize` is a utility helper that determines the length of data encapsulated in a `QVariant` when the stored type is either a `QString` or a `QByteArray`. It is typically used to inspect tokens or binary blobs wrapped in `QVariant` without knowing their exact type in advance. Unrecognized QVariant types are treated as having zero size.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `v` | `const QVariant &` | The variant holding the token or blob whose size is required. The function inspects the actual stored type and returns the corresponding byte/character count when possible. |

## Returns
| Type | Description |
|------|-------------|
| `int` | The number of characters (for `QString`) or bytes (for `QByteArray`) contained in the variant. Returns `0` if the variant holds a different type or is invalid. |

## Exceptions/Errors
This function does not throw exceptions. It safely handles unsupported variants by returning `0`.

## Examples

### Example 1: Measuring a string token
```cpp
QVariant stringToken(QStringLiteral("access-token-123"));
int size = ticketTokenSize(stringToken);
// size == 16
```
Used when you want to log or validate the length of a textual token wrapped in a `QVariant`.

### Example 2: Inspecting a binary token
```cpp
QVariant binaryToken(QByteArray::fromHex("4a6f7921"));
int size = ticketTokenSize(binaryToken);
// size == 4
```
Useful in contexts where binary tokens or signatures are stored as variants and you need to know the raw byte length for protocol framing or diagnostics.

## Notes
- The function only recognizes `QString` and `QByteArray` types (`QMetaType::QString`, `QMetaType::QByteArray`). Other types will yield a size of `0`.
- This is a lightweight helper ideal for guards and assertions in places where token length matters but the exact variant type may vary.
- The function relies on `QVariant::userType()` instead of `type()` to avoid ambiguity between compatible Qt meta-types (e.g., Unicode strings).

# mergeValue

```markdown
# `mergeValue`

## Overview
`mergeValue` is a helper function that merges two `Ticket` objects (`lhs` and `rhs`) into a single, consolidated `Ticket`. Under the hood, it uses JSON‑LD merging (via `JsonLdDocument::apply`) to combine all the structured fields of the tickets. After the JSON‑LD merge, it applies special logic to resolve which `ticketToken` to keep:

1. **Prefer non‑URL tokens over URL tokens.**  
   If the merged ticket’s token type is `Token::Url` but the left‑hand ticket (`lhs`) has a non‑URL (and non‑Unknown) token, the function will override the URL with `lhs`’s token.

2. **Choose the larger token when both are non‑URL.**  
   If both `lhs` and `rhs` have non‑URL (and non‑Unknown) tokens, the function picks the one whose data length is greater (measured by the helper `ticketTokenSize`).

All other fields are merged according to standard JSON‑LD semantics.

```cpp
static Ticket mergeValue(const Ticket &lhs, const Ticket &rhs);
```

---

## Parameters

| Name  | Type               | Description                                                                                       |
|-------|--------------------|---------------------------------------------------------------------------------------------------|
| `lhs` | `const Ticket &`   | The left‑hand (primary) `Ticket` to merge.                                                        |
| `rhs` | `const Ticket &`   | The right‑hand (secondary) `Ticket` to merge.                                                     |

---

## Returns

| Type   | Description                                                                                          |
|--------|------------------------------------------------------------------------------------------------------|
| `Ticket` | A new `Ticket` containing the merged fields from `lhs` and `rhs`, with the `ticketToken` chosen according to the rules above. |

---

## Exceptions / Errors

- **JSON‑LD Conversion Failure**  
  The call to `JsonLdDocument::apply(lhs, rhs).value<Ticket>()` may throw (for example, if the merged JSON‑LD document is invalid or missing required ticket fields).  
- No other exceptions are thrown by `mergeValue` itself.

---

## Examples

### Example 1: Preferring a Barcode (non‑URL) Token over a URL Token
```cpp
// Create a Ticket with a URL token
Ticket urlTicket;
urlTicket.setTicketTokenType(Token::Url);
urlTicket.setTicketToken(QVariant(QStringLiteral("https://example.com/ticket/abc123")));

// Create a Ticket with a barcode (non‑URL) token
Ticket barcodeTicket;
barcodeTicket.setTicketTokenType(Token::Barcode);
barcodeTicket.setTicketToken(QVariant(QStringLiteral("BARCODE-9876543210")));

// Merge: since lhs (barcodeTicket) has a non-URL token, it overrides the URL from rhs.
Ticket merged = mergeValue(barcodeTicket, urlTicket);

assert(merged.ticketTokenType() == Token::Barcode);
assert(merged.ticketToken().toString() == QStringLiteral("BARCODE-9876543210"));
```

### Example 2: Selecting the Longer Binary Token Between Two Non‑URL Tokens
```cpp
// Left ticket with a small binary token
QByteArray smallData = QByteArray::fromHex("01ff");
Ticket lhs;
lhs.setTicketTokenType(Token::Barcode);
lhs.setTicketToken(QVariant(smallData));

// Right ticket with a larger binary token
QByteArray bigData = QByteArray::fromHex("01ff02ee03dd");
Ticket rhs;
rhs.setTicketTokenType(Token::Barcode);
rhs.setTicketToken(QVariant(bigData));

// Merge: both are non-URL and non-Unknown; pick the token with more bytes (rhs).
Ticket merged = mergeValue(lhs, rhs);

assert(merged.ticketTokenType() == Token::Barcode);
assert(merged.ticketToken().toByteArray() == bigData);
```

---

## Notes

- **JSON‑LD Merge Logic**  
  `JsonLdDocument::apply(lhs, rhs)` performs a full JSON‑LD merge of all semantic fields. Calling `.value<Ticket>()` then deserializes the merged representation into a `Ticket`.
- **Token‑Selection Rules**  
  - A token of type `Token::Unknown` is treated as “absent” and will never override a valid (non‑Unknown) token.  
  - URL tokens (`Token::Url`) are only kept if neither ticket offers a valid non‑URL token.
- **Dependency on `ticketTokenSize`**  
  The function uses `ticketTokenSize(const QVariant&)` to compare the length of `QString` or `QByteArray` tokens. Unrecognized variant types are considered length 0. See `ticketTokenSize` docs for details.
- **Thread‑Safety & Side Effects**  
  This function does not modify its inputs (`lhs` or `rhs`) and returns a brand‑new `Ticket` instance. It is safe to call from multiple threads, provided `Ticket` and `JsonLdDocument` themselves are thread‑safe for const access.
```


# merge

## `merge`

---

### Overview

`MergeUtil::merge` is a recursive, type-aware strategy for combining two `QVariant` values into a single, semantically richer representation. It handles simple scalar values, Qt gadget structs (via `Q_GADGET`), and nested object graphs produced by JSON‑LD derived types such as `Airline`, `Ticket`, `Person`, and `Reservation`. During the merge, the function:

- Prefers the non-null value when one operand is null.
- Ensures only compatible types (identical or gadget subtypes) are merged, logging a warning and returning an empty variant on mismatch.
- Honors domain-specific rules such as choosing the most recently modified `Reservation`.
- Delegates to specialized helpers like `mergeValue` and `mergeSubjectOf` when appropriate.
- Recurses into gadget properties to achieve a deep merge where each stored property is merged individually.

This makes `merge` suitable for synthesizing updated objects from partial payloads, resolving conflicts, and maintaining semantic richness in JSON‑LD-derived data.

---

### Parameters

| Name | Type | Description |
| --- | --- | --- |
| `lhs` | `const QVariant &` | The left-hand (primary) value to merge. May hold primitive or gadget-derived data. |
| `rhs` | `const QVariant &` | The right-hand (secondary) value to merge. When both variants are compatible, it contributes the newer or higher-quality data. |

Both variants are treated as immutable inputs and merged into a newly constructed result.

---

### Returns

**Type:** `QVariant`  
**Description:**  
A merged variant that represents the best combined knowledge from `lhs` and `rhs`. Depending on the runtime types, the return value may be:

- A scalar produced by `mergeValue` (e.g., for `Airline`, `Person`, `Ticket`, `QDateTime`), where heuristics pick the most informative claim.
- One of the operands (typically `rhs`) when a gadget property hierarchy indicates that `rhs` is a subtype of `lhs`.
- A deep merge of gadget properties where each stored property is individually merged.
- A default-constructed (null) variant if a type mismatch was detected and cannot be resolved.

---

### Exceptions / Errors

- The function does **not throw** but may log warnings via `qCWarning(Log)` when it encounters incompatible types that are neither identical nor gadget subtypes. In such cases, it returns an empty `QVariant`.
- If `mergeValue` or other helpers (e.g., JSON‑LD conversions) throw exceptions, those propagate out to the caller. Notably, `.value<...>()` or JSON utilities may throw if the underlying data is invalid or missing.

---

### Examples

#### Example 1: Merging partially overlapping `Airline` data
```cpp
Airline primary;
primary.setIataCode("XY");
primary.setName("AirXpress");

Airline secondary;
secondary.setIataCode("XY");
secondary.setName("Air Express International");
secondary.setUrl("https://www.airexpress.com");

QVariant merged = MergeUtil::merge(QVariant::fromValue(primary), QVariant::fromValue(secondary));
// Resulting variant contains an Airline whose name is "Air Express International"
// and whose URL is preserved from the secondary record.
```

#### Example 2: Keeping the newest `Reservation`
```cpp
Reservation older = ...; // modifiedTime = 2023-01-10T09:00:00Z
Reservation newer = ...; // modifiedTime = 2023-01-11T12:30:00Z

QVariant merged = MergeUtil::merge(QVariant::fromValue(older), QVariant::fromValue(newer));
// The function detects both are Reservation gadgets, compares modification times,
// and returns `newer` because its `modifiedTime()` is more recent.
```

#### Example 3: Deep merging gadgets with subject lists
```cpp
Person lhs;
lhs.setName("Alex");
lhs.setSubjectOf({"math", "science"});

Person rhs;
rhs.setJobTitle("Engineer");
rhs.setSubjectOf({"science", "history"});

QVariant merged = MergeUtil::merge(QVariant::fromValue(lhs), QVariant::fromValue(rhs));
// The resulting Person has:
// - name "Alex" (carried from lhs if rhs is missing a better name)
// - jobTitle "Engineer" (from rhs)
// - subjectOf merged into {"history", "math", "science"} via mergeSubjectOf
```

---

### Notes

- **Type Compatibility Checks:** The merge only proceeds when `lhs` and `rhs` have the same `typeId()` or when either is a gadget subtype of the other (`isSubType`). Otherwise, it logs a warning and returns an empty variant to signal that nothing could be safely merged.
- **Reservation Timestamp Heuristic:** When merging `Reservation` instances, the variant with the newer `modifiedTime()` wins. This ensures updates are driven by recency.
- **Simple Scalar Handling:** For builtin types and JSON‑LD objects with dedicated merge helpers (`Airline`, `Person`, `Ticket`, `QDateTime`, etc.), `mergeValue` or string heuristics (`StringUtil::betterString`) determine the final result.
- **Gadget Property Merge:** When the merged type is a gadget, `merge` iterates through each stored property. It either merges recursively or applies domain-specific helpers (e.g., `mergeSubjectOf` for subject lists). By writing back into a gadget copy, it performs a deep merge while preserving the gadget’s meta-object semantics.
- **Null-Handling:** If either operand is null, the other is returned immediately. This provides a quick path for default propagation.
- **Subtype Favoring:** When the runtime user types differ but `rhs` is a subtype of `lhs`, the function switches to using `rhs` as the merge target (`res = rhs`) before iterating properties. This ensures specific gadget implementations are preserved.
- **Warning on Mismatch:** `qCWarning(Log)` is emitted for type mismatches, aiding debugging when incompatible data is accidentally merged.

This comprehensive merging utility is ideal for consolidating JSON‑LD-like object trees in synchronization flows, caching layers, or merge-on-write systems where intelligent field-level merging is required.

# mergeIncidence

```markdown
# `MergeUtil::mergeIncidence`

Merge two Schema.org “reservation” or “incidence” QVariants by dispatching to the appropriate merge strategy for lodging, transportation reservations, or falling back to a generic merge.

---

## Overview

`mergeIncidence` inspects the JSON‑LD type of the first variant (`res`) and performs a specialized merge with the second variant (`other`):

1. **LodgingReservation**  
   - Merges check‑in and check‑out times using `mergeValue`.
   - Merges the nested `reservationFor` property via `MergeUtil::merge`.
2. **TrainReservation, BusReservation, BoatReservation, FlightReservation**  
   - Extracts the common `Reservation::reservationFor` object.
   - Merges that trip information via `MergeUtil::merge` and writes it back into the reservation.
3. **Generic Reservation**  
   - If it is any other `Reservation` type (but not the above subtypes), returns `res` unchanged.
4. **Fallback**  
   - Delegates to the generic `MergeUtil::merge(res, other)` for all other JSON‑LD/QVariant types.

This function centralizes how we reconcile two reservation‐style JSON‑LD objects so that date/time ranges and nested “reservationFor” objects are merged correctly.

---

## Function Signature

```cpp
QVariant MergeUtil::mergeIncidence(const QVariant &res,
                                   const QVariant &other);
```

---

## Parameters

| Name    | Type               | Description                                                                                       |
|:-------:|:-------------------|:--------------------------------------------------------------------------------------------------|
| `res`   | `const QVariant&`  | The primary QVariant wrapping a JSON‑LD object. Must be one of LodgingReservation, any transport‑reservation subtype, or generic Reservation. |
| `other` | `const QVariant&`  | The secondary QVariant to merge into `res`. Should represent the same reservation/incidence type. |

---

## Returns

**Type:** `QVariant`  
**Description:**  
A new QVariant containing the merged object. The contained type is the same “shape” as `res` (e.g. LodgingReservation, FlightReservation or a generic Reservation), with times and nested `reservationFor` fields reconciled.

---

## Exceptions / Errors

`mergeIncidence` itself does not explicitly throw custom exceptions, but underlying calls may throw in error conditions:

| Source                                  | Possible Errors / Exceptions                           | When It Happens                                                                                     |
|-----------------------------------------|---------------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `QVariant::value<T>()`                  | `std::bad_any_cast` or `std::bad_variant_access`        | If the variant does not actually contain the expected type (e.g. not a LodgingReservation).         |
| `JsonLd::convert<Reservation>(res)`     | Conversion errors / assertions                          | If `res` is malformed or cannot be interpreted as a Reservation.                                     |
| `mergeValue(...)`                       | See **mergeValue** docs                                 | If merging two time‐range values fails (invalid date/time ranges, JSON‑LD issues).                 |
| `MergeUtil::merge(...)`                 | See **MergeUtil::merge** docs                           | If merging two nested JSON‑LD objects yields semantic conflicts or type mismatches.                 |
| `JsonLdDocument::writeProperty(...)`    | JSON‑LD write errors / assertions                       | If writing the merged property back into the QVariant fails.                                         |

> **Note:** Consumers should catch `std::exception` (or more specific exceptions) when the input JSON‑LD or QVariant types cannot be guaranteed.

---

## Examples

### Example 1: Merging Two Lodging Reservations

```cpp
#include <QVariant>
#include "MergeUtil.h"
#include "JsonLdDocument.h"
#include "LodgingReservation.h"
#include "Place.h"

void exampleMergeLodging() {
    // Build two LodgingReservation objects with overlapping dates
    LodgingReservation hotelA;
    hotelA.setCheckinTime(QDateTime::fromString("2023-08-01T15:00:00Z", Qt::ISODate));
    hotelA.setCheckoutTime(QDateTime::fromString("2023-08-05T11:00:00Z", Qt::ISODate));
    hotelA.setReservationFor(Place::fromJsonLd(R"({
      "@type": "Place",
      "name": "Downtown Hotel"
    })"));

    LodgingReservation hotelB;
    hotelB.setCheckinTime(QDateTime::fromString("2023-08-02T16:30:00Z", Qt::ISODate));
    hotelB.setCheckoutTime(QDateTime::fromString("2023-08-06T10:00:00Z", Qt::ISODate));
    hotelB.setReservationFor(Place::fromJsonLd(R"({
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "123 Main St"
      }
    })"));

    QVariant varA = QVariant::fromValue(hotelA);
    QVariant varB = QVariant::fromValue(hotelB);

    // Perform the merge
    QVariant mergedVar = MergeUtil::mergeIncidence(varA, varB);

    // Unpack the result and inspect
    LodgingReservation mergedHotel = mergedVar.value<LodgingReservation>();
    // mergedHotel.checkinTime()  == mergeValue(2023‑08‑01T15:00Z, 2023‑08‑02T16:30Z)
    // mergedHotel.checkoutTime() == mergeValue(2023‑08‑05T11:00Z, 2023‑08‑06T10:00Z)
    // mergedHotel.reservationFor() contains both name & address fields.
}
```

---

### Example 2: Merging Two Flight Reservations

```cpp
#include <QVariant>
#include "MergeUtil.h"
#include "FlightReservation.h"
#include "Reservation.h"

void exampleMergeFlight() {
    // A FlightReservation with a partial 'reservationFor' trip
    FlightReservation flight1 = FlightReservation::fromJsonLd(R"({
      "@type": "FlightReservation",
      "reservationFor": {
        "@type": "Flight",
        "flightNumber": "AB123"
      }
    })");

    // Another FlightReservation providing additional departure/arrival info
    FlightReservation flight2 = FlightReservation::fromJsonLd(R"({
      "@type": "FlightReservation",
      "reservationFor": {
        "@type": "Flight",
        "departureAirport": {
          "@type": "Airport",
          "iataCode": "JFK"
        },
        "arrivalAirport": {
          "@type": "Airport",
          "iataCode": "LAX"
        }
      }
    })");

    QVariant var1 = QVariant::fromValue(flight1);
    QVariant var2 = QVariant::fromValue(flight2);

    // Merge just the 'reservationFor' sub‑object
    QVariant mergedVar = MergeUtil::mergeIncidence(var1, var2);

    // The merged variant still holds a FlightReservation
    FlightReservation mergedFlight = mergedVar.value<FlightReservation>();

    // mergedFlight.reservationFor().flightNumber() == "AB123"
    // mergedFlight.reservationFor().departureAirport().iataCode() == "JFK"
    // mergedFlight.reservationFor().arrivalAirport().iataCode()   == "LAX"
}
```

---

## Notes & Implementation Details

1. **Type Dispatch via JSON‑LD**  
   - Uses `JsonLd::isA<T>()` to detect exact subtypes (LodgingReservation, TrainReservation, etc.).  
   - Falls back on `JsonLd::canConvert<Reservation>()` to detect a generic Reservation.

2. **Time‐Range Merging**  
   - For lodging reservations, `mergeValue(lhs.checkinTime(), rhs.checkinTime())` and similarly for `checkoutTime()`.  
   - See [`mergeValue`](#) for details on how date/time ranges are reconciled.

3. **Nested ReservationFor Merge**  
   - Transportation reservations extract the common `Reservation::reservationFor()` (usually a `Flight`, `TrainTrip`, etc.) and merge it via `MergeUtil::merge(...)`.  
   - The merged sub‑object is written back using `JsonLdDocument::writeProperty`.

4. **Stability & Determinism**  
   - Underlying merges (`mergeValue`, `MergeUtil::merge`) are designed to yield stable results regardless of argument ordering.

5. **Fallback Behavior**  
   - If none of the specialized cases match, the call is forwarded to `MergeUtil::merge(res, other)`, which applies a generic JSON‑LD merge strategy.

6. **Error Handling**  
   - Type‐mismatch during `.value<T>()` or `.convert<T>()` can throw; ensure input QVariants are well‑formed.  
   - Merging JSON‑LD models may log warnings or errors under the hood but does not throw user‑defined exceptions.

---

*End of `mergeIncidence` documentation.*  
```


# isMinimalCancelationFor

# `isMinimalCancelationFor`

```cpp
bool isMinimalCancelationFor(
    const Reservation &res,
    const Reservation &cancel
);
```

## Overview

`isMinimalCancelationFor` determines whether a given **cancellation** record (`cancel`) represents the *minimal* cancellation event for an original reservation (`res`). A *minimal cancellation* in this context means:

1. The cancellation record is actually marked as cancelled.
2. It refers to the *same* reservation (by reservation number).
3. It is a standalone cancellation (i.e. not part of a re‑booking chain).
4. The cancellation happened *before* the original reservation’s start time.

This check is typically used to filter out spurious or non‑terminal cancellation entries when reconciling or auditing reservation lifecycles.

---

## Parameters

| Name     | Type                    | Description                                                                                     |
| -------- | ----------------------- | ----------------------------------------------------------------------------------------------- |
| `res`    | `const Reservation&`    | The original reservation to test against.                                                      |
| `cancel` | `const Reservation&`    | The reservation‑record that *may* represent a cancellation of `res`.                           |

---

## Return Value

| Type   | Description                                                                                         |
| ------ | --------------------------------------------------------------------------------------------------- |
| `bool` | `true` if **all** minimal‐cancellation criteria are met; `false` otherwise.                          |

---

## Exceptions / Error Handling

- **None.**  
- All checks are performed via value queries on `Reservation` and utility functions; no exceptions are thrown.
- It is the caller’s responsibility to ensure that `res` and `cancel` are valid, fully‑constructed `Reservation` objects.

---

## Examples

Below are two practical examples showing common usage scenarios.

### Example 1: Valid Minimal Cancellation

```cpp
#include <QDateTime>
#include <iostream>

// Assume Reservation has a constructor and setters for the sake of example:
Reservation original;
original.setReservationNumber("ABC123");
original.setStartDateTime(QDateTime::fromString("2023-10-15T09:00:00", Qt::ISODate));

Reservation cancelRec;
cancelRec.setReservationNumber("ABC123");
cancelRec.setReservationStatus(Reservation::ReservationCancelled);
cancelRec.setModifiedTime(QDateTime::fromString("2023-10-14T18:30:00", Qt::ISODate));
cancelRec.setReservationFor(Reservation());  // Indicates no re‑booking target

bool result = isMinimalCancelationFor(original, cancelRec);
std::cout << std::boolalpha
          << "Is minimal cancellation? " << result << "\n";
// Output: Is minimal cancellation? true
```

### Example 2: Non‑minimal Cases

```cpp
#include <QDateTime>
#include <iostream>

Reservation original;
original.setReservationNumber("XYZ789");
original.setStartDateTime(QDateTime::fromString("2023-11-01T14:00:00", Qt::ISODate));

// Case A: Status not cancelled
Reservation wrongStatus = original;
wrongStatus.setReservationStatus(Reservation::ReservationConfirmed);
wrongStatus.setModifiedTime(QDateTime::currentDateTime());
bool a = isMinimalCancelationFor(original, wrongStatus);
// a == false

// Case B: Number mismatch
Reservation mismatchNumber = original;
mismatchNumber.setReservationStatus(Reservation::ReservationCancelled);
mismatchNumber.setReservationNumber("DIFFERENT");
mismatchNumber.setModifiedTime(QDateTime::currentDateTime());
bool b = isMinimalCancelationFor(original, mismatchNumber);
// b == false

// Case C: Cancellation after the start time (too late)
Reservation lateCancel = original;
lateCancel.setReservationStatus(Reservation::ReservationCancelled);
lateCancel.setModifiedTime(QDateTime::fromString("2023-11-01T15:00:00", Qt::ISODate));
bool c = isMinimalCancelationFor(original, lateCancel);
// c == false

std::cout << std::boolalpha
          << "Wrong status: "   << a << "\n"
          << "Number mismatch: " << b << "\n"
          << "Late cancel: "     << c << "\n";
```

---

## Notes

- **Dependency**  
  This function leverages the helper **`equalAndPresent(lhs, rhs)`** (see documentation) to ensure both that the reservation number is non‑empty *and* exactly matches (case‑sensitively by default).

- **Time‑zone & Validity**  
  It is assumed that both `res.startDateTime()` (via `SortUtil::startDateTime(res)`) and `cancel.modifiedTime()` are comparable `QDateTime` instances in a consistent time‑zone context. An invalid `cancel.modifiedTime()` will cause an immediate `false` result.

- **Re‑booking Chain**  
  By requiring `cancel.reservationFor().isNull()`, we exclude any cancellation entries that have been “chained” or redirected into a new reservation (i.e. partial reschedules).

- **Complexity**  
  All checks are O(1) field‑access and simple comparisons (string equality + timestamp comparison). This is extremely cheap and suitable for bulk filtering.

- **Thread Safety**  
  Read‑only operations on `Reservation` and `QDateTime` are thread‑safe provided no concurrent writes occur.

---

*End of documentation for `isMinimalCancelationFor`.*

# isCompatibleLocationChange

# `isCompatibleLocationChange`

Determines whether two reservation objects are compatible for a location‐change operation based on their types. This function treats **train** and **bus** reservations interchangeably (i.e., they are compatible with each other) and treats **flight** reservations exclusively (i.e., only flight-to-flight changes are allowed).

---

## Overview

The `isCompatibleLocationChange` function inspects two `QVariant` instances—each expected to wrap a reservation object—and returns whether they belong to the same “location-change category.” Specifically:

- **TrainReservation** and **BusReservation** are considered part of the same category.
- **FlightReservation** is its own category.
- All other type combinations are considered **incompatible**.

---

## Function Signature

```cpp
static bool isCompatibleLocationChange(const QVariant &lhs,
                                       const QVariant &rhs);
```

---

## Parameters

| Name | Type           | Description                                                                 |
| ---- | -------------- | --------------------------------------------------------------------------- |
| `lhs`| `const QVariant &` | A `QVariant` wrapping the first reservation. Should be a TrainReservation, BusReservation, or FlightReservation. |
| `rhs`| `const QVariant &` | A `QVariant` wrapping the second reservation. Should be a TrainReservation, BusReservation, or FlightReservation. |

---

## Return Value

| Type  | Description                                                                                               |
| ----- | --------------------------------------------------------------------------------------------------------- |
| `bool`| **`true`** if both reservations belong to the same compatible category:<br>- Both are TrainReservation or BusReservation (mixed or same).<br>- Both are FlightReservation.<br>**`false`** otherwise. |

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- If either `QVariant` does not wrap a supported reservation type, `JsonLd::isA<…>` will simply return `false`, causing the function to return `false`.

---

## Usage Examples

### Example 1: Train ↔ Bus (Compatible)

```cpp
#include <QVariant>
#include "JsonLd.h"
#include "TrainReservation.h"
#include "BusReservation.h"

QVariant trainVar = JsonLd::toVariant(TrainReservation{/* ... */});
QVariant busVar   = JsonLd::toVariant(BusReservation{/* ... */});

bool compatible = isCompatibleLocationChange(trainVar, busVar);
// compatible == true, since train and bus share the same category
```

### Example 2: Flight ↔ Flight (Compatible)

```cpp
#include <QVariant>
#include "JsonLd.h"
#include "FlightReservation.h"

QVariant flight1 = JsonLd::toVariant(FlightReservation{/* ... */});
QVariant flight2 = JsonLd::toVariant(FlightReservation{/* ... */});

bool compatible = isCompatibleLocationChange(flight1, flight2);
// compatible == true, both are flights
```

### Example 3: Bus ↔ Flight (Incompatible)

```cpp
#include <QVariant>
#include "JsonLd.h"
#include "BusReservation.h"
#include "FlightReservation.h"

QVariant bus    = JsonLd::toVariant(BusReservation{/* ... */});
QVariant flight = JsonLd::toVariant(FlightReservation{/* ... */});

bool compatible = isCompatibleLocationChange(bus, flight);
// compatible == false, bus (train/bus category) is not compatible with flight category
```

---

## Implementation Notes

- The function uses the helper template `JsonLd::isA<T>(const QVariant &)` to detect if a `QVariant` holds a specific type `T`.
- **Mixed train/bus** changes are allowed; hence the logic groups them under a single boolean (`lhsTrainOrBus` / `rhsTrainOrBus`).
- **Flights** must remain flights for a location-change to be considered valid; there is no mixing allowed between flights and ground-based transportation.
- No additional overhead or lookups are performed beyond the simple type checks—this method is O(1) in time complexity.
- Be sure to include the appropriate headers for `JsonLd`, `TrainReservation`, `BusReservation`, and `FlightReservation` when calling this function.

# hasSameDeparture

# `MergeUtil::hasSameDeparture`

Determines whether two reservation-related `QVariant` objects share the **same departure**—both in terms of date/time and departure location—so they can be considered duplicates or merged in a location‑change workflow. This function enforces that the two reservations are of a compatible type (e.g. train↔bus or flight↔flight), represent the same underlying booking, and depart at the same time/place (with “exact” match if both have precise times, or “city‑level” match if only one has a precise time).

---

## Signature

```cpp
namespace MergeUtil {
    bool hasSameDeparture(const QVariant &lhs,
                          const QVariant &rhs);
}
```

---

## Overview

1. **Compatibility Check**  
   Ensures both reservations belong to the same location‑change category (e.g. train/bus mix allowed, flights only with flights).

2. **Reservation Identity**  
   Converts each `QVariant` into a `Reservation` object and verifies they represent the *same* booking.

3. **Departure Comparison**  
   - **Both have a start time**:  
     *Compare full date/time* and *exact* location match.
   - **Only one (or neither) has a start time**:  
     *Compare date only* and *city‑level* location match.
   - If neither has sufficient timing information, returns `false`.

---

## Parameters

| Parameter | Type                 | Description                                                                                                                                                 |
| --------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lhs`     | `const QVariant &`   | First reservation wrapped in a `QVariant` (e.g. JSON‑LD object containing a `Reservation`, departure time/location, etc.).                                  |
| `rhs`     | `const QVariant &`   | Second reservation wrapped in a `QVariant` (same expectations as `lhs`).                                                                                    |

---

## Returns

| Return Type | Description                                                                                                                                              |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bool`      | `true` if **all** of the following are met:  
> 1. The two reservations are compatible for location changes (train/bus or flight↔flight).  
> 2. They represent the *same* reservation (same booking ID and core fields).  
> 3. Their departure date/time and location match (see exact vs. city‑level rules).  
> Otherwise, returns `false`. |

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- If a `QVariant` cannot be converted into a `Reservation` (or lacks required fields), subsequent checks (`isSameReservation`, `SortUtil`, `LocationUtil`) will simply yield `false`, causing an overall `false` return.
- All helper calls (e.g. `JsonLd::convert`, `SortUtil::hasStartTime`) are assumed not to throw.

---

## Usage Examples

### Example 1: Exact DateTime & Location Match (Train/Bus)

Two bus or train reservations for the same booking ID, departing at the same exact date/time and station:

```cpp
#include <QVariant>
#include "MergeUtil.h"
#include "JsonLd.h"
#include "Reservation.h"
#include "SortUtil.h"
#include "LocationUtil.h"

// Build two JSON‑LD variants for the same train booking
Reservation trainA{/* id="T123", startTime="2023-11-01T09:00", departureLocation=Station("NYC") */};
Reservation trainB{/* id="T123", startTime="2023-11-01T09:00", departureLocation=Station("NYC") */};

QVariant varA = JsonLd::toVariant(trainA);
QVariant varB = JsonLd::toVariant(trainB);

bool same = MergeUtil::hasSameDeparture(varA, varB);
// same == true (compatible category, same booking, exact date/time & location)
```

---

### Example 2: City‑Level Match When One Lacks Precise Time (Flight)

A flight reservation that has a precise departure time vs. another flight for the same day but missing time details—cities must match, exact airport differences are ignored:

```cpp
#include <QVariant>
#include "MergeUtil.h"
#include "JsonLd.h"
#include "Reservation.h"

// Flight with precise start time
Reservation flightA{/* id="F456", startTime="2023-12-24T15:30", departureLocation=Airport("JFK") */};
// Flight with only date (no precise time)
Reservation flightB{/* id="F456", startTime="",          departureLocation=Airport("John F. Kennedy Intl") */};

QVariant varA = JsonLd::toVariant(flightA);
QVariant varB = JsonLd::toVariant(flightB);

bool same = MergeUtil::hasSameDeparture(varA, varB);
// same == true (flights are same booking, same calendar date, departure cities match at CityLevel)
```

---

## Notes & Implementation Details

- **Compatibility Check**  
  Internally calls `isCompatibleLocationChange(lhs, rhs)`, which groups train/bus together and treats flights as a separate category.

- **Reservation Identity**  
  Uses `JsonLd::convert<Reservation>(…)` and `isSameReservation(lhsRes, rhsRes)` to ensure both variants refer to the exact same booking (same reservation ID, guest, date, etc.).

- **Departure Matching Rules**  

  | Scenario                                      | Time Comparison            | Location Comparison                    |
  |-----------------------------------------------|----------------------------|----------------------------------------|
  | Both have precise start times (`hasStartTime`)| Full `DateTime` equality   | `LocationUtil::Exact`                  |
  | One or none has precise start time            | Date‑only equality         | `LocationUtil::CityLevel`              |
  | Neither has start time (no date info)         | ―                          | ― → Always `false`                     |

- **Helper Utilities**  
  - **`SortUtil::hasStartTime` / `startDateTime`**: Check existence and fetch the start date/time.  
  - **`LocationUtil::departureLocation`**: Extract departure location from the JSON‑LD object.  
  - **`LocationUtil::isSameLocation`**: Compare locations at exact or city level.

- **Headers to Include**  
  ```cpp
  #include "MergeUtil.h"
  #include "JsonLd.h"
  #include "SortUtil.h"
  #include "LocationUtil.h"
  #include "Reservation.h"
  ```

- **Performance**  
  All checks are simple type conversions or field comparisons—O(1) time complexity.

---

*End of `MergeUtil::hasSameDeparture` documentation.*

# hasSameArrival

# `hasSameArrival`

Determines whether two reservation-related `QVariant` instances represent the same arrival when considering compatible location changes, matching reservations, and arrival timing/location details. This function is particularly useful when merging or deduplicating arrival information, ensuring that two records actually refer to the same arrival despite potential differences in timezone precision or transportation mode.

---

## Overview

`MergeUtil::hasSameArrival` returns `true` only if both `lhs` and `rhs`:

1. Are compatible for a location change (e.g., train↔bus or flight↔flight).
2. Represent the same reservation (`Reservation` objects compare equal via `isSameReservation`).
3. Share identical arrival timing and location semantics:
   - If both have end times, they must match exactly, and arrival locations must be identical (using `LocationUtil::Exact`).
   - If only one has an end time, their dates must match, and arrival locations are compared at the city level (using `LocationUtil::CityLevel`).

Any violation of these criteria results in `false`.

---

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `lhs` | `const QVariant &` | The first reservation-related `QVariant`. Expected to wrap a reservation object (e.g., `TrainReservation`, `BusReservation`, `FlightReservation`). |
| `rhs` | `const QVariant &` | The second reservation-related `QVariant`. Same type expectations as `lhs`. |

---

## Returns

| Type | Description |
| ---- | ----------- |
| `bool` | `true` if both variants describe the same arrival with compatible reservation data and matching time/location semantics; `false` otherwise. |

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- If either `QVariant` cannot be converted to the expected `Reservation` type (via `JsonLd::convert<Reservation>`), the comparison will result in `false`.
- Any incompatibility detected by `isCompatibleLocationChange` or `isSameReservation` short-circuits to `false`.

---

## Examples

### Example 1: Exact-match arrivals with end times

```cpp
QVariant trainArrival1 = ...; // wrapped reservation with end time 2024-04-01T10:00 and arrival station A
QVariant trainArrival2 = ...; // wrapped same reservation with identical end time and station

if (MergeUtil::hasSameArrival(trainArrival1, trainArrival2)) {
    // true because reservations match and arrival times/locations are identical
}
```

### Example 2: Flight arrivals compared at city level (one missing precise end time)

```cpp
QVariant flightA = ...; // contains precise arrival datetime and airport code
QVariant flightB = ...; // same reservation but only date-level information

if (MergeUtil::hasSameArrival(flightA, flightB)) {
    // true when date matches and cities are the same (city-level comparison)
}
```

---

## Notes

- Relies on `isCompatibleLocationChange` to ensure transportation modes allow comparison (Train ⇆ Bus allowed, flight only with flight).
- Converts both variants to `Reservation` instances using `JsonLd::convert<Reservation>` before comparing via `isSameReservation`.
- Uses `SortUtil::hasEndTime`, `SortUtil::endDateTime`, and `LocationUtil::arrivalLocation` to inspect timing and location data.
- When both records carry an end time, strict equality (datetime + exact location) is enforced via `LocationUtil::Exact`.
- When only one record has an end time, comparison is relaxed to matching dates and city-level locations (`LocationUtil::CityLevel`), allowing aggregation across less precise data.
- If neither record holds an end time, arrival equality cannot be determined and the function returns `false`.
- Safe for concurrent usage as it performs read-only comparisons.

# registerComparator

```markdown
# `registerComparator`

## Overview
`registerComparator` is a utility function within `MergeUtil` that ensures a custom comparison function is registered for a specific type, identified by its `metaTypeId`. This comparison function is later used to determine the ordering of `QVariant` objects during merge operations. The function maintains `s_mergeCompareFuncs` as a sorted container keyed by `metaTypeId`, enabling efficient lookup and insertion.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `metaTypeId` | `int` | Unique identifier of the type whose comparison behavior is being customized. Typically the value returned by `QMetaType::Type` or `QMetaType::type()`. |
| `func` | `std::function<bool(const QVariant&, const QVariant&)> &&` | Rvalue reference to the comparator that orders two `QVariant` instances representing values of the given meta type. The function should return `true` if the first value is considered "less than" the second. |

## Returns
- **Type**: `void`
- **Description**: This method does not return a value. It either updates an existing comparator for the `metaTypeId` or inserts a new entry in the sorted storage.

## Exceptions/Errors
- May throw if `func` contains a throwing callable (e.g., during move or invocation) or if underlying container operations (`std::lower_bound`, `insert`) throw due to allocation failures. There are no explicit error checks in the implementation.

## Examples

### Example 1: Registering a comparator for strings
```cpp
MergeUtil::registerComparator(QMetaType::QString, [](const QVariant &a, const QVariant &b) {
    return a.toString() < b.toString();
});
```
Use case: Ensures that merge operations on string columns use case-sensitive lexicographic ordering.

### Example 2: Registering a comparator for custom structs
```cpp
MergeUtil::registerComparator(myCustomMetaTypeId, [](const QVariant &a, const QVariant &b) {
    const MyStruct lhs = a.value<MyStruct>();
    const MyStruct rhs = b.value<MyStruct>();
    return lhs.key < rhs.key;
});
```
Use case: Register a comparator for a user-defined type to control how merge algorithms order complex payloads.

## Notes
- The method relies on `s_mergeCompareFuncs` being a sorted sequence keyed by `metaTypeId`, so it uses `std::lower_bound` to find the insertion point efficiently.
- If an entry with the target `metaTypeId` already exists, the stored comparator is overwritten. Otherwise, a new entry is inserted while maintaining sort order.
- Moving `func` into storage avoids unnecessary copies when registering lambdas or functors.
- Because this function manipulates a static/shared container, it should be called before merge operations rely on the comparator; it is not thread-safe unless external synchronization is provided.
```

# registerComparator

```markdown
# `registerComparator<T>`

## Overview
`registerComparator<T>` is a convenient template helper within `MergeUtil` that registers a strong-typed comparison routine for a specific `QMetaType`. It accepts a comparator that operates directly on values of type `T` and wraps it into a `QVariant`-aware comparator before delegating to the lower-level `registerComparator(int, std::function<...>&&)`. This allows higher-level merge operations to compare stored `QVariant` payloads without manually extracting their typed values.

## Template Parameters
| Name | Description |
|------|-------------|
| `T` | The type whose comparison behavior is being registered. It must be registered with Qt’s meta-type system so that `QVariant::value<T>()` is valid. |

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `func` | `bool(*)(const T&, const T&)` | Pointer to a function that compares two instances of `T`. It should return `true` if the first argument is considered less-than the second, following the same strict weak ordering semantics expected by standard comparison routines. |

## Returns
- **Type**: `void`
- **Description**: This function does not return a value. It forwards the wrapped comparator to `MergeUtil::registerComparator(int, std::function<...>&&)`, ensuring the comparator is stored for the corresponding meta-type identifier for use in merge logic.

## Exceptions/Errors
- Any exception thrown by `std::function` operations (e.g., allocation failures while capturing `func`) will propagate.
- If the provided function pointer is null or invalid, invoking the comparator later may result in undefined behavior.
- Underlying container operations performed by `registerComparator(int, ...)` (e.g., `insert`, `std::lower_bound`) may throw if memory allocations fail.

## Examples

### Example 1: Registering a comparator for integers
```cpp
MergeUtil::registerComparator<int>([](const int &a, const int &b) {
    return a < b;
});
```
Use case: Ensures that merging integer columns uses standard numeric ordering without needing to manually extract values from `QVariant`.

### Example 2: Custom struct ordering
```cpp
MergeUtil::registerComparator<MyStruct>([](const MyStruct &lhs, const MyStruct &rhs) {
    return lhs.priority < rhs.priority;
});
```
Use case: When merge results need to prioritize rows based on a custom struct’s member, this registers a comparator that orders `QVariant` instances by their `MyStruct::priority` field.

## Notes
- The function captures the type-specific comparator in a lambda that extracts `T` values from `QVariant` instances via `QVariant::value<T>()`.
- It forwards the meta-type identifier obtained from `qMetaTypeId<T>()` to the underlying comparator registry so that all `QVariant`s holding type `T` use the provided ordering.
- Because it relies on static storage within `MergeUtil`, registration should happen before concurrent merge operations or be synchronized externally for thread safety.
- If a comparator for `qMetaTypeId<T>()` already exists, this call overwrites the previous comparator with the new one.
- This helper simplifies registering comparators for user-defined types registered with Qt’s meta-type system without manually handling `QVariant` conversion.
```