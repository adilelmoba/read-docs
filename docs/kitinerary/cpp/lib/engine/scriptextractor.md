# ScriptExtractor

# ScriptExtractor Constructor Documentation

## Overview  
Initializes a new instance of the `ScriptExtractor` class. Internally, this constructor allocates and sets up the private implementation object (`ScriptExtractorPrivate`) using the PIMPL (Pointer to Implementation) idiom. Clients can immediately use the `ScriptExtractor` instance to load sources and extract embedded or standalone script segments without exposing any implementation details.

---

## Signature  
```cpp
ScriptExtractor::ScriptExtractor();
```

---

## Parameters  
This constructor does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | No parameters |

---

## Returns  
This is a constructor; it does not return a value. It creates and initializes a `ScriptExtractor` object in the caller’s context (stack or heap, depending on how you instantiate it).

---

## Exceptions / Errors  

| Exception Type           | Condition                                                                                       |
|:------------------------:|:-----------------------------------------------------------------------------------------------|
| `std::bad_alloc`         | Thrown if memory allocation for `ScriptExtractorPrivate` fails.                                 |
| Implementation-specific  | Any exceptions thrown by the `ScriptExtractorPrivate` constructor (e.g., if it does I/O setup) |

> **Note:** Clients should be prepared to catch exceptions if they cannot tolerate allocation or initialization failures.

---

## Examples

### Example 1: Stack‑allocated `ScriptExtractor`
```cpp
#include "ScriptExtractor.h"
#include <iostream>

int main() {
    try {
        // 1. Construct on the stack
        ScriptExtractor extractor;

        // 2. Load an HTML file containing <script> tags
        extractor.loadFromFile("index.html");

        // 3. Extract all script contents
        auto scripts = extractor.extractAll();
        std::cout << "Found " << scripts.size() << " script(s):\n";
        for (const auto& script : scripts) {
            std::cout << "--------\n" << script << "\n";
        }
    }
    catch (const std::exception& e) {
        std::cerr << "Error during script extraction: " << e.what() << std::endl;
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

### Example 2: Heap‑allocated `ScriptExtractor` with Smart Pointer
```cpp
#include "ScriptExtractor.h"
#include <iostream>
#include <memory>

int main() {
    // Allocate on the heap; automatically freed at scope exit
    auto extractorPtr = std::make_unique<ScriptExtractor>();

    // Provide a raw string as source (no file I/O)
    extractorPtr->setSourceString(
        "<html><head><script>console.log('Hello from inline!');</script></head></html>"
    );

    try {
        std::vector<std::string> scripts = extractorPtr->extractAll();
        std::cout << "Extracted " << scripts.size() << " inline script(s).\n";
    }
    catch (const std::exception& e) {
        std::cerr << "Extraction failed: " << e.what() << std::endl;
    }

    // extractorPtr is automatically destroyed here
    return 0;
}
```

---

## Notes
- **PIMPL Pattern**:  
  The constructor uses `std::make_unique<ScriptExtractorPrivate>()` to hide implementation details, reduce compile‑time dependencies, and improve ABI stability.
- **Exception Safety**:  
  The constructor is **not** marked `noexcept` since `std::make_unique` may throw `std::bad_alloc`. Code that cannot tolerate allocation failures should catch exceptions around instantiation.
- **Extensibility**:  
  Future enhancements or bug fixes can be applied to `ScriptExtractorPrivate` without requiring clients to recompile their code.
- **Thread Safety**:  
  Constructing separate instances of `ScriptExtractor` in different threads is safe. However, sharing a single instance across threads for extraction requires external synchronization if the class itself is not internally synchronized.

# load

```markdown
# `ScriptExtractor::load`

## Overview
`ScriptExtractor::load` initializes the extractor instance from a JSON definition. Given the JSON object, the source filename, and an optional index, it extracts metadata such as MIME type, filter expressions, script path, and the script entry function. The method also constructs a user-friendly name for the extractor instance for logging/debugging purposes and validates that the provided script and filters make the extractor runnable.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `obj` | `const QJsonObject &` | JSON definition describing the extractor. Expected keys include `"mimeType"`, `"filter"` (array of filter expressions), `"script"` (optional script filename), and `"function"` (optional entry function). |
| `fileName` | `const QString &` | Full path of the JSON file from which the definition was read. This is used to resolve relative script paths and to generate diagnostic information. |
| `index` | `int` | Index of the extractor definition within the JSON file. Used to disambiguate multiple definitions inside a single file when building the internal name. Negative values indicate that no explicit index should be appended. |

## Returns
| Type | Description |
| ---- | ----------- |
| `bool` | Returns `true` if the extractor definition is valid, meaning at least one filter exists, the MIME type is non-empty, and any referenced script file exists (if provided). Returns `false` otherwise, and the method logs an appropriate diagnostic message. |

## Exceptions / Errors
- The method never throws exceptions but reports failure via logging and return value:
  - Logs `invalid filter expression` and returns `false` if any filter object fails to load.
  - Logs `Script file not found` and returns `false` if a script is specified but the resolved file does not exist.
  - Returns `false` if the resulting filter list is empty or the MIME type string is empty (without additional logging).

## Examples

### Example 1: Basic extractor definition
```cpp
QJsonObject extractorDef{
    { "mimeType", "application/json" },
    { "filter", QJsonArray{ QJsonObject{ { "type", "mime" }, { "value", "application/json" } } } },
    { "script", "scripts/process_json.js" },
    { "function", "extract" }
};

ScriptExtractor extractor;
if (!extractor.load(extractorDef, "/etc/extractors/json-extractor.json", 0)) {
    qCWarning(Log) << "Failed to load JSON extractor definition";
}
```
This loads a single filter extractor that looks for `application/json`, resolves the script relative to `/etc/extractors`, and sets its entry point to `extract`.

