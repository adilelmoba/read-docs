# batchReservations

# `batchReservations`

---

## Overview

The `batchReservations` function processes a flat list of reservation objects (wrapped in `QVariant`) and groups them into contiguous batches based on whether they refer to the **same trip** (i.e. the same `reservationFor` entity). Internally, it leverages KItinerary’s JSON‑LD utilities to convert `QVariant` entries into `KItinerary::Reservation` objects and uses `KItinerary::MergeUtil::isSame(...)` to determine if two reservations belong to the same trip. Reservations that cannot be converted to `Reservation` are treated as breakpoints and start a new batch.

---

## Prototype

```cpp
#include <QList>
#include <QVariant>

// Returns a list of reservation batches. Each batch is itself a QList<QVariant>.
static QList<QList<QVariant>>
batchReservations(const QList<QVariant> &reservations);
```

---

## Parameters

| Name           | Type                          | Description                                                                                         |
| -------------- | ----------------------------- | --------------------------------------------------------------------------------------------------- |
| `reservations` | `const QList<QVariant> &`     | A flat list of JSON‑LD objects (as `QVariant`) that represent reservations.                         |

- These `QVariant` entries are expected to contain JSON‑LD data that can be converted to `KItinerary::Reservation` via `JsonLd::canConvert`/`JsonLd::convert`.
- The order of the input list is preserved; batching only groups **adjacent** entries that share the same `reservationFor`.

---

## Returns

| Type                          | Description                                                                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `QList<QList<QVariant>>`      | A list of batches. Each batch is a `QList<QVariant>` containing one or more reservations from the input list that refer to the same `reservationFor`. |

- If the input list is empty, an empty list of batches is returned.
- Each batch preserves the original ordering of reservations within that group.

---

## Exceptions / Errors

- **No exceptions thrown by `batchReservations` itself.**
- Conversion to `KItinerary::Reservation` is guarded by `JsonLd::canConvert`, so no runtime conversion errors should occur.
- If a `QVariant` cannot be converted to `Reservation`, it simply breaks the current batch and starts a new one.

---

## Examples

### Example 1: Simple grouping by flight trip

```cpp
#include <QCoreApplication>
#include <KItinerary/Reservation>
#include <KItinerary/MergeUtil>
#include <KItinerary/JsonLd>

using namespace KItinerary;

int main() {
    // Suppose these QVariants contain valid JSON-LD for Reservation objects
    QVariant flightRes1 = /* JSON-LD for a flight reservation, flightNumber = "AB123" */;
    QVariant flightRes2 = /* JSON-LD for the same flight "AB123" */;
    QVariant hotelRes  = /* JSON-LD for a hotel reservation */;
    QVariant flightRes3 = /* JSON-LD for another flight reservation, flightNumber = "CD456" */;

    QList<QVariant> allReservations{
        flightRes1,
        flightRes2,
        hotelRes,
        flightRes3
    };

    auto batches = batchReservations(allReservations);

    // Inspect the result:
    // batches[0] contains flightRes1, flightRes2  (same flight AB123)
    // batches[1] contains hotelRes               (hotel breaks the flight group)
    // batches[2] contains flightRes3             (new flight CD456)
    return 0;
}
```

### Example 2: Parsing JSON-LD strings and batching

```cpp
#include <QCoreApplication>
#include <QJsonDocument>
#include <KItinerary/Reservation>
#include <KItinerary/MergeUtil>
#include <KItinerary/JsonLd>

using namespace KItinerary;

static QList<QList<QVariant>>
batchReservations(const QList<QVariant> &reservations);

int main() {
    // JSON-LD snippets for two train reservations on the same route
    const char* jsonTrain1 = R"({
      "@context": "https://www.w3.org/ns/activitystreams",
      "@type": "Reservation",
      "reservationFor": {
        "@type": "TrainTrip",
        "trainNumber": "ICE789"
      }
    })";
    const char* jsonTrain2 = R"({
      "@context": "https://www.w3.org/ns/activitystreams",
      "@type": "Reservation",
      "reservationFor": {
        "@type": "TrainTrip",
        "trainNumber": "ICE789"
      }
    })";

    // JSON-LD for a car rental (different trip type)
    const char* jsonCarRental = R"({
      "@context": "https://www.w3.org/ns/activitystreams",
      "@type": "Reservation",
      "reservationFor": {
        "@type": "CarRental",
        "rentalCompany": "ACME Car Rentals"
      }
    })";

    // Parse into QVariants
    QVariant varTrain1 = QJsonDocument::fromJson(jsonTrain1).toVariant();
    QVariant varTrain2 = QJsonDocument::fromJson(jsonTrain2).toVariant();
    QVariant varCar    = QJsonDocument::fromJson(jsonCarRental).toVariant();

    QList<QVariant> reservations{ varTrain1, varTrain2, varCar };
    auto grouped = batchReservations(reservations);

    // Result:
    // grouped[0] => [ varTrain1, varTrain2 ] (same TrainTrip ICE789)
    // grouped[1] => [ varCar ]               (CarRental breaks the train batch)
    return 0;
}
```

