# ExtractorScriptEngine

# ExtractorScriptEngine

## Overview
The `ExtractorScriptEngine` class provides a scripting engine tailored for extracting, preprocessing, and executing scripts within the extractor framework. Its default constructor initializes an instance to its default, empty state, ready for further configuration or script execution.

---

## Constructor

```cpp
ExtractorScriptEngine::ExtractorScriptEngine() = default;
```

### Parameters
This constructor takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

### Returns
A new, default-initialized instance of `ExtractorScriptEngine`.

| Return Type               | Description                                      |
|:-------------------------:|:------------------------------------------------:|
| `ExtractorScriptEngine`    | Instance with all members set to their default values. |

### Exceptions / Errors
This default constructor does **not** throw any exceptions and has no failure conditions.

---

## Examples

Below are two practical usage scenarios for the default constructor of `ExtractorScriptEngine`.

### Example 1: Basic Instantiation

Instantiate the engine in its default state before any configuration or script loading.

```cpp
#include "ExtractorScriptEngine.h"

int main() {
    // Create a default script engine instance
    ExtractorScriptEngine engine;

    // At this point, engine is ready for further setup.
    return 0;
}
```

### Example 2: Instantiation Followed by Configuration

Immediately configure the newly created engine (e.g., setting include paths or custom functions) before execution.

```cpp
#include "ExtractorScriptEngine.h"

int main() {
    // Default-construct the engine
    ExtractorScriptEngine engine;

    // Example configuration calls (pseudocode)
    engine.setIncludePath("/usr/local/my-scripts");
    engine.registerFunction("log", [](const std::string& msg) {
        std::cout << "[ScriptLog] " << msg << std::endl;
    });

    // Now the engine is ready to run or extract scripts
    engine.executeScript("initialize.js");
    return 0;
}
```

---

## Notes
- **Trivial Initialization**: Because the constructor is `= default`, no custom initialization logic runs. All member variables are value-initialized.
- **Zero Overhead**: The compiler will optimize away any call overhead, ensuring that default construction is as lightweight as possible.
- **Further Setup Required**: An `ExtractorScriptEngine` instance alone does nothing; you must configure script paths, callbacks, or load scripts before execution.
- **Compatibility**: Being a defaulted constructor, it remains noexcept if all member default constructors are noexcept. This can be important for container-emplacement scenarios (e.g., `std::vector::emplace_back`).

---

*End of `ExtractorScriptEngine` default constructor documentation.*

# ensureInitialized

```markdown
# `ensureInitialized`

## Overview
`ensureInitialized` is a helper method that lazily bootstraps the `ExtractorScriptEngine`. It checks whether the engine's private data (`d`) has already been constructed, and if not, initializes the JavaScript engine, wires up the relevant JS APIs (`JsonLd`, `Barcode`, `ByteArray`, `ExtractorEngine`), and prepares a watchdog timer to interrupt long-running scripts. This ensures that the engine is ready for script execution without performing redundant initialization.

## Parameters
This method takes **no parameters**.

## Returns
- **Type**: `void`  
- **Description**: The method performs initialization side effects only; it does not return a value.

## Exceptions / Errors
- No explicit exceptions are thrown by this method. However, allocation failures (e.g., `std::make_unique`, `new`) could propagate `std::bad_alloc` in out-of-memory scenarios.
- If any of the JS binding objects fail to construct correctly, the engine may be left in an uninitialized state, but no exceptions are raised in the current implementation.

## Examples

### Example 1: Ensuring Engine Readiness Before Scripting
```cpp
ExtractorScriptEngine scriptEngine;
// Before executing any user scripts, ensure initialization is complete.
scriptEngine.ensureInitialized();
// Now it is safe to evaluate scripts via the engine API.
```

### Example 2: Lazy Initialization in a Script Execution Helper
```cpp
void runUserScript(ExtractorScriptEngine &engine, const QString &script)
{
    engine.ensureInitialized();
    // Execute the script now that the engine is guaranteed to be ready.
    // ...
}
```

## Notes
- The initialization is guarded by a cached private pointer (`d`), so repeated calls are no-ops once the engine is initialized.
- Registered JS APIs expose application-specific functionality to scripts, such as JSON-LD helpers, barcode utilities, byte arrays, and core engine controls.
- A watchdog timer is created and runs on its own thread to interrupt the JS engine if a script exceeds a one-second execution window, preventing runaway scripts from hanging the dispatcher.
- The watchdog timer is wired with `Qt::DirectConnection` to ensure the interruption request is delivered immediately, even across threads.
- As part of initialization, several `QObject` wrappers are injected into the global JavaScript object, giving scripts direct access to C++ helper classes.
- This method should be called before any interaction with the script engine from C++ or embedded scripts to guarantee dependencies are available.
```

