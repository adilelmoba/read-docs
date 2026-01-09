# prefixConflictIfPresent

# `prefixConflictIfPresent`

```cpp
[[nodiscard]] static bool prefixConflictIfPresent(
    const QString &lhs,
    const QString &rhs,
    Qt::CaseSensitivity caseSensitive = Qt::CaseSensitive
);
```

---

## Overview

`prefixConflictIfPresent` determines whether two non-empty strings **conflict as prefixes** of each other. In other words, it checks if **neither** string is a prefix of the other under the given case‐sensitivity rules. If both strings are non-empty and there is no “starts with” relationship in either direction, the function reports a prefix conflict.

---

## Parameters

| Name           | Type                           | Description                                                                                       |
|----------------|--------------------------------|---------------------------------------------------------------------------------------------------|
| `lhs`          | `const QString &`              | The first string to compare.                                                                      |
| `rhs`          | `const QString &`              | The second string to compare.                                                                     |
| `caseSensitive`| `Qt::CaseSensitivity` (optional)<br/>Default: `Qt::CaseSensitive` | Specifies whether the comparison is case‑sensitive (`Qt::CaseSensitive`) or case‑insensitive (`Qt::CaseInsensitive`). |

---

## Returns

| Value   | Description                                                                                   |
|---------|-----------------------------------------------------------------------------------------------|
| `true`  | Both `lhs` and `rhs` are non-empty, and **neither** starts with the other (a prefix conflict). |
| `false` | At least one string is empty, or one string is a prefix of the other (no conflict present).    |

---

## Exceptions / Error Handling

This function does not throw exceptions. It relies on `QString::isEmpty()` and `QString::startsWith()` internally, neither of which throws in normal use. Both parameters are passed by const reference—no null checks are required.

---

## Examples

### Example 1: Simple prefix check

```cpp
#include <QString>
#include <QDebug>

// Neither "dog" nor "apple" is a prefix of the other → conflict
bool conflict1 = prefixConflictIfPresent(QString("dog"), QString("apple"));
qDebug() << "Conflict1?" << conflict1;  // outputs: true

// "app" is a prefix of "apple" → no conflict
bool conflict2 = prefixConflictIfPresent(QString("app"), QString("apple"));
qDebug() << "Conflict2?" << conflict2;  // outputs: false
```

### Example 2: Case‑insensitive comparison

```cpp
#include <QString>
#include <QDebug>

// Case‑sensitive default: "App" is not the same prefix as "app" → conflict
bool csConflict = prefixConflictIfPresent(QString("App"), QString("app"));
qDebug() << "Case‑sensitive conflict?" << csConflict;  // outputs: true

// Case‑insensitive: treat "App" and "app" as equivalent → no conflict
bool ciConflict = prefixConflictIfPresent(
    QString("App"),
    QString("app"),
    Qt::CaseInsensitive
);
qDebug() << "Case‑insensitive conflict?" << ciConflict;  // outputs: false
```

---

## Notes

- **Non-empty requirement**: Both `lhs` and `rhs` must be non-empty to detect a conflict. If either string is empty, the function returns `false`.
- **Prefix logic**:  
  - Returns `false` if `lhs.startsWith(rhs)` or `rhs.startsWith(lhs)`.  
  - Returns `true` only when **no** “starts with” relationship exists.
- **Use cases**:  
  - Ensuring unique command or keyword registrations in tooling and editors.  
  - Validating that no identifier shadows or partially overlaps another.  
  - Auto-completion engines where overlapping prefixes cause ambiguity.
- **Performance**: Runs in _O(n)_ time, where _n_ is the length of the shorter string (due to `startsWith` checks). Suitable for typical UI and compiler‑tooling scenarios.

# prefixConflictIfPresent

# `prefixConflictIfPresent`

```cpp
[[nodiscard]] static bool prefixConflictIfPresent(const QByteArray &lhs, const QByteArray &rhs);
```

---

## Overview

