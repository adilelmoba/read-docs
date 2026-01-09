# HttpResponse

```markdown
# `HttpResponse::HttpResponse()`

## Overview
The default constructor for the `HttpResponse` class. It initializes a brand‑new, empty HTTP response object by allocating the private implementation (`HttpResponsePrivate`) via the Pimpl idiom. This constructor sets up all internal data structures and default values (e.g., HTTP status code, headers, and body) so that the response object is in a valid, empty state and ready to be configured.

---

## Signature
```cpp
HttpResponse::HttpResponse();
```

---

## Parameters
This constructor takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns
This constructor does not return a value. It initializes a new `HttpResponse` instance in place.

| Return Type | Description                           |
|-------------|---------------------------------------|
| —           | Constructs an empty `HttpResponse`.   |

---

## Exceptions / Errors
While the constructor itself does not explicitly throw, the underlying memory allocation for the private data pointer (`new HttpResponsePrivate`) may fail. In that scenario, the standard C++ exception `std::bad_alloc` will be propagated.

| Exception Type   | Condition                                            |
|------------------|------------------------------------------------------|
| `std::bad_alloc` | Allocation failure for the internal `HttpResponsePrivate`. |

---

## Examples

### Example 1: Building a Simple 200 OK Response
```cpp
#include "HttpResponse.h"

int main() {
    // Create a default HttpResponse
    HttpResponse response;

    // Configure status code, headers, and body
    response.setStatusCode(200);
    response.setReasonPhrase("OK");
    response.addHeader("Content-Type", "text/plain");
    response.setBody("Hello, world!");

    // Serialize or send the response...
    std::string raw = response.toString();
    std::cout << raw << std::endl;

    return 0;
}
```

### Example 2: Chaining Methods for a JSON Response
```cpp
#include "HttpResponse.h"

int main() {
    HttpResponse response;

    response.setStatusCode(201)
            .setReasonPhrase("Created")
            .addHeader("Content-Type", "application/json")
            .setBody(R"({"id": 123, "status": "created"})");

    // Hypothetical send function
    networkLibrary.sendResponse(response);

    return 0;
}
```

---

## Notes
- **Pimpl Idiom**: Internally, `HttpResponse` uses the Pointer-to-Implementation (Pimpl) pattern to hide implementation details and reduce compile-time dependencies. The call `new HttpResponsePrivate` lives in the constructor.
- **Default Values**: After construction, `HttpResponse` typically holds a default status of 0 (unset) and empty header and body containers. Always set at least a status code before sending.
- **Exception Safety**: If memory allocation for the private data fails, `std::bad_alloc` is thrown. No other side effects occur because the object construction is atomic.
- **Ownership**: The constructor allocates `HttpResponsePrivate` on the heap. Destruction of `HttpResponse` (via its destructor) cleans up this memory automatically.
- **Thread Safety**: A newly constructed `HttpResponse` instance is not inherently thread‑safe. If multiple threads will modify the same object, external synchronization is required.

---
```

# HttpResponse

# HttpResponse Copy Constructor (`HttpResponse::HttpResponse(const HttpResponse&)`)

```cpp
HttpResponse::HttpResponse(const HttpResponse&) = default;
```

---

## Overview
The copy constructor for [`HttpResponse`] creates a new `HttpResponse` instance by performing a member-wise copy of an existing one. By using `= default`, the compiler‐generated implementation is used. This ensures that all data members (status code, headers, body, etc.) are copied according to their own copy semantics.

---

## Syntax

```cpp
// Declaration in class HttpResponse
HttpResponse(const HttpResponse& other) = default;
```

---

## Parameters

| Name   | Type                    | Description                                           |
| :----- | :---------------------- | :---------------------------------------------------- |
| other  | `const HttpResponse&`   | The source `HttpResponse` object to copy from.        |

---

## Returns

Constructs a new **HttpResponse** object that is an exact copy of **other**.  
As a constructor, it does not return a separate value; it initializes the new object in place.

---