# setExtractorEngine

```markdown
# `setExtractorEngine`

## Overview
`setExtractorEngine` binds an `ExtractorEngine` instance to the script engine, ensuring that the scripting APIs operate on the correct extraction backend. It first guarantees that the `ExtractorScriptEngine` has been initialized, then updates the internal APIs so that both the general engine interface (`m_engineApi`) and the barcode decoder (`m_barcodeApi`) refer to the provided engine. This method keeps the script-facing wrappers synchronized with the active extraction logic.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `engine` | `ExtractorEngine *` | Pointer to the extraction engine implementation that the script engine should delegate to. The supplied engine is used to service both general extractor calls and barcode decoding requests from scripts. |

## Returns
- **Type**: `void`  
- **Description**: Performs the necessary side effects to wire the script APIs to the provided engine instance. No value is returned.

## Exceptions / Errors
- No explicit exceptions are thrown by this method. However:
  - If `ensureInitialized` fails (e.g., due to memory allocation issues while setting up the script engine), the failure may manifest as a propagated `std::bad_alloc` or similar allocation-related error.
  - Passing a `nullptr` engine may leave the script APIs in an unusable state, depending on how `m_engineApi` and `m_barcodeApi` handle null pointers.

## Examples

### Example 1: Initializing the script engine with a concrete extractor before running scripts
```cpp
ExtractorScriptEngine scriptEngine;
auto engine = new MyCustomExtractorEngine();
scriptEngine.setExtractorEngine(engine);
// The script engine is now wired to MyCustomExtractorEngine and can execute user scripts that call back into it.
```

### Example 2: Swapping the underlying engine at runtime
```cpp
void switchEngine(ExtractorScriptEngine &scriptEngine, ExtractorEngine *newEngine)
{
    // Ensure new engine is configured before exposing to scripts.
    newEngine->initialize();
    scriptEngine.setExtractorEngine(newEngine);
    // Scripts executed after this point will use newEngine.
}
```

## Notes
- `setExtractorEngine` is typically called once after the script engine is constructed and before any user scripts are evaluated. It ensures that the internal API objects always reference an initialized `ExtractorEngine`.
- The method relies on `ensureInitialized` to lazily construct the `ExtractorScriptEngine` internals. This means that calling `setExtractorEngine` also initializes the underlying JavaScript environment if it was not already set up.
- After this call, the barcode-specific scripts consult `engine->barcodeDecoder()` via `m_barcodeApi`, so the provided engine must supply a valid decoder.
- Since `setExtractorEngine` operates through raw pointers, ownership semantics (e.g., who deletes the engine) must be managed externally to avoid dangling references.
```

# fileNameToUrl

```markdown
# `fileNameToUrl`

Converts a Qt resource or local filesystem path into a URL string suitable for Qt’s URL‐based APIs.  
If the input path starts with a colon (`:`), it is treated as a Qt resource and rewritten with the `qrc:/` scheme. Otherwise, it is treated as a regular filesystem path and converted to a `file:///` URL.

---

## Declaration

```cpp
static QString fileNameToUrl(const QString &fileName);
```

---

## Overview

`fileNameToUrl` takes a single file‐path-like `QString` and returns a properly formatted URL:

- **Qt Resource Path** (starts with `:`) → `qrc:/…`
- **Filesystem Path** (any other string) → `file:///…`

This is useful whenever you need to feed a file or resource into Qt components that accept URLs (e.g. QML `Image.source`, `QWebEngineView::load()`, etc.).

---

## Parameters

| Name      | Type              | Description                                                                                           |
|:---------:|:-----------------:|:------------------------------------------------------------------------------------------------------|
| `fileName`| `const QString &` | The path to convert.  
- If it starts with `:` it is assumed to be a Qt resource path.  
- Otherwise it is treated as a local filesystem path (absolute or relative). |

---

## Return Value

**Type:** `QString`

A URL-formatted string:

- **Resource paths** → begins with `qrc:/` (no colon after the scheme).  
- **Filesystem paths** → begins with `file:///`.  