`prefixConflictIfPresent` is a utility function that checks whether two non‑empty `QByteArray` instances have a prefix relationship conflict. It returns `true` if **both** byte arrays are non‑empty **and** **neither** array starts with the other. Otherwise, it returns `false`.

In other words, it detects if there **is** a “prefix conflict” only when both arrays are present, i.e.:

- If **either** array is empty → no conflict (`false`).
- If one array **starts with** the other → no conflict (`false`).
- Otherwise → conflict (`true`).

---

## Syntax

```cpp
[[nodiscard]] static bool prefixConflictIfPresent(
    const QByteArray &lhs,
    const QByteArray &rhs
);
```

---

## Parameters

| Name | Type               | Description                                                                                 |
|:-----|:-------------------|:--------------------------------------------------------------------------------------------|
| `lhs`| `const QByteArray&`| The first byte array to compare.                                                           |
| `rhs`| `const QByteArray&`| The second byte array to compare.                                                          |

---

## Return Value

| Type   | Description                                                                                                                                                                                          |
|:-------|:-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if **both** `lhs` and `rhs` are non‑empty **and** neither is a prefix of the other;<br>`false` otherwise.                                                                                    |

---

## Exceptions / Errors

This function does **not** throw exceptions and does not produce runtime errors under normal usage. Internally, it relies on `QByteArray::isEmpty()` and `QByteArray::startsWith()`, which are exception‑safe.

---

## Examples

### Example 1: Detecting a Prefix Conflict

```cpp
#include <QByteArray>
#include <QDebug>

// Example function call
QByteArray a = "network";
QByteArray b = "netlify";

bool conflict = prefixConflictIfPresent(a, b);
qDebug() << "Conflict?" << conflict;   // Outputs: Conflict? true
```

_In this example, neither `"network"` nor `"netlify"` is a prefix of the other, and both are non‑empty → conflict (`true`)._

---

### Example 2: No Conflict When One Is Prefix of the Other

```cpp
#include <QByteArray>
#include <QDebug>

QByteArray a = "foobar";
QByteArray b = "foo";

bool conflict = prefixConflictIfPresent(a, b);
qDebug() << "Conflict?" << conflict;   // Outputs: Conflict? false
```

_Here, `"foobar"` starts with `"foo"`, so there is no conflict → returns `false`._

---

### Example 3: Handling Empty Arrays

```cpp
#include <QByteArray>
#include <QDebug>

QByteArray empty;
QByteArray nonEmpty = "data";

bool conflict1 = prefixConflictIfPresent(empty, nonEmpty);
bool conflict2 = prefixConflictIfPresent(nonEmpty, QByteArray());
bool conflict3 = prefixConflictIfPresent(empty, QByteArray());

qDebug() << conflict1 << conflict2 << conflict3;   // Outputs: false false false
```

_If either (or both) arrays are empty, the function always returns `false`._

---

## Notes

- The function is marked `[[nodiscard]]`, which encourages callers to check the return value and prevents unintentional disregard of the conflict check.
- Both `startsWith()` calls run in **O(min(n, m))** time (where *n* and *m* are the lengths of the arrays) and are efficient for typical use cases.
- Being `static`, this routine can be called without an instance of any class (e.g., from helper/utility namespaces or classes).
- Use this utility when you need to ensure two data tokens do **not** share a prefix relationship but still want to treat empty tokens as a non‑conflicting case.

# isUicBlockSubset

