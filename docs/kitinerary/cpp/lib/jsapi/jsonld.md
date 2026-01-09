# locale

# `locale`

Constructs a `QLocale` object from a locale‑name string.

---

## Overview

The `locale` function (actually a thin wrapper around the `QLocale` constructor) creates a `QLocale` instance based on a locale identifier string. This allows you to format dates, numbers, currencies, and other locale‑sensitive data in accordance with the conventions of the specified language, country, script, and calendar.

---

## Function Signature

```cpp
#include <QLocale>

// Constructs a QLocale from a locale name (e.g. "en_US", "fr_FR@euro", "zh_CN.gb18030@pinyin")
QLocale locale(const QString &localeName);
```

---

## Parameters

| Name         | Type          | Description                                                                                       |
|--------------|---------------|---------------------------------------------------------------------------------------------------|
| `localeName` | `QString`     | Locale identifier in canonical form.  
|              |               | - **Language\_Country** (e.g. `"en_US"`, `"de_DE"`)  
|              |               | - Optional **.encoding** (e.g. `"de_DE.utf8"`)  
|              |               | - Optional **@script** or **@calendar** modifier (e.g. `"sr_RS@latin"`, `"th_TH@buddhist"`)        |

---

## Returns

| Type     | Description                                                                                  |
|----------|----------------------------------------------------------------------------------------------|
| `QLocale`| A `QLocale` object configured to use the conventions of the specified locale.                |

---

## Error Handling

- **No exceptions** are thrown by this function.
- If the **language** portion of `localeName` is not recognized, the “C” (POSIX) locale is used.
- If the **country** is unrecognized, the default country for the parsed language is used.
- If an **encoding**, **script**, or **calendar** modifier is not recognized, it is silently ignored.

---

## Examples

### 1. Formatting a Date in French (France)

```cpp
#include <QDate>
#include <QLocale>
#include <QDebug>

int main()
{
    QLocale frLocale = locale("fr_FR");
    QDate   today    = QDate::currentDate();

    // Output: e.g. "lundi 13 septembre 2021"
    qDebug() << frLocale.toString(today, QLocale::LongFormat);
    return 0;
}
```

### 2. Formatting Currency in US English

```cpp
#include <QLocale>
#include <QDebug>

int main()
{
    QLocale usLocale = locale("en_US@currency");
    double amount    = 123456.78;

    // Output: e.g. "$123,456.78"
    qDebug() << usLocale.toCurrencyString(amount);
    return 0;
}
```

### 3. Parsing Numbers with German Conventions

```cpp
#include <QLocale>
#include <QString>
#include <QDebug>

int main()
{
    QLocale deLocale = locale("de_DE");
    QString  numStr  = "1.234,56"; // German uses '.' as thousand sep and ',' as decimal sep

    bool ok = false;
    double val = deLocale.toDouble(numStr, &ok);

    if (ok)
        qDebug() << "Parsed value:" << val; // Outputs: Parsed value: 1234.56
    else
        qDebug() << "Failed to parse number.";
    return 0;
}
```

---

## Notes

1. **Canonical Form**  
   `localeName` should follow the pattern:  
   ```
   language[_COUNTRY][.encoding][@script_or_calendar]
   ```  
   Examples: `"en"`, `"en_GB"`, `"de_DE.utf8"`, `"sr_RS@latin"`, `"th_TH@buddhist"`.

2. **Behavior on Unrecognized Fields**  
   - Unrecognized language → “C” (POSIX) locale.  
   - Unrecognized country → default country for the language (if available).  
   - Unrecognized encoding/script/calendar → ignored.

3. **Qt Version Differences**  
   - Qt 4.x: script/calendar modifiers are limited.  
   - Qt 5.x and later: full support for `@script` and `@calendar` modifiers.

4. **Thread Safety**  
   `QLocale` objects themselves are reentrant and may be used concurrently in different threads, but modifying a shared `QLocale` instance across threads is not safe without synchronization.