## Exceptions / Error Conditions

This default copy constructor itself does not explicitly throw, but it may propagate exceptions thrown by the copy constructors of its members. Typical exception sources include:

| Exception Type           | Condition                                                                                 |
| :----------------------- | :---------------------------------------------------------------------------------------- |
| `std::bad_alloc`          | Memory allocation fails when copying dynamic members (e.g., `std::string`, `std::vector`). |
| Any member’s copy-ctor throws | If a user-defined member type throws in its copy constructor.                               |

> **Exception Safety:** If an exception is thrown during copying of any member, the program is left in a valid state. No resources owned by the source object (`other`) are modified.

---

## Examples

### Example 1: Direct Copy Construction

```cpp
#include "HttpResponse.h"

int main() {
    HttpResponse original;
    original.setStatusCode(200);
    original.setHeader("Content-Type", "text/plain");
    original.setBody("Hello, world!");

    // Use the copy constructor to create a new response
    HttpResponse copyResponse(original);

    // Verify they have the same contents
    assert(copyResponse.getStatusCode() == 200);
    assert(copyResponse.getHeader("Content-Type") == "text/plain");
    assert(copyResponse.getBody() == "Hello, world!");
    return 0;
}
```

### Example 2: Copy Initialization in Containers

```cpp
#include <vector>
#include "HttpResponse.h"

HttpResponse makeResponse(int code, std::string body) {
    HttpResponse resp;
    resp.setStatusCode(code);
    resp.setBody(std::move(body));
    return resp; // triggers copy (or move) into caller on some compilers
}

int main() {
    // Prepare a list of responses
    std::vector<HttpResponse> responses;
    responses.reserve(2);

    // Copy into the vector
    responses.push_back(makeResponse(404, "Not Found"));   // uses copy or move
    responses.push_back(makeResponse(500, "Server Error")); // uses copy or move

    // All responses stored in the vector are copies of temporaries
    for (auto& r : responses) {
        std::cout << r.getStatusCode() << ": " << r.getBody() << "\n";
    }
    return 0;
}
```

---

## Notes

- **Member-wise Copy**: Since the constructor is `= default`, every data member of `HttpResponse` is copied using its own copy constructor.
- **Rule of Zero/Three**: Explicitly defaulting the copy constructor signals that the class is copyable and that no custom logic is required beyond the compiler‐generated behavior.
- **Noexcept Propagation**: The exception‐specification is implicitly defined by the exception specifications of all members. If all members’ copy constructors are `noexcept`, then this constructor will also be `noexcept`.
- **Future-proofing**: When new members are added to `HttpResponse`, they will automatically be included in the copy operation without any additional changes to this constructor.
- **Performance Consideration**: Default member-wise copying may perform allocations for dynamic members (like `std::string` or `std::vector`). For large payloads, consider using move semantics or reference‐counted buffers to optimize performance.

# url

# `HttpResponse::url()`

Retrieves the URL associated with this HTTP response. This accessor returns a copy of the internally stored `QUrl`, representing the original (or final redirected) request URL that produced this response.

---

## Declaration

```cpp
QUrl HttpResponse::url() const;
```

---

## Overview

The `url()` method provides read–only access to the `QUrl` that was used (or resolved via redirection) when performing an HTTP transaction. It is a simple getter that returns the internally cached URL value without modifying the `HttpResponse` object.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | N/A         |

---

## Returns

| Return Type | Description |
|:-----------:|:-----------:|
| `QUrl`      | A copy of the URL associated with this `HttpResponse`. If no URL was set or the response object was default‑constructed, the returned `QUrl` will be invalid (`QUrl::isValid() == false`). |

---

## Exceptions / Errors

- **No exceptions are thrown** by this method.
- If the response object was not properly initialized (for example, default‑constructed), the returned `QUrl` will be invalid. Always check `QUrl::isValid()` before using the result in downstream logic.

---

## Examples

### Example 1: Basic Usage After a GET Request