Returns an empty `QString` if `fileName` is empty or invalid.

---

## Exceptions / Error Handling

- This function does **not** throw C++ exceptions.
- An empty or malformed `fileName` yields an empty `QString`.
- `QUrl::fromLocalFile()` percent-encodes special characters according to RFC 3986.

---

## Examples

### 1. Converting a Qt Resource Path

```cpp
#include <QDebug>

// Suppose you have a resource at ":/images/logo.png"
QString resUrl = fileNameToUrl(":/images/logo.png");
// resUrl == "qrc:/images/logo.png"
qDebug() << resUrl;
```

### 2. Converting an Absolute Filesystem Path (Windows)

```cpp
#include <QDebug>

QString winPath = R"(C:\Users\alice\Documents\report.pdf)";
QString winUrl  = fileNameToUrl(winPath);
// winUrl == "file:///C:/Users/alice/Documents/report.pdf"
qDebug() << winUrl;
```

### 3. Converting an Absolute Filesystem Path (Unix)

```cpp
#include <QDebug>

QString unixPath = "/home/alice/docs/readme.md";
QString unixUrl  = fileNameToUrl(unixPath);
// unixUrl == "file:///home/alice/docs/readme.md"
qDebug() << unixUrl;
```

---

## Notes & Implementation Details

- **Zero‐copy substring operations**  
  Uses `QLatin1StringView` and `QStringView` (Qt 5.10+) to avoid unnecessary allocations when rewriting resource paths.
- **Resource‐scheme detection**  
  `fileName.startsWith(QLatin1Char(':'))` is the sole check for Qt resources.
- **Filesystem‐scheme conversion**  
  `QUrl::fromLocalFile(fileName).toString()` handles all platform quirks (e.g. drive letters on Windows, percent‐encoding).
- **Static linkage**  
  Declared `static` to restrict linkage (typically used inside a .cpp or private class section).
- **Empty input**  
  If `fileName` is empty, the function returns an empty `QString`, not a malformed URL.

---

## Source Code

```cpp
static QString fileNameToUrl(const QString &fileName)
{
    if (fileName.startsWith(QLatin1Char(':'))) {
        // Qt resource: strip leading ':' and prepend "qrc:/"
        return QLatin1StringView("qrc:/") + QStringView(fileName).mid(1);
    }
    // Local filesystem: use QUrl to build a file:/// URL with proper encoding
    return QUrl::fromLocalFile(fileName).toString();
}
```
```

# printScriptError

# `printScriptError`

```cpp
static void printScriptError(const QJSValue &result, const QString &fileNameFallback);
```

---

## Overview

`printScriptError` is a utility function for logging JavaScript exceptions or errors produced by Qt’s `QJSEngine` (or `QQmlEngine`). When a script evaluation fails (i.e. `QJSValue::isError()` returns true), this function extracts the script file name, line number, and error message, then logs a warning in a consistent, machine‑parsable format.  

> **Note:** Do **not** change the log formatting without also updating the KItinerary Workbench tooling that parses these messages.

---

## Parameters

| Name                  | Type                 | Description                                                                                                                                                                                     |
|:---------------------:|:--------------------:|:------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `result`              | `const QJSValue &`   | The result of a script evaluation. This is expected to represent an error (i.e. `result.isError() == true`). The function will query the `"fileName"` and `"lineNumber"` properties on it.   |
| `fileNameFallback`    | `const QString &`    | A fallback file path (or Qt‑resource identifier) to use if `result.property("fileName")` is not a string. Internally this is passed to `fileNameToUrl()` to produce a URL‑style string.        |

---

## Return Value

`void`

This function does **not** return a value; it only emits a warning to the Qt logging framework.

---

## Exceptions / Error Handling

- **No exceptions thrown.**  
- If `result.property("fileName")` is not a valid string, `fileNameFallback` will be converted into a URL via `fileNameToUrl()` (see dependency documentation).
- If the `"lineNumber"` property is missing or not an integer, it will be coerced to `0` by `toInt()`.
- The function assumes that `result.toString()` yields a meaningful description of the JavaScript error.

---

## Examples

### Example 1: Logging a Thrown JavaScript Error

```cpp
#include <QCoreApplication>
#include <QJSEngine>
#include <QJSValue>