### Example 2: Multiple definitions in one file
```cpp
QJsonArray definitions = readDefinitionsFromFile("/etc/extractors/multi.json");
for (int i = 0; i < definitions.size(); ++i) {
    ScriptExtractor extractor;
    if (!extractor.load(definitions.at(i).toObject(), "/etc/extractors/multi.json", i)) {
        continue; // skip invalid definitions
    }
    extractorRegistry.registerExtractor(extractor);
}
```
Loading each definition with an explicit index allows the extractor to generate unique internal names such as `definition:0`, `definition:1`, etc., facilitating finer-grained logging.

## Notes
- Filters are represented by `ExtractorFilter`. Each filter object must successfully load itself via `ExtractorFilter::load`; otherwise, this method aborts.
- The script entry function defaults to `"main"` when the `"function"` key is omitted.
- Script paths are resolved relative to the JSON file location using `QFileInfo`, so relative script references are interpreted as residing next to the definition file.
- The method populates several member variables (`m_fileName`, `m_index`, `m_mimeType`, `m_filters`, `m_scriptName`, `m_scriptFunction`, `m_name`) as side-effects, preparing the extractor for subsequent execution.
- Returns `false` if the definition lacks filters or MIME type even when no immediate error is logged; validation enforces that each extractor is minimally complete before use.
```

# fi

```markdown
# `fi`

```cpp
QFileInfo fi(fileName);
```

---

## Overview

The statement above creates a **`QFileInfo`** object named `fi`, initialized with the given path or filename.  
`QFileInfo` is a Qt convenience class that provides cross‑platform access to file and directory metadata (size, permissions, timestamps, existence checks, etc.) without opening the file.

---

## Parameters

| Name      | Type           | Description                                                                 |
|-----------|----------------|-----------------------------------------------------------------------------|
| fileName  | `QString`      | The file-system path or filename to inspect. May be absolute or relative.   |

---

## Returns

This construct does **not** return a value in the traditional function sense; instead, it declares and initializes a local variable:

- **`fi`**: A `QFileInfo` instance encapsulating metadata and status of the file or directory identified by `fileName`.

---

## Exceptions / Error Handling

- **No exceptions are thrown** by the `QFileInfo` constructor.
- If `fileName` is empty or points to a non‑existent path, the `QFileInfo` object will be in a “non‑existent” state:
  - `fi.exists()` will return `false`.
  - File‑related getters (e.g., `fi.size()`, `fi.owner()`) will return default or empty values.
- Use `fi.exists()` and related predicates (`fi.isFile()`, `fi.isDir()`, etc.) to guard against invalid paths.

---

## Examples

### Example 1: Checking for File Existence & Size

```cpp
QString configPath = "/etc/myapp/config.ini";
QFileInfo fi(configPath);

if (fi.exists() && fi.isFile()) {
    qDebug() << "Configuration file found:";
    qDebug() << "  Path:" << fi.absoluteFilePath();
    qDebug() << "  Size:" << fi.size() << "bytes";
} else {
    qWarning() << "Configuration file not found at" << fi.absoluteFilePath();
}
```

### Example 2: Extracting Extension and Directory

```cpp
QString logFile = "logs/2021-12-31_app.log";
QFileInfo fi(logFile);

// Get the file extension (suffix) and the containing directory
QString extension = fi.suffix();         // e.g. "log"
QString directory = fi.absolutePath();   // e.g. "/home/user/project/logs"

qDebug() << "Log directory:" << directory
         << "File extension:" << extension;
```

---

## Notes

- **Caching & Refresh**  
  `QFileInfo` caches file-system data at construction time. If the underlying file or directory changes after constructing `fi`, call `fi.refresh()` before querying updated metadata.
- **Overloads**  
  Besides `QString`, there is also a `QFileInfo(const QUrl &)` overload if you need to work with URLs.