```markdown
# `isUicBlockSubset`

---

## Overview

The `isUicBlockSubset` function determines whether all non‑volatile blocks present in one UIC 918.3 parser instance (`lhs`) are also present (and byte‑wise equal) in another parser instance (`rhs`). In other words, it checks if `rhs` contains at least the same set of blocks (except for ephemeral “0080VU” blocks) and that each corresponding block matches exactly.

This can be useful, for example, when you want to verify that an online ticket retrieval has not lost or altered any critical UIC blocks compared to a reference (e.g., cached or baseline) representation.

---

## Function Signature

```cpp
[[nodiscard]] 
static bool isUicBlockSubset(const Uic9183Parser& lhs, const Uic9183Parser& rhs);
```

---

## Parameters

| Name   | Type                         | Description                                                                                     |
| ------ | ---------------------------- | ----------------------------------------------------------------------------------------------- |
| `lhs`  | `const Uic9183Parser &`      | The “left-hand side” (reference) parser whose blocks will be tested for inclusion in `rhs`.     |
| `rhs`  | `const Uic9183Parser &`      | The “right-hand side” parser that must contain (and match) all blocks from `lhs` (except skips). |

---

## Return Value

| Type   | Description                                                                                     |
| ------ | ----------------------------------------------------------------------------------------------- |
| `bool` | `true` if **every** non‑volatile block found in `lhs` also exists in `rhs` and is byte‑identical;<br>`false` otherwise. |

---

## Exceptions / Error Handling

- This function itself does **not** throw.  
- Any exceptions thrown by underlying `Uic9183Parser` methods (e.g., allocation failures, parsing errors) will propagate through.
- Comparison and block‑traversal rely on:
  - `Uic9183Parser::firstBlock()`
  - `Uic9183Parser::nextBlock()`
  - `Uic9183Parser::findBlock()`
  - `Uic9183Parser::Block::isNull()`
  - `Uic9183Parser::Block::name()`
  - `Uic9183Parser::Block::operator==`
  Ensure these are exception‑safe or properly handled by the caller if needed.

---

## Detailed Behavior

1. Iterate over every block in `lhs` using `firstBlock()` / `nextBlock()`.  
2. Skip any block whose name starts with `"0080VU"` (the first six characters). Those blocks are known to vary on each retrieval and are not significant for the subset check.  
3. For each remaining block:
   - Look up a block of the same name in `rhs` via `findBlock()`.
   - If no such block is found (`isNull() == true`), or the found block does not compare equal (`operator!=`), return `false`.
4. If all non-skipped blocks in `lhs` are matched in `rhs`, return `true`.

---

## Usage Examples

### Example 1: Basic Match

```cpp
#include "Uic9183Parser.h"

// Assume parser1 and parser2 have already been initialized from some ticket data.
Uic9183Parser parser1("...raw UIC data A...");
Uic9183Parser parser2("...raw UIC data A...");

bool subset = isUicBlockSubset(parser1, parser2);
if (subset) {
    std::cout << "All relevant blocks from parser1 are present in parser2.\n";
} else {
    std::cout << "parser2 is missing or has a modified block from parser1.\n";
}
```

### Example 2: Detecting a Missing or Altered Block

```cpp
#include "Uic9183Parser.h"

// parserBase is the “golden” baseline.
// parserOnline was retrieved from the online DB.
Uic9183Parser parserBase("...baseline UIC records...");
Uic9183Parser parserOnline("...online UIC records...");

// Compare, ignoring the volatile 0080VU blocks.
if (!isUicBlockSubset(parserBase, parserOnline)) {
    // Log or raise an alert for data integrity issues.
    std::cerr << "Data mismatch detected: online retrieval "
              << "does not contain all baseline UIC blocks.\n";
    // Potential recovery, retry logic, etc.
}
```

---

## Notes & Implementation Considerations

- **Skipping “0080VU” Blocks**  
  Blocks whose names begin with `"0080VU"` are intentionally ignored because they are timestamped or session‑specific and change on each retrieval. Including them in the subset check would always produce false negatives.
- **Byte‑wise Comparison**  
  The function relies on the `operator==` for `Uic9183Parser::Block`. Ensure that this operator performs a strict, byte‑wise comparison of the block payload if exact reproducibility is required.
- **Order Independence**  
  Since we `find` each block by name in `rhs`, the check is agnostic to block ordering between `lhs` and `rhs`.
- **Performance**  
  - For large UIC data sets, repeated `findBlock()` calls may incur an O(n²) cost if the parser does a linear search. If performance is critical, consider providing or using a hashed lookup inside `Uic9183Parser`.
  - The `strncmp` check is constant-time per block and does not materially affect complexity.
- **Thread Safety**  
  The function is `static` and does not maintain internal state. However, thread safety ultimately depends on whether `Uic9183Parser` supports concurrent reads.

---

*End of Documentation*  
```