---

## Notes

- **Adjacency-only grouping**  
  Batches are formed only when matching reservations appear **consecutively** in the input list. Non-adjacent but identical trips do **not** get merged.
  
- **Conversion guard**  
  The check `JsonLd::canConvert<Reservation>(...)` ensures the function does not attempt an invalid conversion. If either the current item or the batch’s first item fails conversion, a new batch is started.

- **Comparison logic**  
  The core grouping decision is driven by:  
  ```cpp
  MergeUtil::isSame(trip1, trip2)
  ```
  where `trip*` is the `reservationFor()` payload of each `Reservation`.

- **Complexity**  
  Runs in **O(n)** time and **O(n)** additional memory, where *n* = number of input reservations.

- **Thread-safety**  
  This function is reentrant and does not use shared mutable state. It is safe to call from multiple threads if each thread provides its own input list.

- **Empty input**  
  An empty `reservations` list yields an empty list of batches.

---

*Document generated for illustrative purposes. Ensure appropriate headers and `#include` directives are present when integrating into your codebase.*

# printCapabilities

# `printCapabilities()`

---

## Overview

`printCapabilities()` is a simple utility function that retrieves a human‑readable list of supported “extractor” capabilities from the `ExtractorCapabilities` class and writes it to standard output (`std::cout`). This function is typically used for diagnostic, logging, or debugging purposes, allowing developers or end users to quickly see which features or formats the extractor supports.

---

## Signature

```cpp
static void printCapabilities();
```

---

## Parameters

This function takes **no parameters**.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                  |
|:-----------:|:---------------------------------------------|
| `void`      | This function does not return a value.       |

---

## Exceptions / Error Handling

- **Stream Errors**  
  Under normal circumstances, `printCapabilities()` does not throw C++ exceptions. However, writing to `std::cout` can set error flags on the output stream (e.g., `std::ios_base::badbit` or `std::ios_base::failbit`) if an I/O error occurs. Users can check `std::cout.good()` or inspect `std::cout.exceptions()` to detect such conditions.

- **`ExtractorCapabilities::capabilitiesString()` Exceptions**  
  If `ExtractorCapabilities::capabilitiesString()` internally throws (e.g., due to memory allocation failures or logic assertions), those exceptions will propagate out of `printCapabilities()`.

---

## Examples

Below are two usage examples illustrating how to call `printCapabilities()` in different contexts.

### Example 1: Simple Command‑Line Tool

```cpp
#include <iostream>
#include "ExtractorCapabilities.h"

// Declaration of printCapabilities() (typically in a .cpp file)
static void printCapabilities();

int main(int argc, char* argv[])
{
    // Print extractor capabilities to the console.
    printCapabilities();

    return 0;
}

// Definition of printCapabilities()
static void printCapabilities()
{
    std::cout << qPrintable(ExtractorCapabilities::capabilitiesString());
}
```

**Expected Output (example):**
```
PNG, JPEG, BMP, TIFF, GIF
```

---

### Example 2: Integration in a Qt‑Based Application

```cpp
#include <QCoreApplication>
#include <iostream>
#include "ExtractorCapabilities.h"

// Forward declaration
static void printCapabilities();

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    
    // Display supported extractor formats before starting the event loop
    std::cout << "Available Extractor Capabilities:\n";
    printCapabilities();
    std::cout << "\n";
    
    return app.exec();
}

static void printCapabilities()
{
    // qPrintable() converts a QString to a const char*
    std::cout << qPrintable(ExtractorCapabilities::capabilitiesString());
}
```

---

## Notes