- **Path Normalization**  
  On Windows, backslashes (`\`) are automatically normalized to the native format. Relative paths are resolved against the current working directory.
- **Performance Tip**  
  In tight loops, reusing a single `QFileInfo` instance and calling `setFile(path)` can be more efficient than repeatedly constructing new objects.
```

# toJson

## Overview
`ScriptExtractor::toJson` serializes the internal state of a `ScriptExtractor` instance into a structured `QJsonObject`. The resulting JSON object captures the extractor’s MIME type, the script file (with preference for relative filenames when metadata and script reside in the same directory), the script’s entry-point function, and the associated extractor filters. This method is typically used when the extractor configuration needs to be persisted, logged, or communicated via JSON-based IPC.

## Parameters
This method does not take any parameters; it operates solely on the internal state of the `ScriptExtractor` instance (`d`, the private implementation data).

## Returns
- **Type:** `QJsonObject`
- **Description:** A JSON object with the following key/value pairs:
  - `"mimeType"`: The MIME type associated with this extractor (`QString`).
  - `"script"`: The script reference. If the script file is in the same directory as the metadata file, only the filename is stored; otherwise, the full path is retained.
  - `"function"`: The name of the function within the script that should be invoked (`QString`).
  - `"filter"`: An array representing each configured `ExtractorFilter`, serialized via their own `toJson()` methods.

## Exceptions/Errors
- The method itself does not throw exceptions. However, note that:
  - `QFileInfo::canonicalPath()` can return an empty string if the file does not exist or cannot be resolved; this may affect the decision whether to store a relative or absolute script path.
  - If either the metadata path or script path is invalid/nonexistent, the resulting JSON will still be produced but may contain empty or unexpected path strings.

## Examples

### Example 1: Persisting extractor configuration
```cpp
ScriptExtractor extractor;
extractor.setMimeType(QStringLiteral("video/x-matroska"));
extractor.setScriptName(QStringLiteral("/home/user/scripts/extract.mjs"));
extractor.setScriptFunction(QStringLiteral("extractTracks"));
// configure filters...
QJsonObject configuration = extractor.toJson();
// configuration can now be serialized to disk, sent over DBus, etc.
```

### Example 2: Serializing a script reference located alongside metadata
```cpp
// Suppose metadataFile = "/home/user/project/meta.json"
// scriptFile = "/home/user/project/process.mjs"
ScriptExtractor extractor;
extractor.setMetadataFileName(QStringLiteral("/home/user/project/meta.json"));
extractor.setScriptName(QStringLiteral("/home/user/project/process.mjs"));
extractor.setScriptFunction(QStringLiteral("processSample"));
QJsonObject json = extractor.toJson();
// The "script" field in json will be "process.mjs" instead of the absolute path.
```

## Notes
- The method relies on `QFileInfo::canonicalPath()` to determine whether the metadata file and the script file share the same directory; when they do, the script is serialized as a relative filename to improve portability.
- Filters are serialized by invoking `ExtractorFilter::toJson()` on each configured filter and aggregating the results into a `QJsonArray`.
- All strings are inserted into the JSON object using `QStringLiteral` keys to avoid repeated runtime string construction.
- Because this method uses `QJsonObject` and `QJsonArray`, it integrates directly with Qt’s JSON serialization and can be easily converted to `QJsonDocument` for output.
- No external resources are opened, and no filesystem modifications occur during serialization; the method is purely read-only.

# name

```markdown
# `ScriptExtractor::name() const`

---

## Overview
Retrieves the human‑readable or identifier name of the script currently managed by this `ScriptExtractor` instance. This name often corresponds to the source file name, entry‐point identifier, or a user‑defined label for the script being extracted.

---

## Declaration
```cpp
QString ScriptExtractor::name() const;
```

---

## Parameters
This method does not take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns
| Return Type | Description |
|:-----------:|:-----------|
| `QString`   | The stored script name. If no name has been set, this will be an empty `QString`. |

---

## Exceptions / Errors
This method is guaranteed not to throw any C++ exceptions. It simply returns the internally stored `QString` by value (leveraging Qt’s implicit‐sharing mechanism).

---

## Examples

### Example 1: Basic Retrieval and Logging
```cpp
#include <QDebug>
#include "scriptextractor.h"

void printScriptName(const ScriptExtractor &extractor)
{
    // Retrieve the name and log it
    QString scriptName = extractor.name();
    if (scriptName.isEmpty()) {
        qWarning() << "Script name is not set.";
    } else {
        qDebug() << "Extracted script name:" << scriptName;
    }
}
```

### Example 2: Comparing Against an Expected Name
```cpp
#include <stdexcept>
#include "scriptextractor.h"

void validateScriptName(const ScriptExtractor &extractor, const QString &expectedName)
{
    if (extractor.name() != expectedName) {
        throw std::runtime_error(
            QString("Unexpected script name. Expected '%1', got '%2'.")
            .arg(expectedName, extractor.name())
            .toStdString()
        );
    }
    // Continue processing knowing the script name matches
}
```

---

## Notes
- **Const‑Correctness**: This is a `const` method, so it does not modify any member variables of the `ScriptExtractor` instance.
- **Pimpl/D‑Pointer Pattern**: Internally, `ScriptExtractor` uses a private implementation (`d` pointer). The `name()` accessor simply returns `d->m_name`.
- **Qt Implicit Sharing**: Returning a `QString` by value is efficient due to Qt’s implicit‑sharing (copy‑on‑write) mechanism.
- **Thread Safety**: Calling `name()` is thread‑safe as long as no other thread is concurrently modifying the same `ScriptExtractor` instance.
- **Empty Name**: If no name was previously set (e.g., via a constructor or a setter), the returned `QString` will be empty (`isEmpty() == true`).

---
```

# mimeType

```markdown
# `ScriptExtractor::mimeType`

## Overview
The `mimeType()` method is a simple accessor that retrieves the MIME type currently stored in a `ScriptExtractor` instance. It follows the [Pimpl (pointer to implementation) idiom](https://en.wikipedia.org/wiki/Opaque_pointer) and returns a copy of the internal `QString` representing the MIME type. This is useful when you need to determine or log the content type of scripts or files handled by the extractor.

---

## Declaration
```cpp
QString ScriptExtractor::mimeType() const;
```

---

## Parameters
This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method takes no parameters. |

---

## Returns
| Return Type | Description |
|-------------|-------------|
| `QString`   | A copy of the internal MIME type string. If no MIME type has been set, an empty `QString` is returned. |

---

## Exceptions / Errors
This function does **not** throw any exceptions. Under normal Qt usage, retrieving a `QString` is exception-safe thanks to Qt’s implicit sharing and copy-on-write semantics.  

> **Note:** In extremely low‑memory scenarios, Qt containers may trigger a `std::bad_alloc`, but such behavior is rare and not specific to this function.

---

## Examples

### Example 1: Basic Usage
```cpp
#include <QDebug>
#include "scriptextractor.h"

int main() {
    ScriptExtractor extractor;
    extractor.setMimeType("text/javascript");

    // Retrieve and print the MIME type
    QString mt = extractor.mimeType();
    qDebug() << "Current MIME type is:" << mt;
    // Output: Current MIME type is: "text/javascript"

    return 0;
}
```

### Example 2: Conditional Logic Based on MIME Type
```cpp
#include <QDebug>
#include "scriptextractor.h"

void processScript(const ScriptExtractor &extractor) {
    if (extractor.mimeType() == "application/json") {
        qDebug() << "Parsing JSON script...";
        // call JSON parser...
    }
    else if (extractor.mimeType().startsWith("text/")) {
        qDebug() << "Treating as plain text script.";
        // call text parser...
    }
    else {
        qDebug() << "Unsupported MIME type:" << extractor.mimeType();
        // handle error...
    }
}
```

---

## Notes
- **Const-correctness**  
  The method is marked `const`, guaranteeing that calling it does not modify the `ScriptExtractor`’s observable state.
- **Implicit Sharing**  
  `QString` uses copy-on-write, so returning the string is inexpensive (O(1)) until a modification is made.
- **Pimpl Pattern**  
  Internally, the MIME type is stored as `d->m_mimeType`. This avoids exposing private members in the public API and reduces compilation dependencies.
- **Thread Safety**  
  Reading the MIME type concurrently is safe as long as no other thread is modifying the same `ScriptExtractor` instance at the same time. If you share instances across threads, ensure proper synchronization.
- **Empty State**  
  If `setMimeType()` has never been called, `mimeType()` returns an empty `QString`. Always check for emptiness if an unset state is significant in your logic.

---

*Documentation generated on YYYY‑MM‑DD by the API Docs Team.*
```

# setMimeType

# `ScriptExtractor::setMimeType`

## Overview
Sets the MIME type that the `ScriptExtractor` instance will use when processing or extracting script content. This setter allows callers to specify the expected content type (for example, `"text/html"`, `"application/javascript"`, etc.) so that downstream operations (such as parsing, filtering, or serialization) can behave accordingly.

---

## Declaration

```cpp
void ScriptExtractor::setMimeType(const QString &mimeType);
```

---

## Parameters

| Name       | Type           | Description                                          |
|------------|----------------|------------------------------------------------------|
| `mimeType` | `const QString &` | The MIME type string to assign (e.g. `"text/html"`, `"application/json"`, `"text/plain"`, etc.). |

---

## Return Value

This function does not return a value (`void`).

---

## Exceptions & Error Handling

This method does **not** perform any validation on the input string and will **not** throw exceptions. It simply assigns the provided `mimeType` to the internal data structure.  
- **Note:** Callers are responsible for providing a well-formed MIME type.  
- **Thread Safety:** This setter is **not** inherently thread-safe. If multiple threads may call `setMimeType()` or access the underlying data concurrently, external synchronization is required.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <QString>
#include "scriptextractor.h"

int main()
{
    ScriptExtractor extractor;
    // Set the MIME type to HTML so the extractor knows how to parse <script> tags
    extractor.setMimeType("text/html");

    // Further operations, e.g. extractor.extractScripts(sourceHtml);
    return 0;
}
```

### Example 2: Switching Between MIME Types Dynamically

```cpp
#include <QString>
#include "scriptextractor.h"

void configureExtractor(ScriptExtractor &extractor, bool forJson)
{
    if (forJson) {
        // When extracting JSON-embedded scripts
        extractor.setMimeType("application/json");
    } else {
        // When extracting JavaScript from HTML documents
        extractor.setMimeType("application/javascript");
    }
}

int main()
{
    ScriptExtractor extractor;
    configureExtractor(extractor, /*forJson=*/true);

    // Now extractor is configured to handle JSON scripts.
    // extractor.extractScripts(jsonPayload);
    return 0;
}
```

---

## Notes

- **Implementation Detail:**  
  Internally, this method simply forwards the value into a private data member via the pimpl (d‑pointer) idiom:
  ```cpp
  void ScriptExtractor::setMimeType(const QString &mimeType)
  {
      d->m_mimeType = mimeType;
  }
  ```
- **No Validation/Normalization:**  
  The setter does **not** check whether `mimeType` is valid or normalize its format. If you require strict MIME‑type validation, perform it prior to calling `setMimeType()`.
- **Performance:**  
  Assigning a `QString` is generally inexpensive due to Qt’s implicit data sharing (copy-on-write). No deep copy is performed unless the string is modified elsewhere.
- **Threading Considerations:**  
  As with most non-const setters, concurrent calls to `setMimeType()` (or concurrent reads/writes to `m_mimeType`) must be externally synchronized to avoid data races.  

---

*End of documentation for `ScriptExtractor::setMimeType`.*

# scriptFileName

```markdown
# `ScriptExtractor::scriptFileName()`

## Overview
Retrieves the name of the script file that this `ScriptExtractor` instance is holding.  
This accessor method provides read-only access to the internal script file name (`m_scriptName`) managed by the private data pointer (`d`).

---

## Parameters
This method takes no parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns
**Type:** `QString`  
**Description:**  
The stored script file name. Typically, this is either a full or relative path (depending on how it was set) or simply the base name of the script file.

---

## Exceptions / Errors
This method does not throw exceptions and has no error conditions. It always returns a valid (possibly empty) `QString`.

---

## Examples

### Example 1: Basic usage
```cpp
#include <QDebug>
#include "ScriptExtractor.h"

int main()
{
    ScriptExtractor extractor;
    // Suppose elsewhere extractor.setScriptFileName("startup.js");
    
    QString fileName = extractor.scriptFileName();
    qDebug() << "Current script file:" << fileName;
    return 0;
}
```

### Example 2: Integrating with a file‑loading workflow
```cpp
#include "ScriptExtractor.h"
#include <QFile>
#include <QDebug>

void loadAndPrintScript(const QString &path)
{
    ScriptExtractor extractor;
    if (extractor.loadFromFile(path)) {
        QString scriptName = extractor.scriptFileName();
        qDebug() << "Loaded script file name:" << scriptName;

        QFile file(path);
        if (file.open(QFile::ReadOnly)) {
            QByteArray content = file.readAll();
            // Process script content...
        }
    }
}
```

---

## Notes
- **Const‑correctness**: This method is marked `const`, guaranteeing that calling it does not modify the state of the `ScriptExtractor` object.
- **Implicit Sharing**: Returning a `QString` benefits from Qt’s implicit sharing (copy-on-write), so this call is efficient even for large strings.
- **Empty String**: If no script name was set or if it was cleared, the returned `QString` will be empty (`""`).
- **Thread Safety**: As a simple getter with implicit sharing, it is thread‑safe only if no other thread is modifying the internal data concurrently.
```

# setScriptFileName

# `setScriptFileName`

## Overview
Sets the name (or path) of the script file that the `ScriptExtractor` will use for subsequent operations. Internally, this function updates the extractor’s private data member to remember which script file to load or process.

---

## Syntax
```cpp
void ScriptExtractor::setScriptFileName(const QString &script);
```

---

## Parameters

| Name    | Type           | Description                                                 |
|:--------|:---------------|:------------------------------------------------------------|
| `script`| `const QString &` | The name or full path of the script file to assign.         |

---

## Returns
`void`  
This function does not return a value.

---

## Exceptions / Errors
This method does **not** throw any exceptions under normal operation.  
However, consider these edge‐cases in your application logic:

- **Empty or invalid path**  
  Passing an empty `QString` or an invalid path will simply set the internal member to that value. It will **not** perform any file‐system validation.  
- **File access/permissions**  
  No file I/O is performed here. Any file‐read/write errors must be handled when you actually attempt to open or parse the script.

---

## Examples

### Example 1: Setting a local script filename
```cpp
#include <QString>
#include "scriptextractor.h"

int main()
{
    ScriptExtractor extractor;
    extractor.setScriptFileName("scripts/my_analysis_script.qs");  // relative path
    // Later on...
    extractor.extract();  // uses "scripts/my_analysis_script.qs"
    return 0;
}
```

### Example 2: Using an absolute path
```cpp
#include <QCoreApplication>
#include "scriptextractor.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    ScriptExtractor extractor;

    QString absolutePath = QCoreApplication::applicationDirPath() +
                           "/resources/init_script.js";
    extractor.setScriptFileName(absolutePath);  // absolute path

    if (extractor.loadScript()) {
        // Script loaded successfully
        extractor.run();
    } else {
        qWarning() << "Failed to load script from" << absolutePath;
    }

    return app.exec();
}
```

---

## Notes
- **No validation or I/O**: This function only updates an internal member (`d->m_scriptName`). It does **not** check if the file exists, is readable, or is a valid script.  
- **Thread safety**: If `ScriptExtractor` is used concurrently from multiple threads, synchronize calls to `setScriptFileName` (e.g., via a mutex) to avoid race conditions.  
- **Subsequent operations**: To actually load or parse the script file, call the appropriate methods (e.g., `loadScript()`, `extract()`, or `run()`) after setting the filename.  
- **Lifetime of `script`**: Since the parameter is a `const QString &`, be sure the original `QString` remains in scope or is safely copied if you rely on it elsewhere. Internally, `QString` makes its own shared copy, so passing a temporary is also safe.  

---

*End of documentation for `setScriptFileName`.*

# scriptFunction

```markdown
# `ScriptExtractor::scriptFunction`