```cpp
#include <QDebug>
#include "HttpClient.h"
#include "HttpResponse.h"

int main()
{
    HttpClient client;
    // Perform a GET request
    HttpResponse response = client.get("https://api.example.com/data");

    // Retrieve and print the URL that was used
    QUrl requestUrl = response.url();
    if (requestUrl.isValid()) {
        qDebug() << "Request URL:" << requestUrl.toString();
    } else {
        qWarning() << "Failed to retrieve a valid URL from HttpResponse.";
    }

    return 0;
}
```

### Example 2: Checking Host and Path Components

```cpp
#include <QDebug>
#include "HttpResponse.h"

// Suppose 'response' is an already-obtained HttpResponse object
void inspectResponse(const HttpResponse& response)
{
    QUrl url = response.url();

    if (!url.isValid()) {
        qWarning() << "Invalid URL in response";
        return;
    }

    QString host   = url.host();
    QString path   = url.path();
    QString query  = url.query();  // Everything after the '?'

    qDebug() << "Host:"  << host;
    qDebug() << "Path:"  << path;
    qDebug() << "Query:" << query;

    // Example conditional logic
    if (host.endsWith("example.com")) {
        qDebug() << "Response came from example.com domain";
    }
}
```

---

## Notes

- **PIMPL Pattern**: Internally, `HttpResponse` uses a private implementation pointer (`d-pointer`). This method simply returns `d->url`, ensuring no direct exposure of the internal data structure.
- **Implicit Sharing**: `QUrl` is an implicitly shared (copy-on-write) Qt class, so returning it by value is inexpensive unless you modify it.
- **Thread Safety**: This getter is thread-safe only if no other thread is mutating the same `HttpResponse` instance. Concurrent reads from const methods are generally safe, but concurrent writes and reads must be synchronized externally.
- **Immutability**: As a `const` method, calling `url()` does not alter the state of the `HttpResponse` object.
- **Invalid URLs**: Always guard against invalid URLs by calling `QUrl::isValid()` before accessing components such as `host()`, `path()`, or `query()`.

# content

```markdown
# `HttpResponse::content()`

---

## Overview

The `content()` method of the `HttpResponse` class retrieves the raw body payload of an HTTP response. Internally, the content is stored as a Qt `QByteArray` in the class’s private d‑pointer (pImpl) and returned by value. This allows callers to examine or manipulate the complete HTTP response body (e.g. HTML, JSON, binary data, etc.) in its original byte form.

---

## Declaration

```cpp
QByteArray HttpResponse::content() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `QByteArray` | A copy of the HTTP response body. If no content has been set (or if the response body was empty), an empty `QByteArray` is returned. |

---

## Exceptions / Errors

- This method never throws C++ exceptions.
- If no response body is available, the returned `QByteArray` will simply be empty. Clients should check `isEmpty()` or `size()` if they need to differentiate between “no data” and valid content.

---

## Examples

### Example 1: Printing response content as UTF-8 text

```cpp
#include <QCoreApplication>
#include <QDebug>
#include "HttpResponse.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Suppose 'response' was obtained via some HTTP client logic:
    HttpResponse response = /* ... perform HTTP GET ... */;

    QByteArray raw = response.content();
    if (!raw.isEmpty()) {
        // Convert UTF-8 bytes to QString and print
        QString text = QString::fromUtf8(raw);
        qDebug() << "Response body:\n" << text;
    } else {
        qDebug() << "Response has no content.";
    }

    return 0;
}
```

### Example 2: Parsing JSON from the response body

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QDebug>
#include "HttpResponse.h"