- **Static Linkage**  
  The `static` keyword at function scope gives `printCapabilities()` internal linkage (file‑local). If you need this function in multiple translation units, remove `static` and declare it in an appropriate header.

- **Qt Dependency**  
  This implementation uses `qPrintable()`, a Qt convenience macro that returns a UTF‑8 encoded `const char*` from a `QString`. Ensure your project links against QtCore (or the relevant Qt module) and includes `<QString>`.

- **Platform Behavior**  
  On Windows, `std::cout` may buffer output differently than on Unix‑like systems. If you need to guarantee immediate display (e.g., for real‑time logging), consider flushing the stream with `std::cout << std::flush;`.

- **Extensibility**  
  If you later add filtering or formatting options (for example, JSON or XML output), this function can be extended to accept parameters (e.g., output format or an `std::ostream&` target) rather than being a zero‑parameter utility.

---

*End of documentation.*

# printExtractors

```markdown
# `printExtractors`

## Overview
`printExtractors` is a utility function that enumerates every extractor registered in the `ExtractorRepository` and prints its identifying information to standard output. For script-based extractors (`ScriptExtractor`), it includes additional contextual metadata such as MIME type, script filename, and script function name to aid debugging and configuration verification.

## Parameters
This function takes **no parameters**.

## Returns
- **Return Type**: `void`
- **Description**: This function does not return a value. It writes extractor information directly to `std::cout`.

## Exceptions / Errors
- **I/O Errors**: If standard output is redirected or unavailable, writing to `std::cout` may fail, potentially setting the stream error flags.
- **Repository Construction**: If `ExtractorRepository` construction throws (e.g., due to initialization failures), the exception will propagate unless caught by the caller.
- **Dynamic Cast**: The dynamic cast to `ScriptExtractor` is safe; it simply returns `nullptr` if the extractor is not script-based, so no exception is thrown here.

## Examples

### Example 1: Basic Usage in a CLI Tool
```cpp
int main()
{
    // Print all available extractors before processing input data
    printExtractors();
    // ... rest of CLI application logic ...
    return 0;
}
```
This is useful when a command-line tool needs to show the user which extractors are registered in the current build or deployment.

### Example 2: Debugging Startup Configuration
```cpp
void startupDiagnostics()
{
    std::cout << "Registered extractors at startup:\n";
    printExtractors();
    // Additional diagnostics follow...
}
```
Call `startupDiagnostics()` during application initialization to log extractor configuration details into a startup log file or console for easier support and debugging.

## Notes
- This function relies on the `ExtractorRepository` API to enumerate extractors; ensure the repository is properly initialized before calling.
- Each extractor may be a generic extractor or a `ScriptExtractor`. The function differentiates script extractors at runtime and prints their MIME type, script filename, and script function.
- Output is newline-separated; it’s suitable for piping into logs or console output but not structured formats (e.g., JSON) without additional wrappers.
- Since the function prints directly to `std::cout`, redirecting the output stream (e.g., to a log file) should be done by the caller if different behavior is required.

# main

# `main(int argc, char** argv)`

---

## Overview

The `main` function is the entry point for the **kitinerary‑extractor** command‑line utility. Its responsibilities include:

1. **Initializing** a `QCoreApplication` (setting application metadata).
2. **(Optionally)** adjusting the `XDG_DATA_DIRS` environment variable when built in standalone CLI mode.
3. **Parsing** command‑line options via `QCommandLineParser`.
4. **Handling** special commands:
   - `--capabilities` → print supported extraction capabilities.
   - `--list-extractors` → list all installed extractors.
5. **Configuring** and **invoking** the KItinerary extraction pipeline:
   - Building an `ExtractorRepository` (with optional extra search paths).
   - Instantiating an `ExtractorEngine` and `ExtractorPostprocessor`.
   - Reading one or more input files (or `stdin`).
   - Running the extraction and post‑processing.
   - (Optionally) validating results.
6. **Emitting** the final output in either **JSON‑LD** (default) or **iCal** format.

---

## Signature

```cpp
int main(int argc, char** argv);
```

---

## Command‑Line Options

| Option                         | Short      | Long                       | Argument         | Description                                                                                                                                      |
|--------------------------------|------------|----------------------------|------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `-h, --help`                   | `-h`       | `--help`                   | —                | Show this help message and exit.                                                                                                                 |
| `-v, --version`                | `-v`       | `--version`                | —                | Show application version and exit.                                                                                                               |
|                                |            | `--capabilities`           | —                | Print the list of available extraction capabilities and exit.                                                                                    |
|                                |            | `--list-extractors`        | —                | Print all registered extractors (including script metadata) and exit.                                                                            |
| `-c, --context-date`           | `-c`       | `--context-date`           | `<date>`         | ISO‑8601 date/time indicating when the data was received (defaults to current date/time if invalid or omitted).                                  |
| `-t, --type`                   | `-t`       | `--type`                   | `<type>`         | **Deprecated** (ignored).                                                                                                                        |
| `-e, --extractors`             | `-e`       | `--extractors`             | `<names>`        | Semicolon (`;`)‑separated list of additional extractor names to apply on top of the built‑in ones.                                                |
|                                |            | `--additional-search-path` | `<path>`         | Additional directory to search for extractors (can be specified multiple times).                                                                 |
| `-o, --output`                 | `-o`       | `--output`                 | `<format>`       | Output format: either `JsonLd` (default) or `iCal` (case‑insensitive).                                                                            |
|                                |            | `--no-validation`          | —                | Disable schema‑based validation of extracted results before output.                                                                              |
|                                |            | **Positional** `input`     | `<file>`         | Input filename(s). If omitted or given as an empty string, data is read from `stdin`. You can supply multiple files in one invocation.            |

---

## Parameters

| Name      | Type           | Description                                           |
|-----------|----------------|-------------------------------------------------------|
| `argc`    | `int`          | Number of command‑line arguments (including program). |
| `argv`    | `char**`       | Array of C‑strings representing each argument.        |

---

## Return Value

| Value | Description                                                                                         |
|-------|-----------------------------------------------------------------------------------------------------|
| `0`   | Success (or handled `--capabilities` / `--list-extractors`).                                         |
| `1`   | Failure to open an input file for reading (error message printed to `stderr`).                       |
| >1    | Reserved for future error codes (none defined currently).                                           |

---

## Errors and Exceptions

- **File I/O Errors**  
  If an input file cannot be opened for reading, `main` prints the file error (`f.errorString()`) to `std::cerr` and returns exit code `1`.

- **Environment Variable Write Failure**  
  When built with `KITINERARY_STANDALONE_CLI_EXTRACTOR`, the function appends to `XDG_DATA_DIRS`. If `qputenv` fails, no exception is thrown, but extractors in non‑standard paths may not be found.

- **Stream Errors**  
  Writing JSON or iCal to `std::cout` could set error flags on I/O failure. The application does not explicitly catch these.

- **Internal Exceptions**  
  Any uncaught C++ exceptions thrown by Qt (e.g., memory allocation failures) or by KItinerary internals will propagate out and terminate the program unless handled upstream.

---

## Examples

### Example 1: Print Supported Capabilities

```bash
$ kitinerary-extractor --capabilities
PNG, JPEG, PDF, ICS, HTML, TXT
```

This lists all the file‑type and data‑format capabilities that the extractor engine can handle, then exits.

---

### Example 2: List All Registered Extractors

```bash
$ kitinerary-extractor --list-extractors
PlainTextExtractor
PdfExtractor
ScriptExtractor (mime: text/html, script: html.js, function: extractTickets)
...
```

Each line corresponds to an extractor; script‑based extractors show their MIME type, script file, and entry‑point function.

---

### Example 3: Extract from a PDF to JSON‑LD on Standard Output

```bash
$ kitinerary-extractor boardingpass.pdf \
    > boardingpass.jsonld
