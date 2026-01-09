# AirportNameTokenizer

# `AirportNameTokenizer` Constructor Documentation

## Overview

The `AirportNameTokenizer` constructor initializes a new tokenizer instance for parsing and extracting tokens from an airport name string. It captures the input text, stores it internally, and immediately positions the tokenizer at the first token by invoking the `advance()` method.

---

## Signature

```cpp
AirportNameTokenizer(QStringView text);
```

---

## Parameters

| Name | Type         | Description                                                      |
|------|--------------|------------------------------------------------------------------|
| text | `QStringView` | A non-owning view of the airport name string to be tokenized. <br> This view must remain valid for the lifetime of the tokenizer instance. |

---

## Returns

This is a constructor; it does **not** return a value. On successful construction, a fully initialized `AirportNameTokenizer` object is created, and the first token (if any) is ready to be consumed.

---

## Exceptions / Error Handling

- The constructor itself does **not** throw any exceptions.
- Any exceptions thrown by the internal call to `advance()` (e.g., due to invalid internal state) will propagate to the caller.
- No validation errors occur here—an empty or whitespace-only `QStringView` simply results in an empty token sequence.

---

## Examples

### Example 1: Simple Airport Name Tokenization

```cpp
#include <QString>
#include "AirportNameTokenizer.h"

int main() {
    // Prepare the airport name
    QString airportName = "John F. Kennedy International Airport";
    
    // Initialize the tokenizer
    AirportNameTokenizer tokenizer{ QStringView(airportName) };
    
    // Iterate through all tokens
    while (tokenizer.hasNext()) {
        QString token = tokenizer.next();
        qDebug() << "Token:" << token;
    }
    
    return 0;
}
```

**Expected Output**  
```
Token: "John"
Token: "F."
Token: "Kennedy"
Token: "International"
Token: "Airport"
```

---

### Example 2: Handling Abbreviations and Punctuation

```cpp
#include <QString>
#include "AirportNameTokenizer.h"

void printTokens(const QString& name) {
    AirportNameTokenizer tokenizer{ QStringView(name) };
    
    qDebug() << "Tokens for:" << name;
    while (tokenizer.hasNext()) {
        qDebug() << " -" << tokenizer.next();
    }
}

int main() {
    printTokens("LAX (Los Angeles Intl.)");
    printTokens("St. John's Intl");
    return 0;
}
```

**Possible Output**  
```
Tokens for: "LAX (Los Angeles Intl.)"
 - "LAX"
 - "("
 - "Los"
 - "Angeles"
 - "Intl."
 - ")"

Tokens for: "St. John's Intl"
 - "St."
 - "John's"
 - "Intl"
```

---

## Notes

- **Internal Text Storage**  
  The constructor stores the incoming `QStringView` in the member variable `m_text`. No deep copy of the string data is made; the view points to the existing string data. Ensure the original string remains in scope and unchanged for the tokenizer’s lifetime.

- **Immediate Token Positioning**  
  Calling `advance()` in the constructor primes the tokenizer so that calls to `hasNext()` and `next()` immediately operate on the first token (if available). If no tokens exist, `hasNext()` returns `false`.

- **Thread Safety**  
  Instances of `AirportNameTokenizer` are **not** thread-safe. Synchronize access if the same instance is used concurrently across threads.

- **Performance Consideration**  
  Since `QStringView` avoids copying large strings, this tokenizer is efficient for parsing long airport names or large batched inputs. However, be mindful of the lifetime of the original string data.

---

*End of Documentation*

# hasNext

# `AirportNameTokenizer::hasNext`

```cpp
bool AirportNameTokenizer::hasNext()
{
    return m_end > m_begin
        && m_begin >= 0
        && m_end >= 0
        && m_end <= m_text.size();
}
```

---

## Overview

The `hasNext()` method lets you know whether there is another “airport name” token available in the input string being scanned by an `AirportNameTokenizer` instance. Internally, it performs simple boundary checks on the tokenizer’s indices to ensure that a subsequent call to `next()` will succeed without accessing memory out of bounds.

---

## Signature

```cpp
bool hasNext();
```

---

## Parameters

This method does **not** take any parameters.

---

## Returns

| Type | Description |
|------|-------------|
| `bool` | `true` if there is at least one more token available to extract; `false` otherwise. |

---

## Exceptions / Error Handling

- **Throws**: _None_  
- **Error Conditions**:  
  - Calling `next()` when `hasNext()` returns `false` leads to undefined behavior (out‑of‑bounds substring or similar).  
  - No internal exceptions are thrown by `hasNext()` itself.

---

## Examples

### Example 1: Tokenizing a Comma‑Separated List of Airport Codes

