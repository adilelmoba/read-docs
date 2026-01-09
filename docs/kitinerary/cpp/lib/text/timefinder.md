# isSeparator

```markdown
# `isSeparator`

Determine whether a given character should be treated as a separator (i.e. not part of a letter, digit, or the colon character).

---

## Overview

`isSeparator` is a small utility function that checks if a single `QChar` is _not_ a digit, _not_ a letter, and _not_ the ASCII colon (`:`). This is useful when parsing strings into tokens (for example, splitting on punctuation or whitespace) while preserving the colon as a valid non‐separator (often used in time stamps or key‐value constructs).

---

## Function Signature

```cpp
static bool isSeparator(QChar c);
```

---

## Parameters

| Name | Type   | Description                                                                 |
| ---- | ------ | --------------------------------------------------------------------------- |
| `c`  | `QChar` | The character to test.                                                      |

---

## Returns

**Type:** `bool`  

- `true` if `c` **is not** a digit, **not** a letter, and **not** the ASCII colon (`:`).  
- `false` if `c` is a digit (`0–9`), a letter (`A–Z, a–z` as well as other Unicode letters), or the ASCII colon.

---

## Exceptions / Errors

This function does **not** throw any exceptions. It performs only simple character tests (`QChar::isDigit()`, `QChar::isLetter()`) and a direct comparison against `QLatin1Char(':')`.

---

## Examples

### 1. Splitting a timestamp-like string into numeric parts

```cpp
#include <QString>
#include <QVector>
#include <QChar>
#include <QDebug>

// Suppose this function is in class MyParser
static bool isSeparator(QChar c)
{
    return !c.isDigit() && !c.isLetter() && c != QLatin1Char(':');
}

QVector<QString> splitTimestamp(const QString& input)
{
    QVector<QString> parts;
    QString current;

    for (QChar ch : input) {
        if (MyParser::isSeparator(ch)) {
            if (!current.isEmpty()) {
                parts.append(current);
                current.clear();
            }
        } else {
            current.append(ch);
        }
    }
    if (!current.isEmpty())
        parts.append(current);

    return parts;
}

int main()
{
    QString timestamp = "2023:03:15 14-30-00";
    auto fields = splitTimestamp(timestamp);

    // fields → ["2023", "03", "15", "14", "30", "00"]
    qDebug() << fields;
}
```

### 2. Filtering out punctuation (except colon) from a QString

```cpp
#include <QString>
#include <QDebug>

static bool isSeparator(QChar c)
{
    return !c.isDigit() && !c.isLetter() && c != QLatin1Char(':');
}

QString filterSeparators(const QString& text)
{
    QString result;
    for (QChar ch : text) {
        if (!isSeparator(ch))
            result.append(ch);
    }
    return result;
}

int main()
{
    QString message = "User@domain.com: Welcome!!!";
    QString filtered = filterSeparators(message);
    // filtered → "Userdomaincom:Welcome"
    qDebug() << filtered;
}
```

---

## Notes

- **Colon Exception**: The ASCII colon (`:`) is _not_ considered a separator. This behavior is intentional—common in parsing times (`"hh:mm"`), scopes (`"Class:Member"`), or key/value pairs (`"key: value"`).
- **Unicode Letters**: `QChar::isLetter()` returns `true` for all Unicode letters (not just ASCII). Thus, accented letters or letters from other scripts are _not_ treated as separators.
- **Fullwidth Punctuation**: Only the ASCII colon (`0x3A`) is exempted. A fullwidth colon (`U+FF1A`) or other similar Unicode punctuation will _be_ treated as a separator.
- **Performance**: The function is `static` and inlines three very fast checks. There is zero heap allocation and no exception overhead.
- **Thread Safety**: Purely functional and stateless—safe to call from any thread.

---
```

# find