// Assume printScriptError is declared in ErrorUtils.h
#include "ErrorUtils.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    QJSEngine engine;

    // This script will throw an exception
    QJSValue result = engine.evaluate("function foo() { throw new Error('Invalid input'); } foo();");

    if (result.isError()) {
        // The fallback file name is only used if result.property("fileName") is not set
        printScriptError(result, "/path/to/myScript.js");
    }

    return 0;
}
```

**Possible logged output:**
```
JS ERROR: [/path/to/myScript.js]:1: Error: Invalid input
```

---

### Example 2: Using a Qt Resource Fallback

```cpp
QJSEngine engine;
// Load and evaluate a script from Qt resources
QFile scriptFile(":/scripts/processData.js");
scriptFile.open(QIODevice::ReadOnly);
QString scriptContent = scriptFile.readAll();
scriptFile.close();

QJSValue result = engine.evaluate(scriptContent, "processData.js");

if (result.isError()) {
    // Since "processData.js" is just a name, we use a QRC fallback to build a proper URL
    printScriptError(result, ":/scripts/processData.js");
}
```

**Possible logged output:**
```
JS ERROR: [qrc:/scripts/processData.js]:42: ReferenceError: foo is not defined
```

---

## Notes & Implementation Details

- **Log formatting**  
  Uses `qCWarning(Log).noquote().nospace()` to avoid extra quotation marks or spaces, producing a tight, parseable line:
  ```
  JS ERROR: [<file-url>]:<line-number>: <message>
  ```
- **`fileNameToUrl` integration**  
  When the JS `fileName` property is missing or not a string, the provided `fileNameFallback` is converted into a URL (e.g. `qrc:/…` or `file:///…`) by `fileNameToUrl()`.
- **Minimal allocations**  
  Script‑error properties are accessed via `QStringLiteral` for the lookup keys, avoiding dynamic QString allocations.
- **Line‑number coercion**  
  `result.property("lineNumber").toInt()` silently falls back to `0` if the property is missing or malformed.
- **No Qt signal/slot or UI dependencies**  
  The function only writes to the Qt logging framework and can be used in console apps, services, or GUI applications without modification.
- **Tie‑in with KItinerary**  
  Any change to the message format (brackets, colons, spacing) must be mirrored in the KItinerary Workbench code that scans these logs for automated error reporting.

# loadScript

# `loadScript`

## Overview
`ExtractorScriptEnginePrivate::loadScript` loads and evaluates a JavaScript extractor script from disk and injects it into the engine instance managed by `ExtractorScriptEnginePrivate`. The method ensures that the file can be read, forwards its contents to `QJSEngine::evaluate`, and logs any JavaScript errors through `printScriptError`. It is designed to be called whenever the extractor script needs to be (re)loaded, for example on startup or when the user edits the script through the KItinerary Workbench.

## Parameters

| Name       | Type             | Description |
|------------|------------------|-------------|
| `fileName` | `const QString &` | Filesystem path or Qt resource identifier pointing to the extractor script to load. If empty, the method immediately returns `false`. |

## Returns

| Type    | Description |
|---------|-------------|
| `bool`  | Returns `true` if the script was successfully opened and evaluated without JavaScript errors. Returns `false` if the file cannot be opened, if `fileName` is empty, or if the script evaluation produced an error (a warning is logged via `printScriptError`). |

## Exceptions / Error Handling

- **No C++ exceptions** are thrown by this function.
- If the `QFile` cannot be opened for reading, a warning is emitted (`qCWarning`) and the function returns `false`.
- If `QJSEngine::evaluate` reports an error (`QJSValue::isError()` returns `true`), the error is logged through `printScriptError(fileName)` and the function returns `false`.
- Empty `fileName` strings are treated as invalid and cause early return with `false`.

## Examples

### Example 1: Loading a Script from Disk
```cpp
ExtractorScriptEnginePrivate enginePrivate;
if (!enginePrivate.loadScript("/home/user/scripts/extractor.js")) {
    qWarning() << "Extractor script failed to load. Please check the file for syntax errors.";
}
```
If `/home/user/scripts/extractor.js` contains invalid JavaScript, `printScriptError` logs the failing line and message, and `loadScript` reports failure.

### Example 2: Reloading Scripts During Development
```cpp
connect(&fileWatcher, &QFileSystemWatcher::fileChanged, [&enginePrivate](const QString &path) {
    enginePrivate.loadScript(path);
});
```
This pattern allows the extractor script to be reloaded automatically when the developer modifies the file, enabling live-editing scenarios (as long as the script evaluates cleanly).