void handleJsonResponse(const HttpResponse& response)
{
    QByteArray bytes = response.content();
    if (bytes.isEmpty()) {
        qWarning() << "Empty response, cannot parse JSON.";
        return;
    }

    QJsonParseError parseError;
    QJsonDocument doc = QJsonDocument::fromJson(bytes, &parseError);
    if (parseError.error != QJsonParseError::NoError) {
        qWarning() << "JSON parse error:" << parseError.errorString();
        return;
    }

    if (!doc.isObject()) {
        qWarning() << "Expected a JSON object.";
        return;
    }

    QJsonObject obj = doc.object();
    // Example field extraction
    if (obj.contains("message")) {
        qDebug() << "Message:" << obj["message"].toString();
    }
}
```

---

## Notes

- **Copy-on-Write Semantics**: `QByteArray` uses implicit sharing. Although `content()` returns by value, the underlying buffer is shared until modified, keeping copies efficient.
- **Const-Correctness**: Because this method is marked `const`, it can be safely invoked on `const HttpResponse` instances.
- **Pimpl/D-Pointer Usage**: The implementation simply returns `d->content`, where `d` is the private data pointer. No additional processing or allocation is performed here.
- **Thread Safety**: Reading from the response (via `content()`) is thread‑safe as long as no other thread is simultaneously modifying the same `HttpResponse` instance. If you share an `HttpResponse` across threads, ensure proper synchronization.
- **Empty Content**: An empty `QByteArray` may indicate either an HTTP response with zero-length body or that the response has not been populated. Always perform checks if your logic depends on non-empty payload.

---
```

# requestDateTime

# `HttpResponse::requestDateTime`

Retrieves the timestamp at which the HTTP request was received or processed by the `HttpResponse` object.

---

## Overview

The `requestDateTime()` member function returns the date and time associated with when the HTTP request was initially handled (e.g., when it arrived at the server or was first recorded). This allows clients of the `HttpResponse` class to log, display, or otherwise work with the exact timestamp of the request.

```cpp
QDateTime HttpResponse::requestDateTime() const
{
    return d->requestDateTime;
}
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type            | Description                                                                                   |
|-----------------|-----------------------------------------------------------------------------------------------|
| `QDateTime`     | A copy of the internally stored timestamp indicating when the request was received.           |
| *(invalid)*     | If the request timestamp was never set, an invalid (null) `QDateTime` is returned.            |

---

## Exceptions / Error Handling

- This method is guaranteed **not** to throw exceptions.
- If the request time has not been initialized or recorded, the returned `QDateTime` will be in an invalid state. You can check this via `QDateTime::isValid()` before using the value.

---

## Examples

### Example 1: Simple Logging of Request Time
```cpp
#include <QDateTime>
#include <QDebug>
#include "HttpResponse.h"

void logRequestTime(const HttpResponse& response)
{
    QDateTime reqTime = response.requestDateTime();
    if (reqTime.isValid()) {
        qDebug() << "Request received at:" << reqTime.toString(Qt::ISODate);
    } else {
        qDebug() << "Request time is invalid or was not recorded.";
    }
}
```

### Example 2: Comparing Request Time Against a Threshold
```cpp
#include <QDateTime>
#include <iostream>
#include "HttpResponse.h"

bool isRequestStale(const HttpResponse& response, int maxAgeSeconds)
{
    QDateTime now = QDateTime::currentDateTimeUtc();
    QDateTime reqTime = response.requestDateTime();

    if (!reqTime.isValid()) {
        std::cerr << "Cannot determine request time. Assuming stale.\n";
        return true;
    }

    // If the request is older than maxAgeSeconds, treat it as stale.
    qint64 ageSecs = reqTime.secsTo(now);
    return ageSecs > maxAgeSeconds;
}

// Usage
// HttpResponse resp = ...;
// bool stale = isRequestStale(resp, 300);  // 5 minutes threshold
```

---

## Notes

- **Implementation**:  
  This method is a simple accessor that returns the value of the private `d->requestDateTime` member (PIMPL idiom).  
- **Default State**:  
  If `d->requestDateTime` was never explicitly set (e.g., by `HttpResponse::setRequestDateTime()`), the returned `QDateTime` will be invalid. Always check `QDateTime::isValid()` before usage.
- **Thread Safety**:  
  Reading the timestamp via this const getter is thread‑safe **provided** no other thread is concurrently modifying the same `HttpResponse` instance’s `requestDateTime`.  
- **Value Semantics**:  
  The `QDateTime` is returned by value (deep-copied). Modifying the returned object does **not** affect the internal state of `HttpResponse`.

---

*End of documentation for `HttpResponse::requestDateTime()`.*


# fromNetworkReply

```markdown
# `HttpResponse::fromNetworkReply`