```markdown
## `TimeFinder::find`

### Overview
`TimeFinder::find` is responsible for parsing a given piece of text to discover date and time expressions. It first attempts to identify time-like tokens and, if successful, proceeds to detect date components before merging all detected fragments into a consistent result set. The identified entries are stored in the instance’s `m_results` structure for later use.

### Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `text` | `QStringView` | Read-only view of the input text that may contain date and/or time expressions to be located. |

### Returns
This method returns `void`. Results are stored internally in the `TimeFinder` instance and can be accessed through its result-accessor methods.

### Exceptions/Errors
This method does not throw exceptions. Any errors related to parsing or invalid data should be handled within helper methods like `findTimes`, `findDates`, or `mergeResults`.

### Examples
```cpp
TimeFinder finder;
finder.find(u"Meeting at 3 PM on March 15");
// After this call, finder.m_results contains the parsed date/time for "3 PM on March 15".
```

```cpp
QString text = u"Deadline is tomorrow at 23:59.";
TimeFinder finder;
finder.find(text);
// Provided `findTimes` detects "23:59", `findDates` may interpret "tomorrow", and `m_results` holds the combined result.
```

### Notes
- `m_results` is cleared at the beginning of the method, ensuring each invocation starts with an empty result set.
- `findTimes` is called first; only if time-like fragments are found does the method proceed to `findDates`. This optimizes date parsing by skipping it when no times are present.
- `mergeResults` consolidates the individual date and time fragments into coherent `QDateTime` instances stored in `m_results`.
- Optional debug logging (guarded by `TIMEFINDER_DEBUG`) outputs each detected `dateTime` along with its positional metadata (`begin`, `end`).

# findSingularTime

```markdown
# `TimeFinder::findSingularTime`

## Overview
Scans the given text for exactly one time literal and returns it as a `QTime`. Internally, this method invokes the `find(QStringView)` routine to populate the internal `m_results` list of date/time matches. If **exactly one** match is found and that match is of type `QTime`, the method returns the extracted time. Otherwise, it returns a default-constructed (invalid) `QTime`.

## Function Signature
```cpp
QTime TimeFinder::findSingularTime(QStringView text);
```

---

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `text` | `QStringView` | The input text to scan for a single time literal. The view must remain valid for the duration of the call. |

---

## Returns

- **Type**: `QTime`
- **Description**:  
  - If **exactly one** date/time token is recognized **and** that token is a time (`QMetaType::QTime`), returns the parsed `QTime`.  
  - Otherwise returns a default-constructed `QTime`, which is invalid (i.e. `QTime::isValid() == false`).

---

## Exceptions / Errors

This function itself does not explicitly throw. However, any exceptions raised by the underlying `find(text)` call (for example, from Qt’s regex engine) will propagate outwards according to Qt’s exception-safety guarantees.

---

## Examples

### Example 1: Single valid time in text
```cpp
#include <QDebug>
#include <QTime>
#include <QStringView>

// Suppose TimeFinder is already set up with patterns to recognize "HH:mm" times.
TimeFinder finder;
finder.addPattern(QRegularExpression(R"(\b(?<hour>\d{1,2}):(?<minute>\d{2})\b)"));

QStringView sentence = u"The meeting starts at 14:30 tomorrow.";
QTime result = finder.findSingularTime(sentence);

if (result.isValid()) {
    qDebug() << "Found time:" << result.toString();  // Output: "Found time: 14:30"
} else {
    qDebug() << "No single valid time found.";
}
```

### Example 2: No time or multiple times found
```cpp
#include <QDebug>
#include <QStringView>

TimeFinder finder;
finder.addPattern(QRegularExpression(R"(\b(?<hour>\d{1,2}):(?<minute>\d{2})\b)"));

// Case A: No time present
QStringView textA = u"Nothing to see here.";
QTime noTime = finder.findSingularTime(textA);
qDebug() << "No time valid?" << !noTime.isValid();  // true

// Case B: Ambiguous – two times present
QStringView textB = u"Breakfast at 08:00, lunch at 12:30.";
QTime ambiguous = finder.findSingularTime(textB);
qDebug() << "Ambiguous time valid?" << !ambiguous.isValid();  // true
```