```cpp
#include <iostream>
#include "AirportNameTokenizer.h"

int main() {
    std::string airports = "JFK,LAX,ORD";
    AirportNameTokenizer tokenizer(airports, ',');
    
    while (tokenizer.hasNext()) {
        std::cout << tokenizer.next() << std::endl;
    }
    
    return 0;
}
```

**Output:**
```
JFK
LAX
ORD
```

---

### Example 2: Handling a Single‑Token String

```cpp
#include <iostream>
#include "AirportNameTokenizer.h"

int main() {
    std::string singleAirport = "Schiphol";
    AirportNameTokenizer tokenizer(singleAirport, ';');
    
    if (tokenizer.hasNext()) {
        std::cout << "Next token is: " << tokenizer.next() << std::endl;
    } else {
        std::cout << "No tokens found." << std::endl;
    }
    
    return 0;
}
```

**Output:**
```
Next token is: Schiphol
```

---

## Notes & Implementation Details

- **Time Complexity:** O(1) — only a handful of integer and size‐checks.
- **Internal State:**  
  - `m_begin` marks the start index of the next token.  
  - `m_end` marks the exclusive end index of the next token.  
  - `m_text`  is the full input string being tokenized.
- **Boundary Conditions Checked:**  
  1. `m_end > m_begin`  
  2. `m_begin >= 0`  
  3. `m_end >= 0`  
  4. `m_end <= m_text.size()`
- **Initialization:** Ensure you construct (or reset) the tokenizer so that `m_begin` and `m_end` are set correctly before calling `hasNext()`.
- **Thread Safety:** This method is _not_ thread‑safe. Concurrent reads/writes to the same tokenizer instance or to the underlying string require external synchronization.
- **Usage Pattern:** Always call `hasNext()` in your loop or conditional before invoking `next()` to safely iterate through all tokens.

# next

# `AirportNameTokenizer::next`

Retrieves the next “airport name” token from the tokenizer’s current position. This method assumes that the tokenizer has already determined there is a valid token (via `hasNext()`) and returns a lightweight `QStringView` pointing into the original string, without copying the characters. After extracting the token, `next()` advances the tokenizer’s internal indices so the subsequent call returns the following token.

## Signature
```cpp
QStringView next();
```

## Parameters
This method does **not** take any parameters.

## Returns
| Type | Description |
|------|-------------|
| `QStringView` | A view of the next token (substring) within the original input string. |

## Exceptions / Error Handling
- **Assert Failure:** Builds with `QT_NO_DEBUG` disabled will trigger `Q_ASSERT(hasNext());` if `next()` is called when there are no more tokens. In release builds, this statement is omitted, so calling `next()` without first checking `hasNext()` results in undefined behavior (potentially reading invalid ranges).
- **Undefined Behavior:** Calling `next()` when `hasNext()` is `false` may result in invalid substring boundaries or out-of-bounds access.

## Examples

### Example 1: Iterating Over Tokens
```cpp
#include <iostream>
#include "AirportNameTokenizer.h"

int main() {
    QString airports = "ATL;PEK;DXB;HND";
    AirportNameTokenizer tokenizer(airports, ';');

    while (tokenizer.hasNext()) {
        QStringView airport = tokenizer.next();
        std::cout << airport.toStdString() << '\n';
    }

    return 0;
}
```
**Output:**
```
ATL
PEK
DXB
HND
```

### Example 2: Conditional Token Consumption
```cpp
#include <iostream>
#include "AirportNameTokenizer.h"

int main() {
    QString airports = "Heathrow";
    AirportNameTokenizer tokenizer(airports, ';');

    if (tokenizer.hasNext()) {
        QStringView airport = tokenizer.next();
        std::cout << "First token: " << airport.toStdString() << std::endl;
    } else {
        std::cout << "No airports found in the string." << std::endl;
    }

    return 0;
}
```
**Output:**
```
First token: Heathrow
```

## Notes
- `next()` internally calls `m_text.mid(m_begin, m_end - m_begin)` to create the `QStringView` and then calls `advance()` to update the tokenizer’s internal `m_begin` and `m_end` indices to the start/end of the next token.
- Always use `hasNext()` before calling `next()` to ensure the next token range is valid.
- The method offers O(1) time complexity because it works with indices without copying the entire token.
- Since it only returns views into the original string, the lifetime of the returned `QStringView` is tied to the lifetime of `m_text`.
- Not thread-safe: concurrent access to the same tokenizer requires external synchronization.

# advance

## Overview

`AirportNameTokenizer::advance()` advances the internal scanning window to the next valid airport-name token in the source text. It skips over separator characters (spaces or slashes), identifies the bounds of the next contiguous name segment, and enforces a minimum token length, recursively skipping over segments that are too short. This method is responsible for keeping the tokenizer’s internal state (`m_begin`/`m_end`) synchronized with the next extractable token.