## Overview
`HttpResponse::fromNetworkReply` is a static factory method that constructs an `HttpResponse` instance from an existing `QNetworkReply`. It captures the reply URL, reads the entire payload, and timestamps the moment the response was processed. This helper is useful when you need to translate the Qt network reply abstraction into your own HTTP response model for further processing or storage.

## Parameters

| Name   | Type              | Description |
|--------|-------------------|-------------|
| `reply` | `QNetworkReply *` | Pointer to an initialized `QNetworkReply` that has completed (or partially completed) a network operation. The method reads all available data from the reply. |

> **Important:** The caller is responsible for ensuring `reply` is non-null and remains valid for the duration of this call.

## Returns
- **Type**: `HttpResponse`
- **Description**: A populated `HttpResponse` instance containing:
  - `url`: the endpoint from which the reply originated,
  - `content`: the entire body read from the reply,
  - `requestDateTime`: the current system time when the conversion occurred.

If `QT_NETWORK_LIB` is not defined, the return value is a default-constructed `HttpResponse` with empty or default fields.

## Exceptions / Errors
- The method does **not** throw exceptions.
- If `reply` is `nullptr`, calling this method results in undefined behavior. Validate the pointer before invoking the function.
- Reading the entire reply body (`reply->readAll()`) reads and consumes the underlying buffer. Subsequent reads from the same `QNetworkReply` will not return the same data unless it is buffered elsewhere.

## Examples

### Example 1: Converting a finished network reply to `HttpResponse`
```cpp
QNetworkAccessManager manager;
QNetworkReply *reply = manager.get(QNetworkRequest(QUrl("https://example.com/data")));

connect(reply, &QNetworkReply::finished, [reply]() {
    if (reply->error() == QNetworkReply::NoError) {
        HttpResponse response = HttpResponse::fromNetworkReply(reply);
        processHttpResponse(response);
    }
    reply->deleteLater();
});
```

### Example 2: Wrapping the conversion in a helper for logging
```cpp
void logResponse(QNetworkReply *reply) {
    if (!reply) {
        qWarning() << "Cannot log response: reply is null";
        return;
    }

    HttpResponse response = HttpResponse::fromNetworkReply(reply);
    qDebug() << "Fetched URL:" << response.url().toString();
    qDebug() << "Payload size:" << response.content().size();
    qDebug() << "Recorded at:" << response.requestDateTime();
}
```

## Notes
- The method is guarded by `#ifdef QT_NETWORK_LIB` so it only populates the `HttpResponse` fields when Qt's network module is available; otherwise, the returned object is empty.
- Calling `reply->readAll()` consumes the available data and may affect other components expecting to read from the same reply. Use this method only when you control the reply’s lifecycle or have buffered the data elsewhere.
- The timestamp (`requestDateTime`) reflects the wall-clock time when the conversion was performed, not necessarily when the request was originally sent or completed.
- The method assumes that the reply has already finished (or at least has readable content). Calling it on an ongoing transfer might result in partial data being captured.

# fromHarEntry

# `HttpResponse::fromHarEntry`

Constructs an `HttpResponse` object from a single HAR (HTTP Archive) entry represented as a `QJsonObject`. This factory method parses the request URL, response content (optionally decoding Base64), and the request timestamp in ISO format with milliseconds.

---

## Overview