## Overview
Retrieves the name of the script function that has been configured for this `ScriptExtractor` instance. This accessor provides read‑only access to the internal script function identifier, which is typically used when invoking or evaluating scripts through a scripting engine.

---

## Signature
```cpp
QString ScriptExtractor::scriptFunction() const;
```

---

## Parameters
This method does not take any parameters.

---

## Returns
- **QString**  
  The name of the script function. If no function has been set (or if it was set to an empty string), this method returns an empty `QString`.

---

## Exceptions / Errors
This method is guaranteed **not** to throw any exceptions. It performs a simple, constant‑time lookup of the internal `QString`. However, you must ensure that the `ScriptExtractor` object is valid (properly constructed) before invoking this method.

---

## Examples

### Example 1: Basic Retrieval
```cpp
#include "ScriptExtractor.h"
#include <QDebug>

int main() {
    ScriptExtractor extractor;
    extractor.setScriptFunction("computeValue");    // Assume setter exists
    QString funcName = extractor.scriptFunction();
    qDebug() << "Configured script function:" << funcName;
    return 0;
}
```

### Example 2: Conditional Invocation
```cpp
#include "ScriptExtractor.h"
#include <QDebug>

void invokeIfReady(const ScriptExtractor& extractor) {
    QString fn = extractor.scriptFunction();
    if (!fn.isEmpty()) {
        // runScript is a hypothetical function that executes the script
        runScript(fn, /* arguments */);
    } else {
        qWarning() << "No script function defined; skipping invocation.";
    }
}
```