## Parameters

This method takes **no parameters**. It operates solely on the tokenizer’s internal state:
- `m_text`: The full string being tokenized.
- `m_begin`, `m_end`: Indices used to mark the current token’s start and end.
- `MIN_LENGTH`: A constant (likely defined elsewhere) that bounds the minimum acceptable token length.

## Returns

| Type | Description |
|------|-------------|
| `void` | This method does not return a value; it advances the tokenizer’s internal indices to the next valid token (or exhausts the input). |

## Exceptions / Errors

- **Throws:** _None._  
- **Error Handling:**  
  - The method assumes the tokenizer’s internal indices are in a valid range before it is called (i.e., `0 <= m_begin, m_end <= m_text.size()`).
  - To avoid undefined behavior, callers should ensure that `m_text` does not change concurrently while `advance()` is executing.
  - No explicit error handling is performed; invalid input/state may lead to unexpected behavior elsewhere in the tokenizer.

## Examples

### Example 1: Advancing through airport names manually

```cpp
AirportNameTokenizer tokenizer("  LAX/ SFO  BER ", /* other params */);

// Initially, m_begin and m_end might both point to 0.
tokenizer.advance(); // Skips leading spaces, snaps to "LAX"
QString token1 = tokenizer.currentToken(); // hypothetically returns text between m_begin and m_end

tokenizer.advance(); // Skips "/", spaces, lands on "SFO"
QString token2 = tokenizer.currentToken();

tokenizer.advance(); // Moves to "BER"
QString token3 = tokenizer.currentToken();
```

> Each call to `advance()` moves the tokenizer to the next printable airport name that is not shorter than `MIN_LENGTH`.

### Example 2: Iterating through all valid tokens

```cpp
AirportNameTokenizer tokenizer("NYC / LHR / A / CDG", /* other params */);

while (tokenizer.hasNext()) {
    tokenizer.advance();
    if (tokenizer.hasNext()) {
        qDebug() << tokenizer.currentToken();  // print valid tokens
    }
}
```

> Short tokens such as `"A"` are skipped by `advance()` because they are shorter than `MIN_LENGTH`. The loop continues until the entire string has been consumed.

## Notes

- **Separator Handling:** The method relies on `isSeparator(QChar)` to identify spaces and slashes. All characters between these separators are treated as part of a token.
- **State Advancement:**  
  1. `m_begin` is set to `m_end`, then incremented until a non-separator character is found.  
  2. `m_end` is then advanced from `m_begin+1` until a separator or the end of the text is reached.  
  3. If the resulting substring length is less than `MIN_LENGTH`, `m_begin` is reset to `m_end` and the scan continues in case there’s another token ahead.
- **Recursion:** When the tokenizer reaches a point where `hasNext()` returns `false` but `m_end` is still within the string, `advance()` calls itself recursively to continue scanning until either a valid token is found or the end of the text is reached. This prevents the tokenizer from being stuck on trailing separators or short fragments.
- **Boundary Safety:** `advance()` ensures that `m_begin` never exceeds `m_text.size()` and that `m_end` is always at least one position ahead of `m_begin` before slicing out a token.
- **Performance:** Each call scans characters sequentially, so the time complexity is proportional to the number of characters skipped before the next valid token is found.
- **Usage Pattern:** Typically, `advance()` is called inside a loop guarded by `hasNext()` to move from one token to the next. Callers should retrieve the token between successive calls (e.g., via a hypothetical `currentToken()` method) to process the extracted airport name.

# isSeparator

# `isSeparator`

Determines whether a given character should be treated as a “separator” when tokenizing airport names. In this context, separators are characters that break up tokens—such as whitespace, digits, punctuation, or non‑printable characters.

---

## Overview

The `isSeparator` method is a private helper in the `AirportNameTokenizer` class. It returns `true` if the input character is a space, a numeric digit, a punctuation mark, or any non‑printable character. Otherwise, it returns `false`. This check helps the tokenizer decide where to split an airport name into meaningful tokens.

---

## Signature

```cpp
bool AirportNameTokenizer::isSeparator(QChar c) const
```

---

## Parameters

| Name | Type   | Description                                                                 |
| ---- | ------ | --------------------------------------------------------------------------- |
| `c`  | `QChar`| The character to test. May represent any Unicode code point in a `QString`. |

---

## Returns

| Type     | Description                                                                                                                   |
| -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `bool`   | `true` if the character is one of the following:  
|          | - A whitespace character (`c.isSpace()`)  
|          | - A numeric digit (`c.isNumber()`)  
|          | - A punctuation character (`c.isPunct()`)  
|          | - A non‑printable character (`!c.isPrint()`)  
|          | Otherwise, returns `false`.                                                                                                   |