# compareUic918Token

# `compareUic918Token`

---

## Overview

`compareUic918Token` provides a high‑level comparison between two raw UIC 918.3 token blobs (as `QByteArray`s). It verifies that both inputs are valid UIC 918.3 messages, parses them into `Uic9183Parser` instances, and then checks:

1. **Header equality**  
2. **Block equality as sets**, by ensuring each non‑volatile block in one parser appears (and matches byte‑for‑byte) in the other, and vice versa.

This function is particularly useful when you need to confirm that two serialized UIC 918.3 tickets (for example, one cached locally and one fetched from the network) contain identical data, ignoring only those blocks known to change per retrieval (e.g., ephemeral “0080VU” blocks).

---

## Function Signature

```cpp
[[nodiscard]] 
static bool compareUic918Token(const QByteArray &lhs, const QByteArray &rhs);
```

---

## Parameters

| Name  | Type                     | Description                                                                                     |
| ----- | ------------------------ | ----------------------------------------------------------------------------------------------- |
| `lhs` | `const QByteArray &`     | Left‑hand side raw UIC 918.3 data blob to compare.                                              |
| `rhs` | `const QByteArray &`     | Right‑hand side raw UIC 918.3 data blob to compare.                                             |

---

## Return Value

| Type   | Description                                                                                                                                       |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bool` | `true` if **both** inputs are valid UIC 918.3 tokens, share the **same header**, and each non‑volatile block in one is present (and identical) in the other; <br>`false` otherwise. |

---

## Exceptions / Error Handling

- **Does not throw on its own.**  
- Any exceptions from underlying calls (e.g., memory allocation failures in Qt, or internal exceptions from `Uic9183Parser::parse`) will propagate through.
- The function returns `false` rather than throwing if:
  - Either input fails the `Uic9183Parser::maybeUic9183` check.
  - Either parser instance is not valid after parsing.
  - The headers differ, or the block‑subset tests fail.

---

## Detailed Behavior

1. **Pre‑check validity**  
   Uses `Uic9183Parser::maybeUic9183(lhs)` and `Uic9183Parser::maybeUic9183(rhs)` to quickly reject non‑UIC data.
2. **Parse both blobs**  
   ```cpp
   Uic9183Parser lhsUic;  
   lhsUic.parse(lhs);  
   Uic9183Parser rhsUic;  
   rhsUic.parse(rhs);
   ```
3. **Verify parsers are valid**  
   If `!lhsUic.isValid() || !rhsUic.isValid()`, return `false`.
4. **Compare headers**  
   The first  fixed‑format header fields must match exactly.
5. **Compare blocks bidirectionally**  
   Calls `isUicBlockSubset(lhsUic, rhsUic)` **and** `isUicBlockSubset(rhsUic, lhsUic)` to ensure both parsers have the same set of non‑volatile blocks (ignoring the ephemeral “0080VU…” blocks) and that each corresponding block is byte‑identical.

---

## Usage Examples

### Example 1: Simple Byte‐Array Comparison

```cpp
#include <QByteArray>
#include "YourUic9183ParserHeader.h"

// Suppose rawDataA and rawDataB come from two different sources
QByteArray rawDataA = loadTicketFromDisk();
QByteArray rawDataB = fetchTicketFromNetwork();

bool isSame = compareUic918Token(rawDataA, rawDataB);
if (isSame) {
    qInfo() << "The two ticket tokens are functionally identical.";
} else {
    qWarning() << "Discrepancy detected between local and remote UIC‑918.3 tokens!";
}
```

---

### Example 2: Guarding Against Invalid Inputs

```cpp
#include <QByteArray>
#include "YourUic9183ParserHeader.h"

QByteArray maybeCorrupt = getPossiblyCorruptData();

