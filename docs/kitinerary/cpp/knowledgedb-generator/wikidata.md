# parseCoordinate

```markdown
# `WikiData::parseCoordinate`

---

## Overview

Parses a Well‑Known Text (WKT) 2D point string and extracts the longitude and latitude values into a `KnowledgeDb::Coordinate`.  
The function expects the input to be in the exact format:

```
Point(<longitude> <latitude>)
```

If parsing succeeds, you get a valid coordinate pair. If anything goes wrong (wrong format, missing parts, non‑numeric values), both `longitude` and `latitude` are set to `NAN` to indicate an invalid result.

---

## Function Signature

```cpp
namespace WikiData {
    KnowledgeDb::Coordinate parseCoordinate(const QString& value);
}
```

---

## Parameters

| Name    | Type             | Description                                                               |
| :------ | :--------------- | :------------------------------------------------------------------------ |
| `value` | `const QString&` | WKT‐formatted point string, e.g. `"Point(13.4079 52.5200)"`.               |

---

## Return Value

`KnowledgeDb::Coordinate`

A simple struct with two floating‑point members:

| Member      | Type   | Description                                                          |
| :---------- | :----- | :------------------------------------------------------------------- |
| `longitude` | `float`| Parsed longitude in decimal degrees, or `NAN` on parse failure.      |
| `latitude`  | `float`| Parsed latitude in decimal degrees, or `NAN` on parse failure.       |

---

## Error Handling

- **No exceptions thrown**  
  The function handles all errors internally and will never throw a C++ exception.
- **Invalid format or conversion**  
  If the input does not match the expected `"Point(<lon> <lat>)"` pattern or if either numeric conversion fails, **both** `longitude` and `latitude` are set to `NAN`.

---

## Examples

### Example 1: Parsing a valid WKT point

```cpp
#include <QDebug>
#include <QtGlobal>      // for qIsNaN
#include "KnowledgeDb.h"
#include "WikiData.h"

int main()
{
    QString wkt = QStringLiteral("Point(13.4079 52.5200)");
    KnowledgeDb::Coordinate coord = WikiData::parseCoordinate(wkt);

    if (!qIsNaN(coord.longitude) && !qIsNaN(coord.latitude)) {
        qDebug() << "Parsed successfully:";
        qDebug() << "  Longitude =" << coord.longitude; // 13.4079
        qDebug() << "  Latitude  =" << coord.latitude;  // 52.5200
    } else {
        qWarning() << "Failed to parse WKT point:" << wkt;
    }

    return 0;
}
```

### Example 2: Handling invalid or malformed input

```cpp
#include <cassert>
#include <QtGlobal>
#include "WikiData.h"

int main()
{
    // Missing "Point(", wrong separators, etc.
    QString badWkt = QStringLiteral("InvalidCoord 13.4,52.5");
    KnowledgeDb::Coordinate coord = WikiData::parseCoordinate(badWkt);

    // Both longitude and latitude should be NaN on failure
    assert(qIsNaN(coord.longitude));
    assert(qIsNaN(coord.latitude));

    return 0;
}
```

---

## Notes

- **String slicing with `QStringView`**  
  The implementation uses `QStringView` to efficiently extract substrings without copying the underlying data.
- **Fixed offsets and assumptions**  
  - Assumes the literal `"Point("` is exactly 6 characters long.  
  - Finds the first space (`' '`) to split the two numeric tokens.  
  - Subtracts 2 from the total length to drop the closing parenthesis `')'`.
- **Locale & precision**  
  Converts via `toFloat()`, respecting the current C locale (i.e. decimal dot). If you require higher precision, consider adapting to `toDouble()` and storing `double` values.
- **Whitespace sensitivity**  
  Extra spaces, tabs, or multiple separators will lead to parse failure (returning `NAN`).
- **Signed values supported**  
  Leading `+` or `-` signs and scientific notation (e.g. `1.23e2`) are handled by `QStringView::toFloat()`.
- **Performance consideration**  
  If you parse very large batches or more complex WKT strings, you might want to pre-validate with a regular expression or write a more robust parser.

---

*End of documentation for `parseCoordinate`*
```

# query

# `WikiData::query`