## Notes

- The method uses `QFile::ReadOnly` to prevent any accidental modifications to the script file.
- `printScriptError` is used to keep log formatting consistent with the rest of the application; changing the log format would require updates to the KItinerary Workbench tooling.
- The comment at the top hints at potential optimization (skipping evaluation if the desired script is already loaded), but this is not implemented to avoid interfering with live-editing workflows.
- Even though `loadScript` evaluates the entire content of the script each time it is called, this design allows for simple reloading and keeps the implementation focused on correctness rather than caching.

# f

# `f`

Constructs and returns a `QFile` object for a given file path. This lightweight helper function encapsulates the creation of a `QFile` instance without opening the file; you can then perform open, read, write, or existence checks on the returned object.

---

## Synopsis

```cpp
#include <QFile>

/**
 * @brief Constructs a QFile object for the given file name.
 * @param fileName The path (absolute or relative) to the target file.
 * @return QFile A new QFile object bound to the specified file path.
 */
QFile f(const QString &fileName);
```

---

## Overview

The `f` function is a simple factory‐style wrapper around the `QFile` constructor. By centralizing object creation, it can:

- Reduce boilerplate in your code when you need to obtain a `QFile` instance.
- Serve as a single point of extension if you later want to add logging, profiling, or custom initialization logic.
- Make function calls more expressive—`auto file = f("data.txt");` clearly signals “give me a `QFile` for this path.”

> **Note:** Calling `f(...)` does **not** open the file. You must explicitly call `file.open(...)` before performing I/O operations.

---

## Parameters

| Name       | Type           | Description                                                  |
|:----------:|:--------------:|:-------------------------------------------------------------|
| `fileName` | `QString`      | The file path (absolute or relative) to associate with the `QFile` object. |

---

## Returns

| Type   | Description                                                                 |
|:------:|:----------------------------------------------------------------------------|
| `QFile`| A `QFile` instance that references the file at `fileName`. The file is not opened automatically. |

---

## Exceptions / Errors

- **Constructor Behavior**  
  The `QFile` constructor invoked by `f()` does **not** throw C++ exceptions.  
- **Subsequent I/O Errors**  
  Any errors encountered when you later call methods like `open()`, `read()`, or `write()` can be retrieved via:
  - `QFile::error()`  
  - `QFile::errorString()`  

  **Example**  
  ```cpp
  QFile file = f("data.txt");
  if (!file.open(QIODevice::ReadOnly)) {
      qWarning() << "Cannot open file:" << file.errorString();
      // Handle failure...
  }
  ```

---

## Examples

### 1. Reading a Text File

```cpp
#include <QFile>
#include <QTextStream>
#include <QDebug>

// Acquire a QFile object via f()
QFile file = f("input.txt");

// Open for reading as plain text
if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
    qWarning() << "Failed to open input.txt:" << file.errorString();
    return;
}

// Stream the contents line by line
QTextStream in(&file);
while (!in.atEnd()) {
    QString line = in.readLine();
    qDebug() << line;
}

file.close();
```

### 2. Writing Binary Data

```cpp
#include <QFile>
#include <QByteArray>

// Create a QFile for output
QFile file = f("/var/log/output.bin");

// Open for writing (will overwrite existing content)
if (!file.open(QIODevice::WriteOnly)) {
    throw std::runtime_error(file.errorString().toStdString());
}

// Prepare and write some binary payload
QByteArray payload{/* … fill payload … */};
qint64 written = file.write(payload);
if (written != payload.size()) {
    qWarning() << "Incomplete write:" << file.errorString();
}

file.close();
```

### 3. Checking File Existence

```cpp
#include <QDebug>

QFile file = f("config.json");
if (file.exists()) {
    qDebug() << "Config file is present.";
} else {
    qDebug() << "Config file is missing!";
}
```

---

## Notes

- **Lazy Initialization**  
  The `f()` function does not open the file. You have full control over when and how the file is opened (e.g., read vs. write, text vs. binary).
- **Copy‐On‐Write & Move Semantics**  
  `QFile` is implicitly shared (copy-on-write) and supports move semantics. Returning it by value is efficient.
- **Thread Affinity**  
  A `QFile` object created via `f()` follows Qt’s QObject thread‐affinity rules once you open it (i.e., the thread that calls `open()` “owns” the underlying file handle until `close()`).