if (!compareUic918Token(maybeCorrupt, maybeCorrupt)) {
    // Even comparing the same blob failed -> input is not a valid UIC‑918.3 token
    qCritical() << "Invalid or corrupted UIC‑918.3 data!";
    // Handle error: prompt retry, alert user, etc.
}
```

---

### Example 3: Automated Regression Test

```cpp
#include <QTest>
#include "YourUic9183ParserHeader.h"

class TestUic9183Comparison : public QObject
{
    Q_OBJECT

private slots:
    void testIdenticalTokens();
    void testDifferentBlocks();
};

void TestUic9183Comparison::testIdenticalTokens()
{
    QByteArray golden = loadGoldenTicket();
    QByteArray candidate = loadCandidateTicket();
    QVERIFY(compareUic918Token(golden, candidate));
}

void TestUic9183Comparison::testDifferentBlocks()
{
    QByteArray base = loadGoldenTicket();
    QByteArray modified = removeSomeBlockFrom(base, "007A");
    QVERIFY(!compareUic918Token(base, modified));
}

QTEST_MAIN(TestUic9183Comparison)
#include "test_uic9183_comparison.moc"
```

---

## Notes & Implementation Considerations

- **Ephemeral Blocks (“0080VU…”):**  
  The underlying `isUicBlockSubset` logic intentionally skips blocks whose names begin with `"0080VU"`, since these blocks typically contain timestamps or session‑specific data and are expected to differ on each retrieval.
- **Order Independence:**  
  Blocks are looked up by name in the opposite parser, so the comparison is agnostic to block ordering.
- **Performance:**  
  Repeated calls to `findBlock()` could be O(n²) in the number of blocks if no internal indexing is provided. If performance becomes an issue for large tickets, consider extending `Uic9183Parser` with a hash‑map lookup for block names.
- **Thread Safety:**  
  The function itself holds no mutable global state. Thread safety depends on whether `Uic9183Parser` and Qt’s `QByteArray` are used in a thread‑safe manner by the caller.
- **`[[nodiscard]]` Attribute:**  
  The compiler will warn if the return value is ignored. Always check the result to guard against silent mismatches.

---

*End of Documentation*

# compareFlixbusToken

# `compareFlixbusToken`

## Overview
`compareFlixbusToken` is a helper utility that determines whether two Flixbus ticket URLs represent the same ticket token. Flixbus ticket URLs may vary in hostnames or query parameters, but the actual token is represented in the URL path. This function extracts the path component of each URL and compares them directly, enabling reliable token comparison regardless of other URL differences.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `lhs` | `const QString &` | The first Flixbus ticket URL to compare. |
| `rhs` | `const QString &` | The second Flixbus ticket URL to compare. |

Both parameters are expected to be valid URL strings (e.g., `https://flixbus.com/abcdef123`).

## Returns
| Type | Description |
| --- | --- |
| `bool` | `true` if the path segments of both URLs are identical (i.e., they refer to the same ticket token), `false` otherwise. |

## Exceptions / Errors
- No exceptions are thrown by this function.
- If either string is not a valid URL, `QUrl` will consider it relative and attempt to parse it; the comparison will then be based on the normalized path. Invalid input may result in unexpected behavior, so callers should ensure well-formed URLs.

## Examples
```cpp
QString ticketA = "https://www.flixbus.com/ticket/O4G7-123ABC?utm_source=app";
QString ticketB = "https://europe.flixbus.com/ticket/O4G7-123ABC";
bool sameToken = compareFlixbusToken(ticketA, ticketB); // Returns true
```

```cpp
QString ticketC = "https://www.flixbus.com/ticket/XH2K-789XYZ?view=mobile";
QString ticketD = "https://flixbus.com/ticket/O4G7-123ABC";
bool sameToken = compareFlixbusToken(ticketC, ticketD); // Returns false
```

## Notes
- This function relies solely on the `QUrl::path()` component; differences in scheme, host, port, or query parameters are ignored.
- Both URLs should represent the complete ticket URL; truncated or malformed strings may produce incorrect comparisons.
- Because it is marked `[[nodiscard]]`, compilers will warn if the return value is discarded, encouraging callers to use the result.
- The static nature of the function makes it easy to use without instantiating a class.