---

## Notes
- **Const Correctness**: This is a `const` method; it does not modify the internal state of the `ScriptExtractor`.
- **Implicit Sharing**: Returning a `QString` by value is efficient in Qt since `QString` uses implicit sharing (copy‑on‑write).  
- **D‑Pointer Implementation**: Under the hood, this function simply returns `d->m_scriptFunction`, where `d` is the private implementation pointer.  
- **Empty State**: If no script function has been set, callers should be prepared to handle an empty string.  
- **Thread Safety**: Reading the script function is thread‑safe as long as no other thread is simultaneously modifying the `ScriptExtractor`.  

---
```

# setScriptFunction

# `ScriptExtractor::setScriptFunction`

---

## Overview

The `setScriptFunction` method configures the name of the script function that the `ScriptExtractor` will invoke during its extraction or execution phase. Internally, this setter updates a private member (`m_scriptFunction`) so that subsequent calls to run or extract scripts use the newly specified function name.

---

## Method Signature

```cpp
void ScriptExtractor::setScriptFunction(const QString &func)
```

---

## Parameters

| Name | Type           | Description                                                                 |
|:----:|:--------------:|:----------------------------------------------------------------------------|
| func | `QString` (in) | The name of the script function to call when extracting or executing scripts. Pass an empty string to clear any previously set function name. |

---

## Returns

- **Type:** `void`  
- **Description:** This method does not return a value.

---

## Exceptions / Errors

This method does not throw exceptions and does not perform any validation on the string format.  
- An empty or invalid function name is simply stored as-is; it is the caller’s responsibility to ensure that the function name is valid in the target scripting context.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "scriptextractor.h"

int main()
{
    ScriptExtractor extractor;
    
    // Set the script function to "processData"
    extractor.setScriptFunction("processData");
    
    // Later on, run the extractor which will now call processData() in the script
    extractor.extract("/path/to/script.js");

    return 0;
}
```

### Example 2: Clearing a Previously Set Function

```cpp
#include "scriptextractor.h"

void configureExtractor(ScriptExtractor &extractor, bool useDefault)
{
    if (useDefault) {
        // Clear any custom function so that the default or no function is used
        extractor.setScriptFunction(QString());
    } else {
        // Override with a custom function
        extractor.setScriptFunction("customEntryPoint");
    }
}

int main()
{
    ScriptExtractor extractor;
    
    // Initially set to a custom function
    extractor.setScriptFunction("initScript");
    
    // Later decide to go back to default behavior
    configureExtractor(extractor, /*useDefault=*/true);
    
    // This will run with no explicit function name (or default)
    extractor.extract("/path/to/anotherScript.js");

    return 0;
}
```

---

## Notes

- **Internal Storage:**  
  The function name is stored in a private implementation pointer (`d->m_scriptFunction`). Because `QString` uses Qt’s implicit sharing, assignment is efficient until the string is modified.