> **Signature**  
> ```cpp
> QJsonArray WikiData::query(const char *sparqlQuery,
>                            const char *cacheFileName);
> ```

---

## Overview

The `query(const char *sparqlQuery, const char *cacheFileName)` function is a convenience overload in the `WikiData` class. It transforms UTF‑8 encoded C‑style strings (`const char*`) into Qt `QString` objects and delegates the call to the primary `query(const QString&, const QString&)` method. This allows callers to pass in null‑terminated UTF‑8 strings directly without manual conversion.

Internally, this wrapper:

1. Converts the SPARQL query and cache‑file name from UTF‑8 encoded C‑strings to `QString`.
2. Invokes the main `query` method that executes the SPARQL against the Wikidata endpoint (or returns cached results).

---

## Parameters

| Parameter        | Type         | Description                                                                                                                                         |
| :--------------- | :----------- | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sparqlQuery`    | `const char*`| A null‑terminated, UTF‑8 encoded SPARQL query string.                                                                                              |
| `cacheFileName`  | `const char*`| A null‑terminated, UTF‑8 encoded file path (or file name) to use for caching the query results in JSON format.                                       |

---

## Returns

| Return Type    | Description                                                                                                                                            |
| :------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `QJsonArray`   | A JSON array representing the result set of the SPARQL query. If the query fails or the result cannot be parsed, an empty `QJsonArray` is returned.   |

---

## Exceptions / Error Handling

This overload itself does **not** throw, since `QString::fromUtf8(const char*)` is noexcept for valid pointers.  
However, the underlying `query(const QString&, const QString&)` call may:

- **Emit network errors** (e.g., `QNetworkReply::NetworkError`) if the SPARQL endpoint is unreachable.
- **Throw** a `std::runtime_error` (or a Qt exception) on JSON parse failures or invalid responses.
- **Silent‑fail** and return an empty `QJsonArray` if the cache cannot be written or read.

> **Tip:** Always check the returned `QJsonArray::isEmpty()` and inspect any logging or error signals emitted by the `WikiData` instance.

---

## Usage Examples

### Example 1: Basic SPARQL Query with C‑Strings

```cpp
#include "WikiData.h"
#include <QJsonArray>
#include <QJsonObject>
#include <QDebug>

int main()
{
    WikiData wd;
    const char* sparql = R"(
        SELECT ?item ?itemLabel
        WHERE {
          ?item wdt:P31 wd:Q146 .
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
        }
        LIMIT 5
    )";
    const char* cacheFile = "cats_cache.json";

    // Execute the query (C-string overload)
    QJsonArray results = wd.query(sparql, cacheFile);

    // Iterate and print results
    for (const QJsonValue& val : results) {
        QJsonObject obj = val.toObject();
        qDebug() << obj.value("item").toString()
                 << "-" << obj.value("itemLabel").toString();
    }

    return 0;
}
```

### Example 2: Wrapping in a Function and Handling Empty Results

```cpp
#include "WikiData.h"
#include <QJsonArray>
#include <QJsonObject>
#include <iostream>

QJsonArray fetchCities(const char* cacheFilePath)
{
    const char* queryStr = R"(
        SELECT ?city ?cityLabel
        WHERE {
          ?city wdt:P31/wdt:P279* wd:Q515 .
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
        }
        LIMIT 10
    )";

    WikiData wd;
    QJsonArray cities = wd.query(queryStr, cacheFilePath);

    if (cities.isEmpty()) {
        std::cerr << "Warning: No results or an error occurred while fetching city data.\n";
    }
    return cities;
}

int main()
{
    QJsonArray cityList = fetchCities("city_cache.json");
    // Further processing...
}
```

---

## Notes

- **UTF-8 Conversion**: Uses `QString::fromUtf8(const char*)` to ensure proper handling of any non-ASCII SPARQL queries or file paths.
- **Delegation**: This is purely a wrapper; all real work (network request, caching, JSON parsing) happens in the `QString`‑based overload.
- **Thread‑Safety**: If you plan to call `query()` from multiple threads, ensure your `WikiData` instance and any associated Qt network classes are used in a thread‑safe manner (e.g., via `QNetworkAccessManager` per thread or a shared, correctly synchronized instance).
- **Caching Behavior**:  
  - On first invocation, results are fetched from the Wikidata endpoint and written to the cache file.  
  - On subsequent calls with the same `cacheFileName`, if the cache file exists and is valid JSON, the cached results are returned instantly.
- **Error Visibility**: For production code, connect to any `WikiData`‑specific error signals (if provided) or wrap calls in try/catch blocks to capture and handle exceptions.

---

*Document generated by an expert software engineer to provide clear, concise, and practical guidance on using the `WikiData::query(const char*, const char*)` API.*

# query

```markdown
# `query`