---

## Exceptions / Errors

This method does **not** throw any exceptions. All checks are performed via `QChar` member functions, which are guaranteed to be noexcept.

---

## Examples

```cpp
#include <QDebug>
#include <QChar>

// Example 1: Common separators
QChar ch1 = ' ';
QChar ch2 = '9';
QChar ch3 = '.';
AirportNameTokenizer tokenizer;
qDebug() << tokenizer.isSeparator(ch1); // true (space)
qDebug() << tokenizer.isSeparator(ch2); // true (digit)
qDebug() << tokenizer.isSeparator(ch3); // true (punctuation)

// Example 2: Non-separator letters and symbols
QChar ch4 = 'A';
QChar ch5 = 'é';
QChar ch6 = '-';
qDebug() << tokenizer.isSeparator(ch4); // false (letter)
qDebug() << tokenizer.isSeparator(ch5); // false (letter with diacritic)
qDebug() << tokenizer.isSeparator(ch6); // true  (hyphen is punctuation)

// Example 3: Control / non-printable characters
QChar ch7 = QChar(0x0001);  // Start of heading, non-printable
qDebug() << tokenizer.isSeparator(ch7); // true
```

---

## Notes

- **Unicode Awareness**:  
  `QChar` correctly handles a wide range of Unicode code points.  
- **Punctuation vs. Hyphens**:  
  The hyphen (`-`) is classified as punctuation by `QChar::isPunct()`; it will be treated as a separator.
- **Non‑Printable Characters**:  
  Any control characters (e.g., backspace, null, etc.) will be flagged as separators because they are not printable.
- **Extensibility**:  
  If additional separator categories become necessary (e.g., currency symbols, emojis), extend this method by adding more `QChar` checks or custom logic.

---

*Document generated for `AirportNameTokenizer::isSeparator`, part of the Airport Name Tokenization utility.*

# toStringList

```markdown
# `AirportNameTokenizer::toStringList`

## Overview
`toStringList()` provides a convenient way to consume all remaining airport-name tokens from the tokenizer and return them as a `QStringList`. Internally it repeatedly calls `hasNext()`/`next()` to collect each token, converts each `QStringView` returned by `next()` into an owning `QString` via `toString()`, and appends it to the list. This is useful when you need an owned copy of every remaining token at once instead of manually iterating with `next()`.

## Parameters
This method does **not** take any parameters.

## Returns
| Type | Description |
|------|-------------|
| `QStringList` | A list containing the remaining airport-name tokens, in the order they appear in the input string. Each entry is a full `QString` copy of the token. |

## Exceptions / Errors
- **Throws**: _None_  
- **Error Conditions**:  
  - The method relies on `hasNext()` and `next()` internally; if the tokenizer’s state becomes invalid (e.g., `m_begin`/`m_end` corrupted), undefined behavior may occur.  
  - As implemented, it never calls `next()` without first checking `hasNext()`, so normal usage is safe unless the tokenizer state is externally tampered with.

## Examples

### Example 1: Collecting Tokens from a Comma-Separated String
```cpp
#include <QDebug>
#include "AirportNameTokenizer.h"

int main() {
    QString airports = "JFK,LAX,ORD";
    AirportNameTokenizer tokenizer(airports, ',');

    QStringList list = tokenizer.toStringList();
    qDebug() << list; // Prints: ("JFK", "LAX", "ORD")
    return 0;
}
```

### Example 2: Handling a String with Mixed Whitespace Delimiters
```cpp
#include <QDebug>
#include "AirportNameTokenizer.h"

int main() {
    QString airports = "ATL ;  PEK;  DXB ;HND";
    AirportNameTokenizer tokenizer(airports, ';');

    QStringList list = tokenizer.toStringList();
    for (const QString &airport : list) {
        qDebug() << airport.trimmed();
    }
    return 0;
}
```

## Notes
- **Implementation Detail:** The method initializes an empty `QStringList`, then loops while `hasNext()` is `true`. Inside the loop it calls `next()` to obtain a `QStringView` for the next token and appends `next().toString()` to the list. This ensures the returned list contains owning `QString` copies even though `next()` provides non-owning views.
- **Time Complexity:** O(n), where n is the number of remaining tokens, since it iterates over every token once and appends it to the list.
- **Memory:** Each token is copied into the resulting `QStringList`, so keep in mind the additional allocation overhead if there are many tokens.
- **Safety:** Because it always checks `hasNext()` before calling `next()`, it is safe unless the tokenizer’s internal indices (`m_begin`, `m_end`) are corrupted or manipulated externally.
- **Thread Safety:** Not thread-safe. If multiple threads access the same tokenizer instance, external synchronization is required.

```