- **Thread Safety:**  
  If you access or modify a single `ScriptExtractor` instance from multiple threads, synchronize calls to `setScriptFunction()` (and any other non-const methods) externally.

- **Default Behavior:**  
  If you never call `setScriptFunction()`, the extractor may use an internal default or assume that the script’s global scope entry point is used. Consult the class overview for default extraction behavior.

- **No Validation:**  
  This setter does **not** validate that the supplied name corresponds to an actual function in your script. For invalid names, the extractor will most likely report a runtime error when attempting to invoke the function. Ensure the function exists and is correctly spelled.

---

*End of `ScriptExtractor::setScriptFunction` documentation.*

# fileName

```markdown
# `ScriptExtractor::fileName()`

---

## Overview

Returns the name (and optional path) of the script file associated with this `ScriptExtractor` instance.  
This is a simple, read‑only accessor (getter) that lets clients query which file the extractor is currently working on or was initialized with.

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type    | Description                                                                                  |
|---------|----------------------------------------------------------------------------------------------|
| `QString` | The stored file name (including path, if provided) of the script. If no file has been set, returns an empty `QString`. |

---

## Exceptions / Errors

This function never throws exceptions and has no error conditions. If no file name has been set, it simply returns an empty `QString`.

---

## Examples

### Example 1: Basic usage after construction
```cpp
#include "scriptextractor.h"
#include <QDebug>

int main()
{
    // Construct with a file path
    ScriptExtractor extractor("/home/user/scripts/myscript.js");

    // Retrieve and print the file name
    QString name = extractor.fileName();
    qDebug() << "Current script file:" << name;
    // e.g. Output: "Current script file: \"/home/user/scripts/myscript.js\""

    return 0;
}
```

### Example 2: Displaying in a Qt GUI
```cpp
#include "scriptextractor.h"
#include <QLabel>

// … assume this is inside some QWidget subclass …

void MyWidget::updateFileLabel()
{
    ScriptExtractor extractor("analysis.py");
    // Display the file name in a QLabel
    ui->fileNameLabel->setText(extractor.fileName());
    // The QLabel now shows: "analysis.py"
}
```

### Example 3: Checking for an unnamed extractor
```cpp
#include "scriptextractor.h"
#include <QDebug>

void checkExtractor()
{
    ScriptExtractor extractor;            // Default-constructed, no file set
    if (extractor.fileName().isEmpty()) {
        qWarning() << "No script file has been set yet.";
    }
}
```

---

## Notes

- The method is declared `const`, so it does not modify the internal state of the `ScriptExtractor`.
- Internally, it uses the Pimpl (d‑pointer) idiom. The actual file name is stored in `d->m_fileName`.
- Returning a `QString` by value is efficient under Qt’s implicit‑sharing (copy‑on‑write) mechanism.
- If you need to change or set the file name, use the appropriate initialization or setter method on `ScriptExtractor`, as `fileName()` is strictly a getter.
```

# filters

```markdown
# `ScriptExtractor::filters`

```cpp
// Returns a constant reference to the internal list of filters
const std::vector<ExtractorFilter>& ScriptExtractor::filters() const;
```

---

## Overview

The `filters()` member function provides read‐only access to the collection of `ExtractorFilter` objects that have been registered with the `ScriptExtractor` instance. These filters define the transformation, validation, or exclusion rules applied to content during the script‐extraction process.  

By returning a const reference, this function avoids copying the filter list while guaranteeing that callers cannot modify the internal state of the extractor directly.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | N/A         |

---

## Returns

| Type                                          | Description                                                                                 |
|:----------------------------------------------|:--------------------------------------------------------------------------------------------|
| `const std::vector<ExtractorFilter>&`         | A constant reference to the extractor’s internal list of filters.                          |

---

## Exceptions / Error Handling

This function does **not** throw exceptions under normal operation:

- No dynamic memory is allocated when returning the reference.
- The caller cannot modify the returned container, so no invalid-state exceptions can arise from misuse.

---

## Examples

Below are two practical examples demonstrating how to retrieve and inspect the filters on a `ScriptExtractor` instance.

### Example 1: Iterating and Printing Filter Names

```cpp
#include <iostream>
#include "ScriptExtractor.h"
#include "ExtractorFilter.h"

int main() {
    ScriptExtractor extractor;
    // (Assume extractor has been populated with filters elsewhere)

    const auto& filters = extractor.filters();
    std::cout << "Registered Filters (" << filters.size() << "):\n";
    for (const auto& filter : filters) {
        std::cout << " - " << filter.name() << "\n";
    }

    return 0;
}
```

### Example 2: Checking for a Specific Filter

```cpp
#include <algorithm>
#include "ScriptExtractor.h"
#include "ExtractorFilter.h"

bool hasFilter(const ScriptExtractor& extractor, const std::string& filterName) {
    const auto& filters = extractor.filters();
    return std::any_of(
        filters.begin(), filters.end(),
        [&](const ExtractorFilter& f) { return f.name() == filterName; }
    );
}

int main() {
    ScriptExtractor extractor;
    // (Configure extractor with filters)

    if (hasFilter(extractor, "HtmlSanitizer")) {
        std::cout << "HtmlSanitizer filter is active.\n";
    } else {
        std::cout << "HtmlSanitizer filter is not found.\n";
    }
    return 0;
}
```

---

## Notes

- **PIMPL Internals**  
  The implementation relies on the [PIMPL (pointer‐to‐implementation)](#) idiom. Internally, `ScriptExtractor` maintains a private pointer `d` to its implementation struct, and `d->m_filters` holds the actual `std::vector<ExtractorFilter>`.  

- **Lifetime & Validity**  
  The returned reference remains valid as long as the `ScriptExtractor` instance is alive and its internal filter list is not reallocated (e.g., via non‐const API calls that modify the filters). Do **not** store the returned reference beyond the lifetime of the extractor.

- **Thread Safety**  
  This accessor is **not** inherently thread‐safe if other threads may modify the filter list concurrently. If your application is multi‐threaded, synchronize access (e.g., via mutex) around calls that read or write filters.

- **Performance**  
  Since the method returns a reference, the call is O(1) and does not incur any dynamic memory allocations or copies. Use this accessor liberally for read‐only operations on the filter list.

---

*Document generated by the development team. For more details on `ExtractorFilter`, see [ExtractorFilter Documentation](#).*  
```