## Overview
`WikiData::query` executes a SPARQL request against the Wikidata Query Service and returns the resulting bindings as a `QJsonArray`. It automatically creates a `data/` directory and optionally caches query responses to disk to avoid redundant network calls. When a cached response exists and `KITINERARY_USE_WIKIDATA_CACHE` is set, the method reads from the cache instead of issuing a network request.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `sparqlQuery` | `const QString &` | The SPARQL query string to send to `https://query.wikidata.org/sparql`. Leading/trailing whitespace is trimmed and consecutive whitespace simplified before the request is issued. |
| `cacheFileName` | `const QString &` | File name (relative to the auto-created `data/` directory) to use for caching the JSON response. |

## Returns
`QJsonArray` – The `bindings` array extracted from the JSON response returned by the Wikidata Query Service. An empty array is returned if an error occurs in the network exchange.

## Exceptions/Errors
- If a network error occurs (e.g., connectivity issues, server error), the function logs the error via `qWarning()` and returns an empty `QJsonArray`.
- The method assumes a `QCoreApplication` (or subclass) instance exists; calling this without one present may lead to undefined behavior when invoking `QCoreApplication::exec()`.
- Blocking behavior occurs while waiting for the network reply because the method creates a `QNetworkAccessManager`, issues a request, and enters the Qt event loop via `QCoreApplication::exec()` until the reply finishes. Keep in mind this will block the caller until the network operation completes.

## Examples

### Example 1 – Fetching a Single Item Label
```cpp
QString sparql = R"(
SELECT ?item ?itemLabel WHERE {
  ?item wdt:P31 wd:Q146 .
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} LIMIT 10
)";
QJsonArray results = wikiData.query(sparql, QStringLiteral("cat_instances.json"));

for (const QJsonValue &value : results) {
    auto binding = value.toObject();
    QString item = binding.value("item").toObject().value("value").toString();
    QString label = binding.value("itemLabel").toObject().value("value").toString();
    qDebug() << item << ":" << label;
}
```
This query retrieves ten instances of cats (`wd:Q146`) along with their English labels. Results are cached in `data/cat_instances.json`.

### Example 2 – Reusing Cached Results
```cpp
QString eventQuery = QStringLiteral(R"(
SELECT ?event ?eventLabel WHERE {
  ?event wdt:P31 wd:Q1190554 ;
         wdt:P17 wd:Q142 .
  SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
} LIMIT 5
)");

QJsonArray events = wikiData.query(eventQuery, QStringLiteral("french_events.json"));
// Subsequent calls with the same query and with KITINERARY_USE_WIKIDATA_CACHE set will read from cache.
```
With the `KITINERARY_USE_WIKIDATA_CACHE` environment variable defined, repeated queries with the same cache file reuse previously fetched data.

## Notes
- The caching mechanism always writes the latest fetched response to `data/<cacheFileName>`, which requires write permission for the current working directory.
- The method forcibly enters `QCoreApplication::exec()` to process the network reply synchronously; ensure your application architecture tolerates this blocking call.
- The request is sent with a specific `User-Agent` header to comply with Wikidata Query Service usage policies.
- The `QNetworkRequest` has its decompressed safety threshold set to 100 MB to guard against unexpectedly large responses.
- The method does not validate the content of the JSON beyond extracting `results.bindings`; malformed responses result in an empty array (since `QJsonDocument::fromJson` will produce a null document handled gracefully).

# req

# `req`

```cpp
QNetworkRequest req(url);
```

## Overview

The above line declares and initializes a `QNetworkRequest` object named `req` using the provided `QUrl`. A `QNetworkRequest` encapsulates all the details needed to perform an HTTP (or other supported protocol) operation via Qt’s network classes (e.g., `QNetworkAccessManager`). You can configure headers, caching policies, timeouts, cookies, and other request parameters on this object before dispatching it.