- **Extensibility**  
  If you later need logging or profiling around every `QFile` creation, augment this single helper function rather than modifying every call site.

---

*End of documentation for `f`*

# execute

## Overview

`ExtractorScriptEngine::execute` is responsible for running a script extractor defined by `extractor` against a document node and an optional trigger node. It initializes the script engine, enforces a watchdog timer to avoid runaway scripts, invokes the extractor’s entry point, converts the result into a normalized `ExtractorResult` (a vector-like `QJsonArray` of objects), and ensures the engine is cleaned up before returning. The function also handles logging of any JavaScript errors via `printScriptError` and gracefully returns an empty result for any failure case.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `extractor` | `const ScriptExtractor *` | The extractor descriptor that provides the script file name and the entry function name to run. Must outlive this call. |
| `node` | `const ExtractorDocumentNode &` | The primary document node whose content the script should process. The node is temporarily bound to the script engine so scripts can access `this`-like helper APIs. |
| `triggerNode` | `const ExtractorDocumentNode &` | A secondary node that triggered the extraction (e.g., a click or selection). Scripts receive it as their third argument without being able to mutate the original node. |

## Returns

`ExtractorResult` — A JSON array of objects (`QJsonArray`) produced by the script. If the script returns an object, it is wrapped as a single-entry array. If the script returns an array, only object entries are preserved; non-object entries are discarded. Returns an empty result in case of failures (e.g., script load error, missing entry point, unhandled exception, or invalid return type).

## Exceptions / Errors

- No C++ exceptions are thrown.
- If the script cannot be loaded or the specified entry point is not callable, the function logs a warning and returns an empty result.
- Any JavaScript exception thrown during execution triggers `printScriptError`, logs the error message, and causes the function to return an empty result.
- If the script returns a non-object/non-array value, the function logs a warning (`"Invalid result type from script"`) and returns an empty result.
- Watchdog timer ensures the script is interrupted/stopped even in failure cases.

## Examples

### Example 1: Running a Script Extractor on a Selected Node

```cpp
ScriptExtractor extractor;
// extractor.scriptFileName() and extractor.scriptFunction() are predefined
ExtractorDocumentNode node = loadDocumentNode();
ExtractorDocumentNode triggerNode = node.cloneForTrigger();

ExtractorResult result = scriptEngine.execute(&extractor, node, triggerNode);
if (!result.isEmpty()) {
    // Process extracted data
}
```

### Example 2: Handling Script Errors Gracefully

```cpp
ScriptExtractor extractor = findExtractorForUri(uri);
ExtractorDocumentNode node = parseDocument(uri);
ExtractorDocumentNode triggerNode = getTriggerNode();

ExtractorResult result = scriptEngine.execute(&extractor, node, triggerNode);
if (result.isEmpty()) {
    qCWarning(Log) << "Extraction failed for" << extractor.scriptFileName();
    // The actual JS error has already been logged by printScriptError
}
```

## Notes

- **Initialization**: `ensureInitialized()` lazily prepares the script engine (e.g., registering helper APIs) before execution.
- **Watchdog**: A `QTimer` is started before script invocation and stopped afterward using `qScopeGuard` to ensure the timer is cleaned up regardless of early returns.
- **Script Contexts**: `node` and `triggerNode` are exposed to the JavaScript context via `setScriptEngine`. After execution, `qScopeGuard` clears the context and API state to avoid leaking references.
- **Engine APIs**: The engine API (`m_engineApi`) tracks the “current node” and is reset after the script finishes, ensuring subsequent executions start with a clean slate.
- **Argument Passing**: Scripts receive three arguments: the `content`/value of `node`, the full `node`, and the `triggerNode`.
- **Result Serialization**: Script results are converted to `QJsonValue` objects using `toVariant()` to remain compatible with the rest of the extractor framework.
- **Error Logging**: `printScriptError` is used whenever the script throws; it formats the error message consistently, which is relied on by external tooling (e.g., KItinerary Workbench).

# it

# `it`

An instance of **QJSValueIterator** named `it`, initialized with a JavaScript object (`QJSValue`) called `result`. This local iterator lets you traverse all enumerable properties of the JavaScript object in C++ when using Qt’s QJSEngine or QQmlEngine.

---

## Overview