---

*End of documentation.*

# l(m

```markdown
# `l(m`

> **Note:** The function name appears as `l(m` per specification. If this is a placeholder or a typo, you may wish to rename it to something more descriptive in your own codebase (e.g. `makeMapUrl`, `createMapQUrl`, etc.).

---

## Overview

`l(m` is a lightweight utility function that converts a raw URL string (for example, a map‐service endpoint or a local file path) into a Qt‑friendly [`QUrl`](https://doc.qt.io/qt-5/qurl.html) object. By encapsulating the construction and minimal validation of a `QUrl` in one place, this function helps keep calling code concise and consistent.

---

## Syntax

```cpp
QUrl l(m(const QString &mapUrl);
```

```cpp
// Implementation snippet:
QUrl l(m(const QString &mapUrl) {
    const QUrl url(mapUrl);
    return url;
}
```

---

## Parameters

| Name     | Type           | Description                                                                                 |
|:---------|:---------------|:--------------------------------------------------------------------------------------------|
| `mapUrl` | `QString const&` | The input URL or file‑path as a QString. Can represent an HTTP/HTTPS endpoint, a local file (file://), or any other valid scheme recognized by QUrl. |

---

## Returns

| Type    | Description                                                                                                                                   |
|:--------|:-----------------------------------------------------------------------------------------------------------------------------------------------|
| `QUrl`  | A `QUrl` object constructed from the input string. If the input is malformed or unrecognized, the returned `QUrl` will be invalid (`isValid() == false`). |

---

## Exceptions / Errors

This function does **not** throw any C++ exceptions. Instead, `QUrl` itself provides the following mechanisms to detect errors:

- **Validity**:  
  - Check `url.isValid()`.  
- **Parsing Errors**:  
  - Inspect `url.error()` and `url.errorString()` to see if QUrl detected a parsing issue.  

---

## Examples

### 1. Converting an HTTP endpoint

```cpp
#include <QUrl>
#include <QString>
#include <QDebug>

// Suppose l(m is in some utility header:
QUrl l(m(const QString &mapUrl) {
    const QUrl url(mapUrl);
    return url;
}

int main() {
    QString httpMap = "https://maps.example.com/tiles?x=10&y=20&z=5";
    QUrl url = l(m(httpMap);

    if (url.isValid()) {
        qDebug() << "Host:"    << url.host();
        qDebug() << "Path:"    << url.path();
        qDebug() << "Query:"   << url.query();
    } else {
        qWarning() << "Invalid URL:" << url.errorString();
    }
    return 0;
}
```

### 2. Loading a local map file

```cpp
#include <QUrl>
#include <QString>
#include <QDebug>

// Reusing the same l(m function
QUrl l(m(const QString &mapUrl) {
    const QUrl url(mapUrl);
    return url;
}

int main() {
    // Local file on disk (relative or absolute)
    QString fileMap = "/home/user/maps/region1.map";
    QUrl url = l(m(QUrl::fromLocalFile(fileMap).toString());

    if (url.isLocalFile()) {
        qDebug() << "Local file path:" << url.toLocalFile();
    } else {
        qWarning() << "Not a local file URL!";
    }
    return 0;
}
```

---

## Notes

1. **Percent‑encoding and normalization**  
   `QUrl` will automatically percent‑encode reserved characters (spaces, Unicode, etc.) and normalize the URL structure.  
2. **Checking validity**  
   Always call `url.isValid()` (and/or inspect `url.error()`) before using the URL for network calls or file I/O.  
3. **Thread‑safety**  
   Constructing a `QUrl` is inherently thread‑safe, but any subsequent network calls (e.g. via `QNetworkAccessManager`) may need to respect Qt’s threading rules.  
4. **Function name**  
   Consider renaming `l(m` to something expressive (e.g. `makeMapUrl`) to improve readability and maintainability.  
```