# lhsUrl

# `lhsUrl`

---

## Overview
Converts a string representation of a URL into a `QUrl` object.  
This helper function wraps the `QUrl` constructor to streamline URL creation from a plain `QString`. If the input string does not conform to URL syntax, the returned `QUrl` will be marked invalid; callers should verify validity before use.

---

## Parameters

| Name | Type                  | Description                                           |
|:----:|:----------------------|:------------------------------------------------------|
| lhs  | `const QString &`     | The string that represents the URL to be constructed. |

---

## Returns

| Type  | Description                                                                                                                                   |
|:-----:|:----------------------------------------------------------------------------------------------------------------------------------------------|
| QUrl  | A `QUrl` object created from the input string. If `lhs` is not a valid URL, the returned `QUrl`’s `isValid()` will return `false`.             |

---

## Exceptions / Errors

- **Exceptions:** This function does **not** throw C++ exceptions.
- **Invalid Input:** If the input string is malformed or contains unsupported characters, the resulting `QUrl` will be invalid.  
  Use `QUrl::isValid()` to detect parsing failures and handle them appropriately.

---

## Examples

### Example 1: HTTP URL Parsing
```cpp
#include <QUrl>
#include <QString>
#include <QDebug>

// Helper declaration
QUrl lhsUrl(const QString &lhs);

int main() {
    QString rawUrl = "https://www.example.com/search?q=qt+documentation";
    QUrl url = lhsUrl(rawUrl);

    if (!url.isValid()) {
        qWarning() << "Failed to parse URL:" << rawUrl;
        return -1;
    }

    qDebug() << "Scheme:" << url.scheme();        // "https"
    qDebug() << "Host:"   << url.host();          // "www.example.com"
    qDebug() << "Query:"  << url.query();         // "q=qt+documentation"
    return 0;
}
```

### Example 2: File URL Creation
```cpp
#include <QUrl>
#include <QString>
#include <QDebug>

// Helper declaration
QUrl lhsUrl(const QString &lhs);

int main() {
    // Construct a file:// URL to a local file
    QString filePath = "/home/user/report.pdf";
    QUrl fileUrl = lhsUrl(QStringLiteral("file://%1").arg(filePath));

    if (fileUrl.isValid()) {
        qDebug() << "Local file path:" << fileUrl.toLocalFile();
        // Output: "/home/user/report.pdf"
    } else {
        qWarning() << "Invalid file URL for path:" << filePath;
    }
    return 0;
}
```

---

## Notes

- **Parsing Mode:**  
  By default, `QUrl` uses `QUrl::TolerantMode` (Qt 5) or `QUrl::StrictMode` (Qt 6) when parsing the string. If you need a different parsing policy, create the `QUrl` manually with an explicit `QUrl::ParsingMode`.