When embedding or evaluating JavaScript in a Qt application (via **QJSEngine** or **QQmlEngine**), you often end up with a **QJSValue** that represents an object. The **QJSValueIterator** class provides a convenient way to walk through that object’s property names and values from C++.

```cpp
QJSValueIterator it(result);
```

In this snippet, `it` is a **QJSValueIterator** bound to the JavaScript object stored in `result`. You can then loop over all keys, fetch their corresponding values, and process them as needed.

---

## Parameters

| Name     | Type         | Description                                                                 |
|:--------:|:-------------|:----------------------------------------------------------------------------|
| `result` | `QJSValue`   | The JavaScript object (returned by a script evaluation or otherwise) whose properties you want to iterate over. |

> **Note:** `result` must be a JavaScript object or an array. If it is not an object (e.g. a number, string, or `undefined`), the iterator will have no properties to traverse.

---

## Returns

This line of code does **not** return a value. It declares and initializes a local variable `it` of type **QJSValueIterator**.

---

## Exceptions / Errors

- **No C++ exceptions** are thrown by this constructor.
- If `result` is not a JavaScript object or an array, the iterator simply behaves as empty (i.e., `hasNext()` will return `false` immediately).

---

## Usage Examples

### Example 1: Simple Object Traversal

```cpp
#include <QCoreApplication>
#include <QJSEngine>
#include <QJSValue>
#include <QJSValueIterator>
#include <QDebug>

int main(int argc, char *argv[])
{
    QCoreApplication a(argc, argv);

    QJSEngine engine;
    // Create a JavaScript object: { foo: 42, bar: "hello" }
    QJSValue result = engine.evaluate("({ foo: 42, bar: 'hello' })");

    // Instantiate the iterator
    QJSValueIterator it(result);
    while (it.hasNext()) {
        it.next();
        qDebug() << it.name() << ":" << it.value().toVariant();
    }

    return a.exec();
}
```

**Expected output:**
```
"foo" : 42
"bar" : "hello"
```

---

### Example 2: Nested Object and Type Checking

```cpp
#include <QJSEngine>
#include <QJSEngine>
#include <QJSValueIterator>
#include <QDebug>

void dumpObject(const QJSValue &obj, int indent = 0)
{
    QJSValueIterator it(obj);
    const QString indentStr(indent, ' ');

    while (it.hasNext()) {
        it.next();
        const QString key = it.name();
        QJSValue val       = it.value();

        if (val.isObject()) {
            qDebug().noquote() << indentStr + key + ": {";
            dumpObject(val, indent + 4);
            qDebug().noquote() << indentStr + "}";
        } else {
            qDebug().noquote()
                << indentStr + key + ":"
                << val.toVariant().toString();
        }
    }
}

int main()
{
    QJSEngine eng;
    QJSValue jsObj = eng.evaluate(R"(
        ({
            name: "Alice",
            age: 30,
            address: {
                city: "Wonderland",
                zip: 12345
            }
        })
    )");
    dumpObject(jsObj);
}
```

**Output:**
```
name: Alice
age: 30
address: {
    city: Wonderland
    zip: 12345
}
```

---

## Notes

- **Iteration Order:** The iteration follows the ECMAScript specification for property enumeration. In practice, this generally means insertion order for string keys, though the exact behavior may depend on the Qt version and underlying engine.
- **Performance:** Creating a new `QJSValueIterator` has minimal overhead. However, repeatedly constructing it in tight loops over large objects may have a small performance cost—consider caching results in C++ containers if needed.
- **Mutating During Iteration:** Modifying the underlying `QJSValue` (e.g., adding or removing properties) while iterating can lead to undefined traversal behavior. It’s best to copy needed data out of the JavaScript object before mutating it.
- **Thread Safety:** `QJSValueIterator` and the underlying `QJSEngine`/`QQmlEngine` are **not** thread-safe. Use them only on the thread where the engine was created.

---