---

## Parameters

| Name | Type   | Description                                                                                           |
|:----:|:-------|:------------------------------------------------------------------------------------------------------|
| url  | QUrl   | The target URL for the network request. Must be a valid, properly encoded `QUrl` with a supported scheme (e.g., `http`, `https`, `ftp`). |

---

## Returns

_No direct return value._  
This statement constructs a local variable `req` of type `QNetworkRequest` initialized with the given `url`. You then use `req` when calling methods on `QNetworkAccessManager` (such as `get()`, `post()`, etc.).

---

## Exceptions / Errors

Qt’s networking API does **not** throw C++ exceptions. Instead:

- **Invalid URL**: If `url.isValid()` returns `false`, the request’s `url()` will be invalid. Subsequent network operations will fail, and the associated `QNetworkReply` will emit an error signal.
- **Runtime Errors**: Network errors (DNS lookup failure, timeout, HTTP error codes, SSL handshake failure, etc.) are reported asynchronously via signals on the `QNetworkReply` object (e.g., `errorOccurred(QNetworkReply::NetworkError)` and `finished()`).

**Tip:** Always validate your URL before use:
```cpp
if (!url.isValid()) {
    qWarning() << "Invalid URL:" << url;
    return;
}
```

---

## Examples

### Example 1: Basic GET Request

```cpp
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include <QUrl>
#include <QObject>

// ...

QUrl url("https://api.example.com/data");
QNetworkRequest req(url);

QNetworkAccessManager *manager = new QNetworkAccessManager(this);
QNetworkReply *reply = manager->get(req);

connect(reply, &QNetworkReply::finished, this, [reply]() {
    if (reply->error() == QNetworkReply::NoError) {
        QByteArray responseData = reply->readAll();
        qDebug() << "Response:" << responseData;
    } else {
        qWarning() << "Network error:" << reply->errorString();
    }
    reply->deleteLater();
});
```

### Example 2: POST with Custom Headers

```cpp
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include <QJsonDocument>
#include <QJsonObject>
#include <QUrl>
#include <QObject>

// ...

QUrl url("https://api.example.com/users");
QNetworkRequest req(url);

// Set standard and raw headers
req.setHeader(QNetworkRequest::ContentTypeHeader, "application/json");
req.setRawHeader("Authorization", "Bearer MY_SECRET_TOKEN");

// Prepare JSON payload
QJsonObject payload;
payload["name"]  = "Alice";
payload["email"] = "alice@example.com";
QByteArray body = QJsonDocument(payload).toJson(QJsonDocument::Compact);

QNetworkAccessManager *manager = new QNetworkAccessManager(this);
QNetworkReply *reply = manager->post(req, body);

connect(reply, &QNetworkReply::finished, this, [reply]() {
    if (reply->error() == QNetworkReply::NoError) {
        qDebug() << "User created:" << reply->readAll();
    } else {
        qWarning() << "Error creating user:" << reply->errorString();
    }
    reply->deleteLater();
});
```

---

## Notes

- **Headers & Cookies**: Aside from standard headers, you can manipulate cookies using `QNetworkCookieJar` in conjunction with `QNetworkRequest::CookieHeader`.
- **Caching**: Control caching behavior via `req.setAttribute(QNetworkRequest::CacheLoadControlAttribute, ...)` or other related attributes.
- **Redirection**: By default, Qt may not follow HTTP redirects automatically. Use `QNetworkRequest::FollowRedirectsAttribute` if you need that behavior.
- **Threading**: `QNetworkAccessManager` and its requests/replies must live in the same thread (usually the GUI thread) unless you manage thread affinity explicitly.
- **Includes & Linking**:  
  ```cpp
  #include <QNetworkRequest>
  #include <QUrl>
  ```
  Ensure your `.pro` or CMakeLists links against Qt Network (e.g., `QT += network` or `find_package(Qt5 COMPONENTS Network REQUIRED)`).

---

*This documentation covers the instantiation of a `QNetworkRequest` named `req` with a given `QUrl` and outlines how to integrate it into typical Qt networking workflows.*