The `fromHarEntry` method takes a HAR entry conforming to the standard [HAR 1.2 specification](http://www.softwareishard.com/blog/har-12-spec) and extracts:

1. **Request URL** – from `harEntry["request"]["url"]`.
2. **Response body** – from `harEntry["response"]["content"]["text"]`, decoding it if `encoding` is `"base64"`.
3. **Request timestamp** – from `harEntry["startedDateTime"]` in ISO 8601 format with millisecond precision.

It populates these fields into a new `HttpResponse` instance and returns it.

---

## Syntax

```cpp
static HttpResponse HttpResponse::fromHarEntry(const QJsonObject &harEntry);
```

---

## Parameters

| Name       | Type                  | Description                                                                                   |
|:-----------|:----------------------|:----------------------------------------------------------------------------------------------|
| `harEntry` | `const QJsonObject&`  | A JSON object representing one entry from a HAR log. Must contain `request.url`, `response.content.text`, and `startedDateTime`. |

---

## Returns

| Type          | Description                                                                                             |
|:--------------|:--------------------------------------------------------------------------------------------------------|
| `HttpResponse`| An `HttpResponse` instance populated with the URL, content (decoded if necessary), and request timestamp.|

---

## Exceptions / Error Handling

This function does **not** throw C++ exceptions. Instead, it relies on Qt’s implicit error handling:

| Condition                                                   | Outcome                                                                                      |
|:------------------------------------------------------------|:---------------------------------------------------------------------------------------------|
| Missing or wrong-type `request.url`                         | `r.url()` becomes an **invalid** or **empty** `QUrl`.                                        |
| Missing or wrong-type `response.content.text`               | `r.content()` becomes an empty `QByteArray`.                                                 |
| `response.content.encoding` not `"base64"`                  | The raw text is used verbatim (no decoding).                                                 |
| Invalid Base64 data when `encoding == "base64"`             | `QByteArray::fromBase64()` returns an empty or truncated `QByteArray`.                       |
| Missing or unparsable `startedDateTime`                     | `r.requestDateTime()` becomes an **invalid** `QDateTime`.                                     |

> **Note:** You should always check the validity of the returned `QUrl` and `QDateTime`, as well as whether `content()` is empty if your application depends on it.

---

## Examples

### Example 1: Simple HAR entry with plain-text response

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QByteArray>
#include <QDebug>

// Suppose this JSON is read from a .har file or network
static const char jsonHarEntry[] = R"json(
{
  "startedDateTime": "2023-07-21T15:03:12.345Z",
  "request": {
    "url": "https://example.com/api/data"
  },
  "response": {
    "content": {
      "text": "Hello, this is plain text!",
      "encoding": ""
    }
  }
}
)json";

QJsonObject harEntry = QJsonDocument::fromJson(QByteArray(jsonHarEntry)).object();
HttpResponse response = HttpResponse::fromHarEntry(harEntry);

qDebug() << "URL:" << response.url().toString();
qDebug() << "Timestamp:" << response.requestDateTime().toString(Qt::ISODateWithMs);
qDebug() << "Content:" << response.content();  // prints raw UTF-8 bytes
```

**Output:**
```
URL: "https://example.com/api/data"
Timestamp: "2023-07-21T15:03:12.345Z"
Content: "Hello, this is plain text!"
```

---

### Example 2: HAR entry with Base64-encoded binary content

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QByteArray>
#include <QDebug>

// Simulate a small PNG file encoded in Base64
static const char base64Content[] = "iVBORw0KGgoAAAANSUhEUgAAAAUA"
                                   "AAAFCAYAAACNbyblAAAAHElEQVQI12P4"
                                   "//8/w38GIAXDIBKE0DHxgljNBAAO"
                                   "9TXL0Y4OHwAAAABJRU5ErkJggg==";

static const char jsonHarEntryBase64[] = R"json(
{
  "startedDateTime": "2023-07-21T17:20:45.123Z",
  "request": {
    "url": "https://example.com/images/logo.png"
  },
  "response": {
    "content": {
      "text": ")"json" base64Content R"json(",
      "encoding": "base64"
    }
  }
}
)json";

QJsonObject harEntryBase64 = QJsonDocument::fromJson(QByteArray(jsonHarEntryBase64)).object();
HttpResponse responseBase64 = HttpResponse::fromHarEntry(harEntryBase64);

qDebug() << "URL:" << responseBase64.url();
qDebug() << "Decoded content size (bytes):" << responseBase64.content().size();
// You can now save responseBase64.content() to disk as a PNG, etc.
```