> **References:**
> - [Qt Documentation · QJSValueIterator](https://doc.qt.io/qt-5/qjsvalueiterator.html)
> - [Qt Documentation · QJSEngine](https://doc.qt.io/qt-5/qjsengine.html)

# loadScript

# `loadScript`

```cpp
bool loadScript(const QString &fileName);
```

---

## Overview

The `loadScript` function is responsible for loading and executing a script file specified by its path. It reads the contents of the given file, passes them to the application’s script engine (e.g., `QJSEngine` or `QScriptEngine` under Qt), and evaluates the script. On successful loading and evaluation, it returns `true`; on failure (file not found, read error, syntax/runtime error in the script, etc.), it returns `false`.

---

## Parameters

| Name       | Type           | Description                                                                 |
|------------|----------------|-----------------------------------------------------------------------------|
| `fileName` | `const QString&` | The path to the script file to be loaded. Can be an absolute or relative path. |

---

## Return Value

| Type   | Description                                                                                   |
|--------|-----------------------------------------------------------------------------------------------|
| `bool` | Returns `true` if the file was successfully opened, read, and evaluated by the script engine.<br>Returns `false` if any error occurred (e.g., the file does not exist, cannot be read, or contains script errors). |

---

## Errors / Exceptions

`loadScript` handles errors internally and does not throw C++ exceptions. Instead, it returns `false` upon failure. Possible error conditions include:

| Error Condition                  | Behavior                                                   |
|----------------------------------|------------------------------------------------------------|
| File not found                   | Fails to open the file, logs an error, returns `false`.    |
| File read error                  | Unable to read full contents, logs an error, returns `false`. |
| Syntax error in script           | Script engine reports syntax error, logs details, returns `false`. |
| Runtime error during evaluation  | Script engine throws at runtime, logs details, returns `false`. |

> **Note:** It is recommended to connect to or query the script engine’s error-reporting facilities (e.g., `QJSEngine::hasError()`) if you need detailed error messages or stack traces.

---

## Examples

### Example 1: Loading a JavaScript file at Startup

```cpp
#include <QCoreApplication>
#include <QDebug>

// Assume we have a global QJSEngine instance:
extern QJSEngine* g_scriptEngine;

bool loadScript(const QString &fileName);

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    QString scriptPath = QCoreApplication::applicationDirPath() + "/scripts/init.js";
    if (!loadScript(scriptPath)) {
        qCritical() << "Failed to load initialization script:" << scriptPath;
        return -1;
    }

    // Continue with application startup…
    return app.exec();
}
```

### Example 2: Dynamically Reloading a Plugin Script

```cpp
#include <QFileDialog>
#include <QMessageBox>
#include <QDebug>

// Slot bound to a “Reload Script” button in a GUI application
void MyWindow::on_reloadScriptButton_clicked()
{
    QString fileName = QFileDialog::getOpenFileName(
        this,
        tr("Select Plugin Script"),
        QString(),
        tr("JavaScript Files (*.js);;All Files (*)")
    );

    if (fileName.isEmpty())
        return;  // User cancelled

    if (!loadScript(fileName)) {
        QMessageBox::warning(
            this,
            tr("Script Error"),
            tr("Could not load or execute the script:\n%1").arg(fileName)
        );
    } else {
        qInfo() << "Plugin script successfully reloaded:" << fileName;
    }
}
```

---

## Notes

- **Script Engine:**  
  Internally, this function typically uses Qt’s `QJSEngine` (or legacy `QScriptEngine`) to evaluate the script. If you maintain multiple script contexts, ensure you invoke the correct engine.

- **Path Handling:**  
  - If `fileName` is relative, it is resolved against the current working directory (`QDir::currentPath()`), or the application’s base directory (`QCoreApplication::applicationDirPath()`), depending on your project conventions.  
  - Consider normalizing paths with `QDir::cleanPath()` to avoid redundant separators.

- **Thread Safety:**  
  `QJSEngine` and `QScriptEngine` instances are not thread-safe. Ensure that `loadScript` is called on the thread that owns the script engine.

- **Encoding:**  
  The function assumes the script file is UTF‑8 encoded. If you need to support other encodings, load the file into a `QTextStream` with the appropriate codec.

- **Large Scripts:**  
  For very large scripts, loading and evaluating can incur a noticeable delay. If responsiveness is critical, consider evaluating scripts in a separate worker thread (with its own script engine), then marshaling results back to the GUI thread.

- **Error Reporting:**  
  To obtain detailed error messages (line numbers, stack traces), query the script engine’s error API immediately after a failed evaluation:

  ```cpp
  QJSValue result = engine.evaluate(scriptText, fileName);
  if (result.isError()) {
      qCritical() << "Uncaught exception at line"
                  << result.property("lineNumber").toInt()
                  << ":" << result.toString();
  }
  ```

---

*Document generated on* YYYY‑MM‑DD  
*Last reviewed by* Software Engineering Documentation Team.