```

Reads `boardingpass.pdf`, runs the default extractors, validates the JSON‑LD, and writes it to `boardingpass.jsonld`.

---

### Example 4: Extract Multiple Files, Skip Validation, Custom Extractors, iCal Output

```bash
$ kitinerary-extractor \
    --context-date 2022-05-10T14:30:00Z \
    --extractors MyCustomExtractor;AnotherExtractor \
    --additional-search-path /usr/local/share/kitinerary/extractors \
    --no-validation \
    --output iCal \
    trip1.pdf trip2.html \
    > trip.ics
```

- Sets a fixed context date (used e.g. for relative date resolution).  
- Loads two extra extractors by name.  
- Adds `/usr/local/share/kitinerary/extractors` to the search path.  
- Disables post‑extraction validation.  
- Emits results in iCal format.  
- Processes `trip1.pdf` and `trip2.html` in sequence, batching reservations internally via `batchReservations()`.  
- Writes the final `.ics` calendar to `trip.ics`.

---

## Notes

- **Standalone CLI Mode**  
  When `KITINERARY_STANDALONE_CLI_EXTRACTOR` is defined at compile time, the binary will automatically prepend a sibling `share` directory (next to the executable) to `XDG_DATA_DIRS`. This supports deployments without a full KDE installation.

- **Deprecated `--type` Option**  
  The `-t/--type` flag is parsed but intentionally ignored for backward compatibility.

- **Batching Reservations**  
  If you output in iCal mode, the tool uses `batchReservations(...)` (see dependency documentation) to group reservation objects by their `reservationFor` entity before converting them into calendar events.

- **Validation**  
  By default, any JSON‑LD elements failing schema validation (`ExtractorValidator`) are stripped out. To disable this filter, pass `--no-validation`.

- **Thread Safety**  
  The code is single‑threaded; Qt’s `QCoreApplication` and the extractor engine are not run in parallel. However, `ExtractorEngine` can be configured to run extractors in separate processes if desired (this build forces `setUseSeparateProcess(false)`).

- **Exit Codes**  
  - `0`: Successful run or handled special flags (`--help`, `--version`, `--capabilities`, `--list-extractors`).  
  - `1`: File‑opening failure.  
  - Other codes may be introduced in future releases for parser errors, extraction failures, etc.

---

*End of documentation.*

# app

```markdown
# `app`