- **Percent‑Encoding:**  
  During construction, illegal URL characters are automatically percent-encoded according to [RFC 3986](https://tools.ietf.org/html/rfc3986).
- **Empty or Relative URLs:**  
  An empty input string yields an invalid `QUrl`. Relative URLs are allowed but must be resolved against a base before use.
- **Thread Safety:**  
  `QUrl` instances returned by this function are reentrant but not thread-safe if shared across threads without synchronization.

---

## Implementation

```cpp
#include <QUrl>
#include <QString>

/**
 * @brief Constructs a QUrl from the given string.
 * @param lhs The URL in string form.
 * @return A QUrl instance (may be invalid if parsing fails).
 */
QUrl lhsUrl(const QString &lhs) {
    return QUrl(lhs);
}
```

---  
*Document last updated: 2023‑11‑16*

# rhsUrl

# `rhsUrl`

Constructs a `QUrl` instance from a script‐level value by leveraging the implicit `QString` conversion of the script value. This helper is typically used in QtScript/QJSEngine bindings or MOC‐generated glue code to pull a URL out of a script argument in a type‐safe, concise manner.

---

## Prototype

```cpp
#include <QUrl>
#include <QScriptValue>    // for QtScript
// — or —
// #include <QJSEngine>    // if you are in a QML/Qt5+ context
// #include <QJSValue>

inline QUrl rhsUrl(const QScriptValue &rhs)
{
    // Implicitly converts rhs → QString (via QScriptValue::toString())
    // then invokes QUrl(const QString&).
    QUrl rhsUrl(rhs);
    return rhsUrl;
}
```

> **Note:** In a QML/Qt 5+ environment you could analogously write `inline QUrl rhsUrl(const QJSValue &rhs)`.

---

## Overview

`rhsUrl` is a small utility that:

1. Takes a script‐level value (`QScriptValue`).
2. Converts it to a `QString` (using the script‐API’s `toString()` or implicit `operator QString()`).
3. Constructs and returns a `QUrl` from that string.

It is especially useful in generated or handwritten bindings where a URL is passed from JavaScript/QML into C++.

---

## Parameters

| Name  | Type              | Description                                                                       |
| :---: | :---------------- | :-------------------------------------------------------------------------------- |
| rhs   | `QScriptValue`    | A script value expected to represent (or be convertible to) a URL string.        |

---

## Return Value

**Type:** `QUrl`  
**Description:**  
A `QUrl` object initialized from the string form of `rhs`. If the underlying string is not a valid URL, the returned `QUrl` will be invalid (i.e. `url.isValid()` will return `false`).

---

## Exceptions / Error Handling

- **Exceptions:** None. Neither `QScriptValue::toString()` nor `QUrl`’s constructor throws C++ exceptions.
- **Error Indicator:** If `rhs` does _not_ contain a syntactically valid URL, you must detect that via `QUrl::isValid()` or by examining the parsed components (`host()`, `scheme()`, etc.).

---

## Examples

### Example 1: Converting a Valid HTTP URL

```cpp
#include <QCoreApplication>
#include <QScriptEngine>
#include <QScriptValue>
#include <QDebug>

// Suppose rhsUrl is already in scope...

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    QScriptEngine engine;

    // Simulate a script expression that yields a URL string:
    QScriptValue scriptValue = engine.evaluate("'https://www.example.com/path?query=42'");
    QUrl url = rhsUrl(scriptValue);

    if (url.isValid()) {
        qDebug() << "Scheme:"    << url.scheme();   // “https”
        qDebug() << "Host:"      << url.host();     // “www.example.com”
        qDebug() << "Query:"     << url.query();    // “query=42”
    }
    return 0;
}
```

### Example 2: Handling an Invalid or Empty URL

```cpp
#include <QScriptEngine>
#include <QScriptValue>
#include <QDebug>

// Somewhere in binding code:
void handleScriptCall(QScriptContext *ctx, QScriptEngine *engine)
{
    // User may pass anything; we try to coerce it into a QUrl:
    QScriptValue arg = ctx->argument(0);
    QUrl url = rhsUrl(arg);

    if (!url.isValid()) {
        qWarning() << "Received invalid URL:" << url.toString();
        // fall back, throw a script exception, etc.
        return;
    }

    // Proceed with a valid URL...
    qDebug() << "Proceeding with URL:" << url.toString();
}
```

---

## Notes & Considerations

- **Implicit Conversion:**  
  `QScriptValue` (and similarly `QJSValue`) provides an `operator QString()`, which calls `toString()` under the hood. This enables the one‐liner `QUrl(rhs)` without an explicit `toString()` call.
  
- **Module Dependencies:**  
  - To use `QScriptValue` you must link against `QtScript`.  
  - For QML/Qt 5+, prefer `QJSEngine`/`QJSValue` (found in `QtQml`), but the pattern remains identical.
  
- **URL Validation:**  
  Always verify the returned `QUrl` via `isValid()` or by inspecting its components. An ill‑formed or empty string will yield an invalid URL rather than throwing.
  
- **Threading:**  
  As with all Qt GUI/engine classes, ensure you use the script engine and its values on the thread where the engine was created.

---

*End of documentation for `rhsUrl`.*