# setFilters

```markdown
# ScriptExtractor::setFilters

```cpp
void ScriptExtractor::setFilters(std::vector<ExtractorFilter>&& filters);
```

## Overview

Replaces the current set of extraction filters in the `ScriptExtractor` with a new collection, **moving** the provided filter vector into the extractor to avoid unnecessary copies. This is the primary method to configure which filters the extractor will apply when processing scripts.

---

## Parameters

| Name    | Type                                       | Description                                                                                                                      |
|---------|--------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------|
| filters | `std::vector<ExtractorFilter>&&` (rvalue)  | A vector of `ExtractorFilter` objects that will be moved into the extractor. After the call, this vector is left in a valid but unspecified state. |

---

## Returns

`void`

This method does not return a value.

---

## Exceptions / Error Handling

This function provides the **basic exception guarantee**; if an exception is thrown, the `ScriptExtractor`’s internal state (its previous filters) remains unchanged. Possible exceptions include:

- **`std::bad_alloc`**  
  If moving the vector requires a reallocation (allocator traits) and memory cannot be allocated.
- **Exceptions from `ExtractorFilter` move operations**  
  If `ExtractorFilter`’s move constructor or move assignment throws.
- **Allocator-related exceptions**  
  In C++11/C++14, `std::vector` move-assignment is not guaranteed `noexcept`. In C++17 and later, it is conditionally `noexcept` if the allocator propagates on move or is always equal.

---

## Usage Examples

### Example 1: Moving an existing vector of filters

```cpp
#include "ScriptExtractor.h"
#include "ExtractorFilter.h"

int main() {
    ScriptExtractor extractor;

    // Prepare a list of filters
    std::vector<ExtractorFilter> myFilters;
    myFilters.emplace_back("IncludeComments", true);
    myFilters.emplace_back("ExtractMacros", false);
    myFilters.emplace_back("OnlyPublicSymbols", true);

    // Efficiently transfer ownership of the filter list into the extractor
    extractor.setFilters(std::move(myFilters));

    // 'myFilters' is still valid but its contents are now unspecified.
    return 0;
}
```

### Example 2: Using an initializer list to set filters in one line

```cpp
#include "ScriptExtractor.h"
#include "ExtractorFilter.h"

int main() {
    ScriptExtractor extractor;

    // Directly construct and move a temporary vector of filters
    extractor.setFilters({
        ExtractorFilter("SkipPrivateFunctions", true),
        ExtractorFilter("IncludeDeprecated", false)
    });

    // Now extractor holds exactly these two filters.
    return 0;
}
```

---

## Notes

- **Move semantics**  
  This method takes ownership of the passed-in vector via `std::move`, avoiding a deep copy of all `ExtractorFilter` elements.
- **State of moved-from vector**  
  After calling `setFilters(std::move(filters))`, the `filters` vector is valid but in an unspecified state. Do **not** rely on its contents.
- **Overwrite behavior**  
  Any filters previously set in the `ScriptExtractor` are discarded and replaced by the new collection.
- **No filtering logic**  
  This method merely sets the filter list; it does not itself perform any script extraction or filter evaluation.
- **Exception safety**  
  Provides the basic exception guarantee. On failure, the extractor’s previous filter set remains intact.

---

*Document version: 1.0 — Generated on YYYY‑MM‑DD*  
```

# setFilters

# `ScriptExtractor::setFilters`

---

## Overview

The `setFilters` member function allows you to specify one or more `ExtractorFilter` objects that the `ScriptExtractor` will use to include or exclude script elements during the extraction process. By calling `setFilters`, you replace any previously set filters with the new set, giving you fine‑grained control over which parts of a script are processed.

---

## Syntax

```cpp
void ScriptExtractor::setFilters(const std::vector<ExtractorFilter> &filters);
```

---

## Parameters

| Name      | Type                                      | Description                                                                                      |
|:---------:|:------------------------------------------|:-------------------------------------------------------------------------------------------------|
| `filters` | `const std::vector<ExtractorFilter> &`    | A collection of `ExtractorFilter` objects defining the criteria used to filter script entities.  |

- **Passing an empty vector** clears all filters, meaning no filtering will be applied (equivalent to “accept all”).

---

## Return Value

```cpp
void
```

This function does **not** return a value.

---

## Exceptions

`setFilters` is a simple assignment operation and does **not** explicitly throw any domain‑specific exceptions. However, standard library exceptions may propagate:

| Exception                  | Condition                                                                                           |
|----------------------------|-----------------------------------------------------------------------------------------------------|
| `std::bad_alloc`           | If memory allocation fails while copying the filter vector.                                         |
| `ExtractorFilter`–related  | Any exception thrown by the copy constructor or assignment operator of `ExtractorFilter`.            |

---

## Examples

### Example 1: Applying a Single Filter

In this example, we configure the extractor to only process script files with a `.js` extension.

```cpp
#include "script_extractor.h"
#include "extractor_filter.h"

int main()
{
    ScriptExtractor extractor;

    // Create a filter that only accepts JavaScript files
    ExtractorFilter jsFilter;
    jsFilter.setFileExtension(".js");
    jsFilter.setIncludeSubdirectories(true);

    // Apply the filter
    extractor.setFilters({ jsFilter });

    // Now extractor will only process .js files
    extractor.extract("/path/to/source");

    return 0;
}
```

---

### Example 2: Combining Multiple Filters

Here we set up multiple filters to extract both `.py` files and files whose names contain “Controller”.

```cpp
#include "script_extractor.h"
#include "extractor_filter.h"

int main()
{
    ScriptExtractor extractor;

    ExtractorFilter pythonFilter;
    pythonFilter.setFileExtension(".py");

    ExtractorFilter controllerNameFilter;
    controllerNameFilter.setNamePattern("*Controller*");

    // Combine filters: script extractor will accept .py files OR names matching *Controller*
    std::vector<ExtractorFilter> filters = { pythonFilter, controllerNameFilter };
    extractor.setFilters(filters);

    extractor.extract("/project/scripts");

    return 0;
}
```

