# main

# `main`

## Overview
`main` initializes a Qt console application that parses command-line options used to generate one of several specialized databases (airport, country, or train station). It validates the command-line parameters, opens the requested output file for writing, and dispatches to the appropriate generator implementation based on the user-selected database type. The function returns an exit status indicating success (`0`) or failure (`1`).

## Parameters

| Name   | Type            | Description |
|--------|-----------------|-------------|
| `argc` | `int`           | Number of command-line arguments supplied to the program. |
| `argv` | `char **`       | Array of null-terminated strings representing the individual command-line arguments. |

## Returns
`int` – Exit code that conveys the overall success or failure of the application:

- Returns `0` if the output file opens successfully and the selected database generator reports successful generation.
- Returns `1` if:
  - The output file cannot be opened for writing.
  - The selected database generator fails to generate the requested database.

> **Note:** If the user provides a database type not handled by the `if/else if` chain, there is currently no explicit return value; in practice this would yield undefined behavior. Users must supply one of the supported database types.

## Exceptions / Errors
- If the output file specified via `-o/--output` cannot be opened in write mode, the function logs the reason through `qWarning()` and exits with status `1`.
- Each generator (`AirportDbGenerator`, `CountryDbGenerator`, `TrainStationDbGenerator`) returns a boolean success flag; failure to generate the database also causes an exit status of `1`.
- Implicitly, invalid or missing options (such as omitting `-d/--database`) leave the program without a defined exit path, so the behavior may be unpredictable. Proper invocation is required.

## Examples

1. **Generate an airport database**
   ```bash
   ./dbgen -d airport -m /path/to/data.osm -o airport.db
   ```
   Loads OSM data from `/path/to/data.osm`, generates the airport database, and writes the output to `airport.db`.

2. **Generate a country database**
   ```bash
   ./dbgen --database country --output /tmp/country.db
   ```
   Ignores OSM data (not required), invokes the country generator, and saves the resulting database to `/tmp/country.db`.

3. **Generate a train station database**
   ```bash
   ./dbgen -d trainstation -o stations.db
   ```
   Creates a train station database stored in `stations.db`. OSM input is not required for this generator.

## Notes
- The function uses `QCoreApplication` and `QCommandLineParser` to process command-line arguments, ensuring standard `-h/--help` output and user-friendly option handling.
- Supported options:
  - `-d`, `--database`: Specifies the database type (`airport`, `country`, or `trainstation`).
  - `-o`, `--output`: Path to the output file where generated data is written.
  - `-m`, `--osm-data`: OSM file required by the airport generator.
- Before delegating to a generator, the function opens the output file in write-only mode to ensure that subsequent operations have a valid stream.
- Only the airport generator depends on the `--osm-data` option; other generators ignore it.
- Currently, the function lacks a default return path when an unsupported database type is specified. This should be addressed in future revisions to improve robustness (for example, by displaying an error message and returning `1`).

# app

```markdown
# `app`

## Overview
The identifier `app` refers to a `QCoreApplication` instance, which is the cornerstone of any non‑GUI (console or service) Qt application. It:

- Initializes the Qt event loop.
- Parses and manages Qt‑specific command‑line arguments.
- Controls application-wide resources (e.g., translation files, timers, signal/slot dispatching).
- Ensures a clean shutdown when the event loop finishes.

This single line is typically the very first Qt object created in `main()`, and it must outlive all other Qt objects in your application.

---

## Declaration & Parameters
```cpp
QCoreApplication app(int &argc, char *argv[]);
```

| Parameter | Type           | Description                                                                                 |
|:---------:|:--------------:|:--------------------------------------------------------------------------------------------|
| `argc`    | `int &`        | Reference to the argument count. After construction, Qt will remove its own flags, adjusting `argc`. |
| `argv`    | `char *argv[]` | Standard C‑style array of null‑terminated strings. Qt inspects and removes any Qt‑specific options. |

---

## Return Value
This is a constructor call, so it does **not** return a value in the traditional sense. Instead, it initializes an object of type `QCoreApplication` named `app`.

```cpp
// Result: a fully initialized QCoreApplication instance in variable 'app'
QCoreApplication app(argc, argv);
```

---

## Exceptions / Errors
- **No C++ exceptions** are thrown by the constructor.
- **Runtime failures**: If you pass an invalid pointer (e.g., `argv == nullptr` when `argc > 0`), undefined behavior (most likely a crash) may occur.
- **Duplicate Instances**: Instantiating more than one `QCoreApplication` in the same process will trigger an assertion and abort in debug builds.

---

## Examples

### 1. Minimal Console Application
```cpp
#include <QCoreApplication>
#include <QDebug>

int main(int argc, char *argv[])
{
    // Create the application object (event loop manager)
    QCoreApplication app(argc, argv);

    qDebug() << "Hello from a Qt console application!";

    // Start the event loop (blocks here until quit() is called)
    return app.exec();
}
```

### 2. Customizing Application Metadata
```cpp
#include <QCoreApplication>
#include <QDebug>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Set application‐wide metadata before exec()
    QCoreApplication::setOrganizationName("Acme Corp.");
    QCoreApplication::setApplicationName("AcmeService");
    QCoreApplication::setApplicationVersion("2.7.1");

    qDebug() << "Starting" << QCoreApplication::applicationName()
             << "v" << QCoreApplication::applicationVersion();

    return app.exec();
}
```

---

## Notes & Best Practices
1. **Single Instance**  
   Only one `QCoreApplication` (or one of its subclasses, e.g., `QApplication`) should exist per process. Creating multiple instances leads to undefined behavior.
2. **Lifetime**  
   Construct the `QCoreApplication` object before any other Qt objects and destroy it after all other Qt objects have been destroyed. This is typically achieved by placing it as the first (and last) statement in `main()`.
3. **Argument Filtering**  
   Qt will strip out and process its own command‑line arguments (e.g., `-style`, `-platform`) from `argv`, adjusting `argc` accordingly.
4. **Linking**  
   Ensure you link against the Qt Core library. For qmake you need:
   ```pro
   QT += core
   CONFIG += console
   ```
5. **Event Loop**  
   - Call `app.exec()` to start the event loop.  
   - To exit, call `QCoreApplication::quit()` or `QCoreApplication::exit(int returnCode)`.
6. **Thread Awareness**  
   `QCoreApplication` must be created in the main (GUI) thread. Do not instantiate it inside secondary threads.

---

*End of documentation for `app` (QCoreApplication instance initialization)*
```