```cpp
QCoreApplication app(argc, argv);
```

---

## Overview

Instantiate the Qt **core application** object. A `QCoreApplication` is the foundation for any Qt console or non-GUI application: it manages application-wide resources, the main event loop, and command‑line arguments. Creating exactly one `QCoreApplication` (or a subclass such as `QGuiApplication` or `QApplication`) is mandatory before using most other Qt classes.

---

## Parameters

| Name   | Type            | Description                                                                                             |
|--------|-----------------|---------------------------------------------------------------------------------------------------------|
| argc   | `int &`         | Reference to the argument count. On return, this may be modified if Qt consumes any command‑line flags. |
| argv   | `char *argv[]`  | Array of C‑string arguments. Qt may parse and remove recognized options from this array.                |

---

## Returns

This line calls the **constructor** of `QCoreApplication` and does **not** return a value. After construction, the local variable `app` refers to a valid `QCoreApplication` instance:

```cpp
// app is an initialized QCoreApplication object
QCoreApplication app(argc, argv);
```

---

## Exceptions / Errors

`QCoreApplication` does not throw C++ exceptions by default, but it can terminate the program with an error message if:

- **No platform integration plugin** is found (e.g., missing QtCore plugin).  
- **Multiple instances** of `QCoreApplication` (or its subclasses) are created in the same process.

In either case, Qt will print an error to stderr and call `std::abort()`.

---

## Examples

### Example 1: Basic “Hello, World!” Console Application

```cpp
#include <QCoreApplication>
#include <QDebug>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    qDebug() << "Hello, World!";

    // No event loop needed for a simple output-only application
    return 0;
}
```

### Example 2: Timed Shutdown Using the Event Loop

```cpp
#include <QCoreApplication>
#include <QTimer>
#include <QDebug>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Print a message every second, and quit after 5 seconds
    QTimer timer;
    timer.start(1000); // 1 second

    QObject::connect(&timer, &QTimer::timeout, [&]() {
        static int count = 0;
        qDebug() << "Tick" << ++count;
        if (count >= 5) {
            app.quit();
        }
    });

    // Enter the main event loop; will return when app.quit() is called
    return app.exec();
}
```

---

## Notes

- **Single instance rule**: Only one `QCoreApplication` (or subclass) may exist per process. Creating a second instance results in a runtime error.
- **Event loop**: To start processing events (timers, sockets, posted events, etc.), call `app.exec()`. Without it, most Qt facilities remain inactive.
- **Argument parsing**: Qt may consume and remove certain command-line options (e.g., `-style`, `-qws`) from `argv`; the final `argc`/`argv` reflect only the arguments your application did not handle.
- **Subclasses**: For GUI applications, use `QGuiApplication` (Qt Quick, QWidget-less) or `QApplication` (widgets support) instead of `QCoreApplication`.

---

*End of documentation for `app` instantiation*
```