---

## Notes & Implementation Details

- **Static Factory**: `fromHarEntry` is a static member function; call it on the class, not on an instance.
- **JSON Parsing**: Uses `QLatin1StringView` for key lookup to minimize temporary allocations.
- **URL Handling**: Constructs a `QUrl` directly from the JSON string. Invalid or malformed URLs yield an invalid `QUrl`.
- **Content Encoding**:
  - If `"encoding"` is `"base64"`, the raw `text` is decoded via `QByteArray::fromBase64()`.
  - Otherwise, the `text` is taken as-is and converted to UTF‑8.
- **Timestamp Parsing**: Uses `QDateTime::fromString(..., Qt::ISODateWithMs)` to include milliseconds.  
  An unparsable or missing timestamp yields an invalid `QDateTime`.
- **Error Resilience**: The method does not throw. It gracefully falls back to empty/invalid Qt types when fields are missing or malformed.

---

**See Also:**  
- `QJsonObject`, `QJsonDocument`  
- `QUrl`  
- `QByteArray::fromBase64()`  
- `QDateTime::fromString()` (with `Qt::ISODateWithMs`)  

---  
*End of documentation.*

# fromHarFile

```markdown
# `HttpResponse::fromHarFile`

## Overview
Parses an HTTP Archive (HAR) file provided as raw JSON data and converts each entry into a `HttpResponse` object. This factory helper is designed to handle complete HAR files (as defined by the HAR specification) and extract the response information for further processing or inspection within the application.

## Parameters

| Name    | Type                                 | Description |
|---------|--------------------------------------|-------------|
| `harFile` | `const QByteArray &` | Raw JSON data representing the HAR file. Typically loaded from disk or received from a network source. |

## Returns
| Type | Description |
|------|-------------|
| `QList<HttpResponse>` | A list of `HttpResponse` instances extracted from all HAR entries. If parsing fails or no entries are present, an empty list is returned. |

## Exceptions / Errors
- The method does not throw exceptions, but it logs a warning whenever the JSON parsing fails. The log contains the parser’s error string and the byte offset where the parsing issue occurred.
- If the JSON is malformed and cannot be parsed, an empty list is returned.

## Examples

### Example 1: Load HAR from a file and convert to responses
```cpp
QFile file(QStringLiteral("network_capture.har"));
if (!file.open(QIODevice::ReadOnly)) {
    qCWarning(Log) << "Failed to open HAR file";
    return;
}

const QByteArray harData = file.readAll();
const auto responses = HttpResponse::fromHarFile(harData);
for (const auto &response : responses) {
    qDebug() << "Status:" << response.statusCode();
}
```

### Example 2: Process HAR data received from a network operation
```cpp
void handleHarDownloaded(const QByteArray &harJson)
{
    const auto responses = HttpResponse::fromHarFile(harJson);
    if (responses.isEmpty()) {
        qCWarning(Log) << "No valid HAR entries to process";
        return;
    }

    // Inspect the first response for debugging purposes
    const auto &firstResponse = responses.first();
    qDebug() << "Response URL:" << firstResponse.url();
}
```

## Notes
- The method parses the HAR file twice: once to check for parsing errors and again to access the `log.entries` array. Caching the parsed `QJsonDocument` would avoid redundant parsing and improve performance.
- The HAR structure is assumed to be standard: the root object contains a `log` object, which in turn contains an `entries` array. Entries that do not map cleanly to `HttpResponse` data will depend on the implementation of `HttpResponse::fromHarEntry`.
- Logging relies on the `Log` category defined elsewhere; ensure it is configured appropriately to capture warnings.
- The function is safe to call with empty data but will return an empty list and log a parsing error if the JSON structure is invalid.