---

### Example 3: Clearing All Filters

To remove all filters (i.e., accept every script element), pass an empty vector:

```cpp
ScriptExtractor extractor;

// ... previously set filters ...

// Clear filters: no filtering, everything will be processed
extractor.setFilters({});
```

---

## Notes

- **Deep copy**: Internally, `setFilters` performs a vector copy (`m_filters = filters`), so passing a large list of filters may have an _O(n)_ cost.  
- **Thread safety**: This method is **not** thread‑safe. If multiple threads might call `setFilters` concurrently (or read/write the extractor state), synchronize access externally (e.g., with a mutex).  
- **Pimpl idiom**: The assignment interacts with a private implementation pointer (`d->m_filters`), adhering to the pimpl pattern for binary-compatibility and encapsulation.  
- **Filter validity**: While `setFilters` itself does not validate filter logic, supplying invalid or contradictory filters may lead to empty extraction results or undefined downstream behavior. It is recommended to verify filter configurations before calling.  

---

*End of documentation for `ScriptExtractor::setFilters`.*


# canHandle

```markdown
## `canHandle`

### Overview
Determines whether the given `ExtractorDocumentNode` can be processed by this `ScriptExtractor`. The evaluation is based on whether the node’s MIME type matches the extractor’s configured MIME type and whether it satisfies any optional filter criteria. If no filters are configured, the method accepts all nodes that match the MIME type.

### Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `node` | `const ExtractorDocumentNode &` | The document node being evaluated for handling. The node’s MIME type is compared against the extractor’s MIME type, and optionally additional filter criteria are applied via the extractor’s configured filters. |

### Returns
- **Type**: `bool`
- **Description**: Returns `true` if the node’s MIME type matches the extractor’s MIME type and it satisfies at least one filter (if any filters exist). If the filters list is empty, the node is considered handled as long as the MIME type matches. Returns `false` otherwise.

### Exceptions/Errors
This method does not throw exceptions. It performs simple comparisons and filter checks without error states.

### Examples
1. **Handling a Node with No Filters**
   ```cpp
   ExtractorDocumentNode node;
   node.setMimeType("text/plain");
   ScriptExtractor extractor("text/plain"); // assumes no filters set

   if (extractor.canHandle(node)) {
       // Proceed with processing since MIME types match and no filters block it.
   }
   ```

2. **Handling with Filters**
   ```cpp
   ExtractorDocumentNode node;
   node.setMimeType("application/javascript");
   node.setAttribute("script-type", "module");

   ScriptExtractor extractor("application/javascript");
   extractor.addFilter(ScriptFilter::requireAttribute("script-type", "module"));

   if (extractor.canHandle(node)) {
       // MIME type matches and node satisfies at least one filter rule.
   }
   ```

### Notes
- The method first ensures MIME type alignment by comparing `node.mimeType()` with the extractor’s configured MIME type (`d->m_mimeType`).
- If no filters are configured (`d->m_filters.empty()`), any node with a matching MIME type is accepted.
- When filters exist, `std::any_of` iterates through them, invoking `filter.matches(node)` on each. The node is accepted if **any** filter matches.
- Filters allow fine-grained control over document selection (e.g., checking attributes, metadata, or other criteria).
- The method assumes that both the node and filter implementations are well-behaved and do not throw during the `matches` call.

# extract

```markdown
# `ScriptExtractor::extract`

## Overview
`ScriptExtractor::extract` orchestrates the execution of extraction scripts for a given document node. It first evaluates any configured filters that are in scope (excluding `ExtractorFilter::Current`) to determine trigger nodes. If no triggers are found, it directly invokes the script engine using the original node. Otherwise, it executes the script once per trigger node and aggregates the results. This allows conditional extraction logic based on filter matches while ensuring a unified result set.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `node` | `const ExtractorDocumentNode &` | The document node that is currently being processed. This node serves both as the source context and, when no trigger is present, the actual extraction target. |
| `engine` | `const ExtractorEngine *` | Pointer to the extractor engine that owns the script context and execution facilities. It provides access to the `scriptEngine()` used to run the extraction script. |

## Returns
| Type | Description |
| ---- | ----------- |
| `ExtractorResult` | The aggregated extraction result. If no trigger nodes are identified, the result is the direct execution for `node`. If trigger nodes are found, the result contains the appended outputs of executing the script for each trigger. |

## Exceptions/Errors
- The method assumes `engine` is non-null and that `scriptEngine()` returns a valid executor; dereferencing a null pointer would result in undefined behavior.
- Any exceptions thrown by the underlying `scriptEngine()->execute` (e.g., script runtime errors, validation failures) will propagate to the caller. Ensure caller code handles such exceptions appropriately.

## Examples

### Example 1: Direct extraction without triggers
```cpp
ExtractorDocumentNode currentNode = ...;
ScriptExtractor extractor;
ExtractorEngine *engine = ...;

ExtractorResult result = extractor.extract(currentNode, engine);
// Since no filters produced trigger nodes, the script runs once for currentNode.
```

### Example 2: Extraction using trigger nodes
```cpp
// Assume filters registered on extractor produce trigger nodes via allMatches
ExtractorDocumentNode parentNode = ...;
ExtractorResult result = extractor.extract(parentNode, engine);
// The result contains all concatenated outputs from running the script on each trigger node found.
```

## Notes
- Trigger nodes are gathered by calling `filter.allMatches(node, triggerNodes)` for every configured filter whose scope is not `ExtractorFilter::Current`. Filters with `Current` scope do not contribute trigger nodes and are assumed to be handled elsewhere.
- The method is designed to be reentrant-safe, assuming filters and script execution are stateless or properly synchronized.
- Aggregation via `ExtractorResult::append` preserves ordering based on the order in which filters produce trigger nodes.
- No explicit error handling is performed in this method; callers should wrap calls in try-catch if the script engine may throw exceptions.
```