---

## Notes
- **Result population**: Internally, `find(text)` fills `m_results` with every date/time match found in `text`. Each entry holds a `QVariant` (`dateTime`) which may contain a `QDate`, `QTime` or `QDateTime`.
- **Type check**: We guard on `m_results[0].dateTime.userType() == QMetaType::QTime` to ensure that the lone match is indeed a time, not a date or full date/time.
- **Invalid `QTime`**: A default-constructed `QTime` object is invalid and can be checked via `QTime::isValid()`. This is the sentinel value used to indicate “no unique time found.”
- **Thread safety**: This method is not inherently thread‑safe if the same `TimeFinder` instance is shared across threads, since it mutates `m_results`.
- **Performance**: Calling `findSingularTime` clears and repopulates `m_results` on each invocation. For bulk processing of many snippets, consider reusing patterns and batching calls to avoid repeated regex compilation.

---
```

# findTimes

```markdown
# `TimeFinder::findTimes`

```cpp
void TimeFinder::findTimes(QStringView text);
```

---

## Overview

The `findTimes` method scans a block of text for time expressions in a variety of localized formats (e.g. `"14:30"`, `"2:30 PM"`, `"오후 3시 15분"`, `"下午3點15分"`, etc.). Each valid occurrence is:

1. Normalized to a 24‑hour [`QTime`](https://doc.qt.io/qt-5/qtime.html),
2. Recorded along with its start/end positions in the original text,
3. Appended to the instance’s internal results list (`m_results`).

This makes it easy to extract and standardize times from free‑form text in multiple languages and notations.

---

## Signature

```cpp
void TimeFinder::findTimes(QStringView text);
```

---

## Parameters

| Name   | Type           | Description                                      |
|--------|----------------|--------------------------------------------------|
| `text` | `QStringView`  | The input text to scan for time expressions.     |

---

## Return Value

This function returns **void**.  
All discovered time matches are stored as `Result` objects in the private member `m_results`. Each `Result` contains:

| Member      | Type    | Description                                           |
|-------------|---------|-------------------------------------------------------|
| `dateTime`  | `QTime` | The parsed time, normalized to 24‑hour format.        |
| `begin`     | `int`   | The start index (inclusive) of the matched substring. |
| `end`       | `int`   | The end index (exclusive) of the matched substring.   |

---

## Exceptions / Errors

- **No exceptions are thrown.**  
- Malformed matches (e.g., hour > 23, minute > 59, conflicting AM/PM markers) are **silently discarded**.  
- If no further time pattern matches at the current scan position, the method returns immediately.

---

## Usage Examples

### Example 1: Basic 24‑Hour and 12‑Hour Parsing

```cpp
#include <QDebug>
#include "TimeFinder.h"

int main()
{
    TimeFinder finder;
    QString text = u"Meeting times: 09:30, 14:45, and 6:15 PM.";
    finder.findTimes(text);

    for (const auto &r : finder.results()) {
        qDebug() << "Found time:" << r.dateTime.toString("HH:mm")
                 << "at positions" << r.begin << "-" << r.end;
    }
    return 0;
}
```

**Expected output:**
```
Found time: "09:30" at positions 16-21
Found time: "14:45" at positions 23-28
Found time: "18:15" at positions 34-40
```

---

### Example 2: Internationalized Formats (Korean & Chinese)

```cpp
#include <QDebug>
#include "TimeFinder.h"

int main()
{
    TimeFinder finder;
    QString multiLang = u"설명회는 오후 3시15분에 시작됩니다. 會議於上午10點30分結束。";
    finder.findTimes(multiLang);

    for (const auto &r : finder.results()) {
        qDebug() << "Time found:" << r.dateTime.toString("HH:mm")
                 << "range" << r.begin << "-" << r.end;
    }
    return 0;
}
```

**Expected output:**
```
Time found: "15:15" range 7-14
Time found: "10:30" range 20-27
```

---

## Notes & Implementation Details

1. **Pattern Sets**  
   - **`rxTimes[]`**: Array of `QRegularExpression` patterns for various hour/minute formats (Japanese, Korean, Chinese, Western-style, etc.).  
   - **`rxApSuffixes[]`**: Array of smaller regexes to capture AM/PM suffixes in Latin (`am`, `pm`), Arabic, Greek, and single‑letter variants.

2. **Two‑Stage Matching**  
   - **Stage 1**: Find an hour/minute pattern at the current index.  
   - **Stage 2**: Immediately after, attempt to match an AM/PM suffix (anchored at the end of the time match).

3. **Scan Optimization**  
   - On the first successful pattern match, the code remembers which `rxTimes` pattern succeeded. Subsequent iterations try that pattern first to reduce backtracking.

4. **Separator Validation**  
   - Ensures that the character immediately following a match is a valid separator (or end of text). This prevents false positives in strings like `"202105"`.

5. **24‑Hour Normalization Rules**  
   - If an AM marker is present and `hour == 12`, converts to `0`.  
   - If a PM marker is present and `hour < 12`, adds `12`.  
   - Hours outside `0–23` or minutes outside `0–59` are discarded.

6. **Robustness**  
   - Discards matches with both AM and PM markers present.  
   - Ignores partial/ambiguous matches silently (no crash, no log spam).

7. **Thread‑Safety**  
   - `QRegularExpression` is reentrant and implicitly shared, so multiple threads can call `findTimes` on separate `TimeFinder` instances safely.

8. **Performance Considerations**  
   - Regex objects are stored in `static const` arrays to avoid repeated compilation overhead.  
   - Early exit strategy: if no pattern matches at a given scan index, the function returns immediately.

---

By using `findTimes`, you can reliably extract, normalize, and locate time expressions from multilingual and multipattern text sources with minimal additional parsing logic.
```

# l result = fa

```markdown
# `monthToNumber`

Convert a month representation (either a numeric string or a short month name) into its corresponding month number (1–12). If the input cannot be interpreted as a valid month, the function returns `0`.

---

## Overview

The `monthToNumber` function attempts two strategies in order:

1. **Numeric conversion** — Uses `QStringView::toInt(&ok)` to see if the input string is purely numeric.  
2. **Short name lookup** — If numeric conversion fails, it iterates over the 12 months (using the "C" locale) and compares each short month name (e.g., `"Jan"`, `"Feb"`, …) in a case‑insensitive manner.

If neither approach yields a valid month (1 through 12), the function returns `0`.

---

## Function Signature

```cpp
static int monthToNumber(QStringView month);
```

---

## Parameters

| Name    | Type         | Description                                                                                     |
|:-------:|:-------------|:------------------------------------------------------------------------------------------------|
| `month` | `QStringView`| A month representation. Can be either:  
|         |              | • A numeric string (e.g. `"3"`, `"03"`, `"12"`)  
|         |              | • A short month name in the C‑locale (e.g. `"Jan"`, `"feb"`, `"MAR"`)                            |

---

## Returns

| Type | Description                                                                                      |
|:----:|:-------------------------------------------------------------------------------------------------|
| `int`| The 1‑based month number (1 = January, 2 = February, …, 12 = December).  
|     | Returns `0` if the input is neither a valid numeric month nor matches a short month name.         |

---

## Exceptions / Errors

- This function does **not** throw any C++ exceptions.
- No Qt errors are propagated.  
- If the input is invalid (neither convertible to an integer in the range 1–12 nor matching any month short name), the function simply returns `0`.

---

## Examples

```cpp
#include <QStringView>
#include <QDebug>

// Example 1: Numeric strings
qDebug() << monthToNumber("1");    // Outputs: 1
qDebug() << monthToNumber("12");   // Outputs: 12
qDebug() << monthToNumber("03");   // Outputs: 3
qDebug() << monthToNumber("0");    // Outputs: 0   (0 is not a valid month)

// Example 2: Short month names (C‑locale)
qDebug() << monthToNumber("Jan");  // Outputs: 1
qDebug() << monthToNumber("feb");  // Outputs: 2
qDebug() << monthToNumber("MAR");  // Outputs: 3
qDebug() << monthToNumber("Dec");  // Outputs: 12

// Example 3: Invalid input
qDebug() << monthToNumber("Hello"); // Outputs: 0
qDebug() << monthToNumber("");      // Outputs: 0
```

---

## Notes

- **Locale Sensitivity**  
  The function uses `QLocale::c()` (the C‑locale) and `QLocale::ShortFormat` for month names. This ensures English short names (`"Jan"`, `"Feb"`, …). If you need localization support, consider replacing `QLocale::c()` with another `QLocale` instance.

- **Performance**  
  - Numeric parsing (`QStringView::toInt(&ok)`) is O(N) in the length of the string.  
  - If parsing fails, a fixed loop of 12 comparisons is performed. Each comparison is case‑insensitive, but because there are only 12 entries, the cost is negligible in most applications.

- **Return Value `0`**  
  A return value of `0` unambiguously indicates an invalid month. Calling code should check for this sentinel value.

- **Thread Safety**  
  The function itself is thread‑safe; it does not modify any shared mutable state.

---

## Implementation

```cpp
static int monthToNumber(QStringView month)
{
    // 1) Try numeric conversion
    bool ok = false;
    auto num = month.toInt(&ok);
    if (ok) {
        // Return the integer even if it's out of 1–12; caller can validate further if needed.
        return num;
    }

    // 2) Fall back to matching short month names (C‑locale)
    for (int i = 1; i <= 12; ++i) {
        if (QLocale::c()
              .monthName(i, QLocale::ShortFormat)
              .compare(month, Qt::CaseInsensitive) == 0) {
            return i;
        }
    }

    // 3) No match found
    return 0;
}
```
```

# nlike tim

# `TimeFinder::findDates`

## Overview
`TimeFinder::findDates` scans the provided textual data for date patterns and records each valid date it finds into the internal result list (`m_results`). This method is tailored primarily for identifying generated timestamps—typically found in boarding passes—so that they can be excluded later in processing. It currently recognizes only a limited subset of date formats and skips invalid or malformed dates.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `text` | `QStringView` | A view into the text that should be scanned for date occurrences. The method iterates through this view, matching against predefined regular expressions for date formats and extracts any valid dates.

## Returns
`void`

This method does not return a value. Instead, it updates the `TimeFinder` instance’s `m_results` collection with `Result` entries for each valid date found. Each `Result` contains the parsed `QDate`, and the character range (`begin`, `end`) where the date was located.

## Exceptions / Errors
- The method does not throw exceptions.
- Invalid date strings (e.g., February 31st) are detected via `QDate::isValid()` and silently ignored.
- If the provided text contains unsupported date formats, they are simply skipped.

## Examples

### Example 1: Extracting dates from a boarding pass snippet
```cpp
TimeFinder finder;
QString text = "Generated on 05.04.2024 at 12:00 for boarding pass.";
finder.findDates(text);
for (const auto &result : finder.results()) {
    qDebug() << "Found date:" << result.dateTime.toString();
}
```
This produces one result for `2024-04-05`. The method interprets the `dd.mm.yyyy` format and adds it to `m_results`.

### Example 2: Handling textual month names
```cpp
TimeFinder finder;
QString text = "Printed: 17 May 2023. Boarding time: 07.00.";
finder.findDates(text);
```
Here, the method recognizes the `dd Mon yyyy` format (`17 May 2023`), converts `May` to its numeric representation, and stores the corresponding `QDate`.

## Notes
- The method relies on two `QRegularExpression` instances:
  1. `dd.mm.yyyy` (e.g., `05.04.2024`)
  2. `dd Mon yyyy` (e.g., `17 May 2023`, where the month is capitalized and abbreviated)
- `monthToNumber` is used to convert textual month names into integers; if the conversion fails (e.g., unknown month string), the resulting month value is invalid, and the `QDate` validation will prevent that entry from being stored.
- The search loops from the start of the string, and after each match it advances the index to the match’s end, preventing overlapping matches.
- Results are stored as `Result` objects containing:
  - `QDate dateTime`
  - `int begin` – the start index of the matched substring.
  - `int end` – the end index of the matched substring.
- This function is intentionally limited in scope; additional date formats (time zones, different delimiters, etc.) are not supported unless explicitly added to the regex array.

# ate.

```markdown
# `date`

Constructs and returns a `QDate` object for the given year, month, and day.  
This function is a lightweight wrapper around the `QDate(int year, int month, int day)` constructor, centralizing your date‑creation logic and improving readability.

---

## Signature

```cpp
QDate date(int year, int month, int day);
```

---

## Parameters

| Name  | Type | Description                                                  |
|:------|:-----|:-------------------------------------------------------------|
| year  | int  | The calendar year (e.g. `2023`). Must lie within Qt’s valid range. |
| month | int  | The month (1–12).                                            |
| day   | int  | The day of the month (1–31).                                 |

---

## Returns

**QDate**  
A `QDate` instance representing the specified date.  
If the supplied components do not form a valid date (e.g. April 31), the returned `QDate` will be invalid (`QDate::isValid()` returns `false`).

---

## Exceptions / Errors

- **No C++ exceptions thrown.**  
- If the combination of `year`, `month`, and `day` is out of range or not a real calendar date, the resulting `QDate` is invalid.  
- Qt’s `QDate` class enforces a proleptic Gregorian calendar in the approximate range `1752‑01‑01` to `7999‑12‑31`. Dates outside that span will likewise yield an invalid object.  

Always verify validity with `QDate::isValid()` before performing further date operations.

---

## Examples

### Example 1: Creating and formatting a valid date

```cpp
#include <QDate>
#include <QDebug>

QDate d1 = date(2023, 12, 31);
if (d1.isValid()) {
    // Prints: "2023-12-31"
    qDebug() << d1.toString(Qt::ISODate);
}
```

### Example 2: Detecting an invalid date

```cpp
#include <QDate>
#include <QDebug>

QDate d2 = date(2021, 2, 29);
if (!d2.isValid()) {
    qWarning() << "Invalid date provided!";
    // Handle error...
}
```

---

## Notes

- This helper simply delegates to the `QDate(int, int, int)` constructor under the hood.
- Always call `QDate::isValid()` if there’s any chance the inputs might be out of range or incorrect.
- For advanced date manipulations (adding days, months, etc.), see:
  - `QDate::addDays(int days)`
  - `QDate::addMonths(int months)`
  - `QDate::addYears(int years)`
- Qt uses the Gregorian calendar for **all** dates; leap‐year rules apply as expected.
```

# egin(), m_re

# `TimeFinder::mergeResults()`

---

## Overview

The `mergeResults()` member function of the `TimeFinder` class processes and consolidates adjacent date‐only and time‐only segments in the internal result set. Specifically, it:

1. Sorts the stored time segments by their start position (`begin`).
2. Scans the sorted list for pairs of consecutive segments where:
   - The end of the first segment is immediately followed (by one unit) by the begin of the next.
   - The first segment’s `dateTime` is a **date** (`QMetaType::QDate`).
   - The second segment’s `dateTime` is a **time** (`QMetaType::QTime`).
3. Merges such pairs into a single **date‐time** (`QDateTime`) segment.
4. Erases the now‐redundant time‐only entry.

This transformation is useful when date and time appear separately (e.g. “2023-05-01” immediately followed by “14:30”) and you want a single combined `QDateTime` entry.

---

## Declaration

```cpp
// In TimeFinder.h (or appropriate header)
class TimeFinder {
public:
    void mergeResults();

private:
    std::vector<TimeSegment> m_results; 
    // TimeSegment is a struct containing:
    //    int      begin;      // start position in source
    //    int      end;        // end position in source
    //    QVariant dateTime;   // holds QDate, QTime or QDateTime
};
```

---

## Parameters

This function takes **no** arguments. It operates directly on the private member:

| Name        | Type                          | Description                                             |
|-------------|-------------------------------|---------------------------------------------------------|
| `m_results` | `std::vector<TimeSegment>&`   | Internal list of extracted time/date/time‐only segments.|

---

## Returns

```cpp
void
```

This function does not return a value. It updates `m_results` in place.

---

## Exceptions / Errors

- **Exception Safety**:  
  - The function itself does not throw any exceptions explicitly.
  - Underlying operations (e.g., `std::sort`, `erase`) may throw if memory allocation fails, propagating `std::bad_alloc`.
- **Edge Conditions**:  
  - If `m_results` has zero or one element, no sorting or merging occurs.
  - If date‐only and time‐only segments are not adjacent or properly typed, no merge occurs.

---

## Examples

Below are two practical examples showing how to use `mergeResults()` in a hypothetical `TimeFinder` workflow.

---

### Example 1 – Merging Separate Date and Time Entries

```cpp
#include <QDate>
#include <QTime>
#include <QVariant>
#include <iostream>

// Assume TimeSegment and TimeFinder are defined as above.

int main() {
    TimeFinder finder;

    // Simulate two extracted segments: date-only then time-only
    finder.m_results.push_back({ 0, 9,  QVariant(QDate(2023, 5, 1))  });   // "2023-05-01"
    finder.m_results.push_back({10, 14, QVariant(QTime(14, 30))      });   // "14:30"

    std::cout << "Before merge: " << finder.m_results.size() << " segment(s)\n";
    finder.mergeResults();
    std::cout << "After merge:  " << finder.m_results.size() << " segment(s)\n";

    // Inspect the merged result
    auto merged = finder.m_results.front().dateTime.toDateTime();
    std::cout << "Merged QDateTime: " 
              << merged.date().toString("yyyy-MM-dd").toStdString() << " "
              << merged.time().toString("HH:mm").toStdString()
              << std::endl;

    return 0;
}
```

**Expected Output:**
```
Before merge: 2 segment(s)
After merge:  1 segment(s)
Merged QDateTime: 2023-05-01 14:30
```

---

### Example 2 – No Merge When Non‐Contiguous or Invalid Types

```cpp
#include <QDateTime>
#include <iostream>

int main() {
    TimeFinder finder;

    // Two segments but not contiguous in position
    finder.m_results.push_back({ 0, 9,  QVariant(QDate(2023, 5, 1))  });
    finder.m_results.push_back({15, 19, QVariant(QTime(14, 30))      });

    std::cout << "Segments before merge: " 
              << finder.m_results.size() << "\n";

    finder.mergeResults();

    std::cout << "Segments after merge:  " 
              << finder.m_results.size() << "\n";
    // Still 2 segments because begin/end are not adjacent (9 + 1 != 15)

    return 0;
}
```

**Expected Output:**
```
Segments before merge: 2
Segments after merge:  2
```

---

## Notes

- **Sorting**  
  The function begins with `std::sort(...)` using a lambda comparator on `begin`. This ensures adjacent entries in the list genuinely follow one another in text/source order.
- **Contiguity Check**  
  We require `first.end + 1 == second.begin` to guarantee no gaps (i.e., exactly one character/position between).
- **Type Checking**  
  Uses `QMetaType::QDate` and `QMetaType::QTime` to identify date‐only vs. time‐only segments held in `QVariant`.
- **In‐Place Erase**  
  When a merge occurs, the second (time‐only) entry is erased via `m_results.erase(nextIt)`. Iterators are carefully managed to avoid invalidation.
- **Complexity**  
  - Sorting: O(n log n)  
  - Single pass merge: O(n)  
  Overall: O(n log n) for n segments.
- **Extensibility**  
  If you later need to merge time‐only entries that wrap across midnight or handle timezones, adjust the contiguity and type‐checking logic accordingly.

---

*Document generated on [YYYY‑MM‑DD].*