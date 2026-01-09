# harPostRequest

# `harPostRequest`

---

## Overview

`harPostRequest` is a helper function that populates a [HAR (HTTP Archive)](http://www.softwareishard.com/blog/har-12-spec/) entry with the details of an HTTP **POST** request. It extracts the request method, URL, headers, and raw POST data from a `QNetworkRequest` and a `QByteArray`, then embeds them into a provided `QJsonObject`. This function is typically used when you want to serialize Qt network activity into a HAR file for debugging, logging, or performance analysis.

---

## Function Signature

```cpp
static void harPostRequest(
    const QNetworkRequest &req,
    const QByteArray     &postData,
    QJsonObject          &harEntry
);
```

---

## Parameters

| Name       | Type                      | Description                                                                                          |
|------------|---------------------------|------------------------------------------------------------------------------------------------------|
| **req**    | `const QNetworkRequest&`  | The Qt network request object. Contains the target URL and raw headers to be recorded in the HAR.    |
| **postData** | `const QByteArray&`     | The raw payload (body) of the POST request. This data will be converted to UTF‑8 text in the HAR.    |
| **harEntry** | `QJsonObject&`          | A JSON object representing a single HAR `<entry>`. On successful call, `harEntry["request"]` will be set.|

---

## Returns

```cpp
void
```

This function does **not** return a value. Instead, it **modifies** the provided `harEntry` by inserting a `"request"` object containing the POST request details.

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- If any header names, header values, or the `postData` cannot be decoded as UTF‑8, the resulting JSON strings may be garbled or truncated, but no runtime error is raised.
- An invalid or empty `req.url()` will simply yield an empty string in the HAR output.

---

## Examples

### Example 1 – Basic Usage

```cpp
#include <QCoreApplication>
#include <QNetworkRequest>
#include <QJsonDocument>
#include <QJsonObject>
#include <QByteArray>

// Assume harPostRequest is declared in your utilities header:
static void harPostRequest(const QNetworkRequest &req,
                           const QByteArray     &postData,
                           QJsonObject          &harEntry);

int main(int argc, char *argv[])
{
    QCoreApplication a(argc, argv);

    // 1) Create and configure the QNetworkRequest for a POST call
    QNetworkRequest request(QUrl("https://api.example.com/v1/items"));
    request.setHeader(QNetworkRequest::ContentTypeHeader, "application/json");
    request.setRawHeader("X-Custom-Header", "MyValue");

    // 2) Prepare JSON payload and convert to QByteArray
    QJsonObject payload{ {"name", "Sample"}, {"quantity", 3} };
    QByteArray postData = QJsonDocument(payload).toJson(QJsonDocument::Compact);

    // 3) Build the HAR entry
    QJsonObject harEntry;
    harPostRequest(request, postData, harEntry);

    // 4) Output HAR entry to console
    QJsonDocument doc(harEntry);
    qDebug().noquote() << doc.toJson(QJsonDocument::Indented);

    return a.exec();
}
```

### Example 2 – Integrating with a Full HAR Log

```cpp
#include <QNetworkRequest>
#include <QNetworkReply>
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonArray>
#include <QByteArray>

// Utility function from your codebase
static void harPostRequest(const QNetworkRequest &req,
                           const QByteArray     &postData,
                           QJsonObject          &harEntry);

// Imagine you collect HAR entries for multiple requests
void recordPostRequestToHar(const QNetworkRequest &req,
                            const QByteArray     &postData,
                            QJsonArray           &harLogEntries)
{
    QJsonObject entry;
    // Timestamp, timings, response, etc. could be added here...
    harPostRequest(req, postData, entry);
    harLogEntries.append(entry);
}

int main()
{
    QJsonArray harLogEntries;

    // Record first POST
    QNetworkRequest r1(QUrl("https://service.local/upload"));
    r1.setRawHeader("Authorization", "Bearer abc123");
    QByteArray data1 = "file contents or binary data here";
    recordPostRequestToHar(r1, data1, harLogEntries);

    // Record second POST
    QNetworkRequest r2(QUrl("https://service.local/submit"));
    r2.setHeader(QNetworkRequest::ContentTypeHeader, "application/x-www-form-urlencoded");
    QByteArray data2 = "field1=value1&field2=value2";
    recordPostRequestToHar(r2, data2, harLogEntries);

    // Wrap into a full HAR log object
    QJsonObject harLog;
    harLog.insert("log", QJsonObject{
        {"version", "1.2"},
        {"creator", QJsonObject{{"name","MyQtHarGenerator"},{"version","1.0"}}},
        {"entries", harLogEntries}
    });

    // Serialize to disk or further processing...
    QJsonDocument finalDoc(harLog);
    QFile outFile("network_log.har");
    outFile.open(QIODevice::WriteOnly);
    outFile.write(finalDoc.toJson());
    outFile.close();

    return 0;
}
```

---

## Notes

- **Dependency on Qt Modules**  
  This function relies on Qt’s `QNetworkRequest`, `QByteArray`, `QJsonObject`, `QJsonArray`, and related JSON/UTF‑8 conversion utilities.
- **Character Encoding**  
  All headers and POST data are converted with `QString::fromUtf8(...)`. If your payload is binary (non‑UTF8), consider Base64‑encoding it before invoking this helper.
- **HAR Spec Compliance**  
  The produced JSON objects conform to the [HAR 1.2 specification](http://www.softwareishard.com/blog/har-12-spec/) for the `request` block, including `"method"`, `"url"`, `"headers"`, and `"postData"`.
- **Thread Safety**  
  This static helper does not use shared state; it is safe to call from multiple threads as long as the Qt objects passed in are also thread‑safe or belong to the calling thread’s context.
- **Extensibility**  
  If you need to capture additional fields (e.g., query parameters, cookies, timings), extend the JSON insertion map accordingly or create similar helpers for GET, PUT, DELETE, etc.

---

*End of `harPostRequest` Documentation*

# harResponse

# `harResponse`

## Overview
`harResponse` is a helper function that serializes an `HttpResponse` object into HAR (HTTP Archive) compatible JSON structure. It extracts the response body, encodes it using Base64, and embeds it into the provided `QJsonObject` under the `"response"` key with nested `"content"` metadata. This ensures that binary-safe HTTP response bodies are captured faithfully within HAR logs or diagnostics.

## Parameters

| Name       | Type                    | Description |
|------------|-------------------------|-------------|
| `response`  | `const HttpResponse&`   | The HTTP response whose payload needs to be recorded. It is expected to provide the raw content via `response.content()`. |
| `harEntry`  | `QJsonObject&`           | A mutable JSON object that represents the HAR entry being built. `harResponse` populates its `"response"` section. |

## Returns
- **Type:** `void`  
- **Description:** No return value. The function mutates the supplied `harEntry` to embed the serialized response content.

## Exceptions/Errors
- The function does not throw any exceptions directly. However, if `response.content()` returns invalid or non-UTF data, the Base64 encoding may still succeed since it operates on raw bytes.
- The provided `harEntry` should be mutable and valid; otherwise, invoking `insert` may fail silently or lead to undefined behavior if the object is invalid.

## Examples

### Example 1: Basic HAR Entry Creation
```cpp
HttpResponse response = fetchHttpResponse("https://example.com/data");
QJsonObject harEntry;

harResponse(response, harEntry);

// harEntry now contains:
// {
//   "response": {
//     "content": {
//       "text": "<base64 data>",
//       "encoding": "base64"
//     }
//   }
// }
```

### Example 2: Serializing and Writing HAR Entries
```cpp
QJsonArray entries;
HttpResponse response = proxyClient.getCachedResponse();
QJsonObject harEntry;

harResponse(response, harEntry);
entries.append(harEntry);

// Later convert entries into a QJsonDocument and write to disk
QJsonDocument doc(entries);
QFile file("session.har");
file.open(QIODevice::WriteOnly);
file.write(doc.toJson());
```

## Notes
- The function strictly encodes the response body in Base64 (`QLatin1StringView("encoding")` equals `"base64"`), making it safe for storing binary data in text-based HAR files.
- Only the `"content"` portion of the response is populated; other HAR response fields such as headers, status, or mime type must be filled elsewhere in the HAR generation pipeline if required.
- The content is encoded with `QString::fromUtf8` after `toBase64()` to ensure it is stored as UTF-8 text within the JSON.
- This helper assumes ownership and validity of the response data lifetime extend through the call; it does not make defensive copies beyond the encoded content.

# main

# `main`

## Overview
`main` is the entry point of the `online-ticket-dump` CLI utility. It bootstraps a Qt console application, parses user-supplied command line options, and issues an HTTP POST request to either Deutsche Bahn’s `fahrkarten.bahn.de` endpoint or SNCF’s `sncf-connect.com` endpoint to retrieve ticket/order data for a passenger. The function optionally records both the outgoing request and incoming response in a HAR (HTTP Archive) format for debugging, then emits the extracted ticket information as JSON to standard output before exiting.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `argc` | `int` | Argument count supplied by the operating system. |
| `argv` | `char**` | Argument vector containing the command line inputs. Passed into `QCoreApplication` for parsing. |

## Returns
- **Type:** `int`
- **Description:** The return value is the exit code from `QCoreApplication::exec()`. On success, the application typically returns `0`. Any fatal issues (missing required options, inability to create a network request, etc.) terminate the program via `QCommandLineParser::showHelp(1)`, which exits with code `1`.

## Exceptions / Errors
- The function does **not** throw C++ exceptions.
- If required command line options (`--name`, `--ref`, `--source`) are omitted, the parser displays the help text and exits with code `1`.
- If the `--har` option is supplied but the HAR file cannot be opened for writing, a warning is logged via `qWarning()` (`f.errorString()`), but the application continues.
- Any network errors triggered by `QNetworkReply` should be visible through `HttpResponse::fromNetworkReply()` and can affect the JSON extraction output.

## Examples

### Example 1 — Dump a Deutsche Bahn ticket and record HAR
```bash
online-ticket-dump \
  --name "Muster" \
  --ref "12345678" \
  --source db \
  --kwid "550e8400-e29b-41d4-a716-446655440000" \
  --har /var/log/ticket.har
```
This command queries the Deutsche Bahn backend using the passenger’s last name, ticket reference, and optional kwid UUID. It stores the HTTP exchange in `/var/log/ticket.har` while printing the extracted ticket data (as JSON) to STDOUT.

### Example 2 — Dump an SNCF ticket without HAR logging
```bash
online-ticket-dump --name "Durand" --ref "ABC123" --source sncf
```
The application sends a POST request matching SNCF’s `trips-by-criteria` API, decodes the response with `ExtractorEngine`, and prints the JSON result. No HAR file is created because `--har` was not provided.

## Notes
- **Command Line Options**  
  The application exposes the following CLI switches:
  - `--name <name>`: Passenger last name (required).
  - `--ref <ref>`: Ticket reference number (required).
  - `--source <provider>`: Ticket provider; valid values are `db` and `sncf` (required).
  - `--kwid <ref>`: Optional kwid UUID needed for DB requests.
  - `--har <file>`: Optional path to write HAR-formatted HTTP communication.

- **Network Requests**  
  - For `source=db`, the tool POSTs XML to `https://fahrkarten.bahn.de/mobile/dbc/xs.go?` with request headers set to `application/x-www-form-urlencoded`.
  - For `source=sncf`, it targets `https://www.sncf-connect.com/bff/api/v1/trips/trips-by-criteria` with JSON payload and custom headers (including `x-bff-key`).

- **HAR Logging**  
  The outgoing POST request is captured by `harPostRequest`, and — if `--har` is given — the response is serialized via `harResponse` so that a complete HAR entry can be written, containing both request and response.

- **Response Processing**  
  The asynchronous `QNetworkReply` is converted into a platform-agnostic `HttpResponse`, passed to `ExtractorEngine`, and printed as JSON (`qDebug().noquote() << ...`). After handling HAR output (if requested), the application quits cleanly.

- **Threading & Lifecycle**  
  `main` uses a single `QNetworkAccessManager`, ties the reply’s `finished` signal to a lambda capturing the application, parser options, and HAR state, then enters the Qt event loop via `app.exec()`.

Keep these behaviors in mind when reusing or extending `online-ticket-dump`, especially if you need to support additional providers, modify logging, or integrate into larger tooling.

# app

```markdown
# `app`

Constructs a `QCoreApplication` instance named `app` to initialize the Qt event loop and application environment in a non‑GUI (console) Qt application.

---

## Overview

The line:

```cpp
QCoreApplication app(argc, argv);
```

creates a `QCoreApplication` object called `app` at the very start of `main()`. This object is responsible for:

- Initializing the Qt core application infrastructure (event loop, object trees, timers, etc.).
- Parsing and handling any built‑in Qt command‑line arguments.
- Serving as the foundation for all Qt-based non‑GUI (console) applications.

Without this object, most Qt facilities (signals/slots, timers, event dispatch, etc.) will not function properly.

---

## Parameters

| Parameter | Type       | Description                                                                                              |
| --------- | ---------- | -------------------------------------------------------------------------------------------------------- |
| `argc`    | `int &`    | Reference to the count of command‑line arguments. Qt may adjust this value to consume its own arguments. |
| `argv`    | `char **`  | Array of C‑strings representing the actual command‑line arguments.                                        |

> **Note:** The constructor signature in Qt is:
> ```cpp
> QCoreApplication::QCoreApplication(int &argc, char **argv);
> ```

---

## Returns

This statement does **not** return a value in the traditional sense. Instead, it **constructs** an object named `app` of type `QCoreApplication`, which lives for the duration of its scope (typically the lifetime of `main()`).

---

## Exceptions / Errors

| Condition                                                                                 | Result                                                                                 |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Out‑of‑memory when allocating internal Qt data structures                                  | May throw `std::bad_alloc`.                                                            |
| More than one `QCoreApplication` (or subclass) is instantiated in the same process        | Triggers a Qt debug/assertion failure (undefined behavior in release builds).          |
| Invalid or malformed input arguments (very rare at this stage)                            | Qt does not typically throw; invalid usage may lead to silent misconfiguration.        |

---

## Examples

### Example 1: Minimal Console Application

```cpp
#include <QCoreApplication>
#include <QDebug>

int main(int argc, char *argv[])
{
    // Initialize the Qt core application
    QCoreApplication app(argc, argv);

    // Use Qt debugging facility
    qDebug() << "Hello from QCoreApplication!";

    // Enter the Qt event loop (blocks here until quit() is called)
    return app.exec();
}
```

### Example 2: Single‑Shot Timer to Exit After Delay

```cpp
#include <QCoreApplication>
#include <QTimer>
#include <QDebug>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Schedule the application to quit after 2 seconds
    QTimer::singleShot(2000, &app, &QCoreApplication::quit);
    qDebug() << "Application will exit in 2 seconds...";

    // Start processing events
    return app.exec();
}
```

---

## Notes

- **Single Instance Requirement**  
  You must create **exactly one** `QCoreApplication`, `QApplication`, or `QGuiApplication` per process. Creating more than one instance leads to undefined behavior.

- **Construction Order**  
  Instantiate the application object **before** creating any other Qt objects (e.g., `QObject` subclasses, timers, translators) or calling Qt API that relies on a valid application instance.

- **Command‑Line Argument Handling**  
  `QCoreApplication` automatically parses and removes Qt‑specific arguments (such as `-platform`, `-style`, etc.). For custom options, use `QCommandLineParser` after constructing `app`.

- **Event Loop Control**  
  - Call `app.exec()` to start the event loop.  
  - Call `app.quit()` or `app.exit(code)` from within your code (or via signals) to exit the loop and return control to `main()`.

- **Headers and Linkage**  
  - Include `<QCoreApplication>`.  
  - Link against the QtCore module (e.g., `QT += core` in qmake or `find_package(Qt6 COMPONENTS Core REQUIRED)` in CMake).

---

*End of documentation.*
```

# f

# Function `f`

Creates a Qt file object (`QFile`) bound to a given HAR‑file path. This utility function centralizes the construction (and optional opening) of a `QFile` so that callers can immediately operate on HAR files in a consistent, Qt‑centric manner.

---

## Signature

```cpp
#include <QFile>
#include <QString>

/**
 * @brief Constructs (and opens) a QFile for the specified HAR file path.
 *
 * This function wraps the creation of a QFile object for a HAR file (.har),
 * opens it in read‑only mode, and returns the ready‑to‑use file handle.
 *
 * @param harPath  The absolute or relative path to the HAR file on disk.
 * @return QFile   A QFile instance opened in ReadOnly mode.
 *                 If opening fails, the returned QFile will be closed;
 *                 callers must check isOpen() before proceeding.
 */
QFile f(const QString &harPath);
```

---

## Overview

The `f` function is a small factory/helper that:

1. **Constructs** a `QFile` object bound to a given file system path (`harPath`).
2. **Opens** the file in **read‑only** mode (`QIODevice::ReadOnly`).
3. **Returns** the opened `QFile` for immediate use (e.g., reading, mapping).

This pattern abstracts away the boilerplate of instantiating and opening a `QFile` every time you want to read a HAR file.

---

## Parameters

| Parameter | Type             | Description                                                 |
|:---------:|:-----------------|:------------------------------------------------------------|
| `harPath` | `const QString&` | Absolute or relative filesystem path to the target HAR file. |

---

## Returns

| Return Type | Description                                                                                           |
|:-----------:|:------------------------------------------------------------------------------------------------------|
| `QFile`     | A `QFile` object associated with `harPath`, **already opened** in read‑only mode if successful. <br> If the file could not be opened, the returned `QFile::isOpen()` will be `false`, and you can inspect `file.error()` / `file.errorString()`. |

---

## Exceptions / Error Handling

- **No C++ exceptions** are thrown by `f` itself.
- Opening errors are signaled via the returned `QFile`:
  - Check `file.isOpen()` to verify success.
  - On failure, `file.error()` (an enum) and `file.errorString()` (human‑readable) provide diagnostics.
- Passing an **empty** or **invalid** path will result in a `QFile` that cannot open; always validate `harPath` and the returned file handle.

---

## Examples

### Example 1: Read‑all Contents of a HAR File

```cpp
#include <QDebug>
#include <QFile>
#include <QByteArray>

// Acquire and open the QFile for reading
QFile file = f("/path/to/trace.har");
if (!file.isOpen()) {
    qCritical() << "Cannot open HAR file:" << file.errorString();
    return;
}

// Read entire file into memory
QByteArray rawData = file.readAll();
file.close();

// Process rawData (e.g., parse JSON, analyze network trace, etc.)
qDebug() << "Read" << rawData.size() << "bytes from HAR file.";
```

### Example 2: Verify Existence and Open Stream Filter

```cpp
#include <QDebug>
#include <QFile>
#include <QTextStream>

QFile file = f("C:\\temp\\session.har");
if (!file.exists()) {
    qWarning() << "HAR file not found at" << file.fileName();
    return;
}

if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
    qCritical() << "Failed to open as text:" << file.errorString();
    return;
}

// Wrap in QTextStream for line‑by‑line processing
QTextStream in(&file);
while (!in.atEnd()) {
    QString line = in.readLine();
    // e.g. filter or process each line of the HAR JSON
    if (line.contains("\"status\": 200")) {
        qDebug() << "OK entry:" << line.trimmed();
    }
}
file.close();
```

---

## Notes & Implementation Details

1. **Default Mode**  
   By design, `f()` opens the file in **read‑only** mode (`QIODevice::ReadOnly`). If you need write access or streaming flags (e.g. `QIODevice::Append`), wrap or overload this helper accordingly.

2. **Threading & Event Loop**  
   Although `QFile` I/O calls are blocking, if you intend to perform asynchronous or non‑blocking operations, ensure the thread has a running Qt event loop or consider using `QFileDevice::waitForReadyRead()`.

3. **Implicit Sharing**  
   `QFile` is a lightweight handle. Copying the returned object (`QFile fileCopy = file;`) is inexpensive, but be aware that all copies refer to the **same underlying file descriptor**.

4. **Path Portability**  
   - On Windows, use backslashes (`"C:\\data\\trace.har"` or raw strings `R"(C:\data\trace.har)"`).
   - On Unix/macOS, use forward slashes (`"/var/log/trace.har"`).
   - An empty or malformed `QString` for `harPath` will not throw but will prevent successful opening.

5. **Error Inspection**  
   After calling `f()`, always guard with:
   ```cpp
   if (!file.isOpen()) {
       // handle error: file.error(), file.errorString()
   }
   ```
   This ensures robust error reporting and prevents undefined behavior when attempting to read from or write to a closed file.