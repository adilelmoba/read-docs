# File

```markdown
# `File::File()` – Default Constructor

---

## Overview

The `File::File()` constructor initializes a new instance of the `File` class using the PIMPL (Pointer to Implementation) idiom. Internally, it allocates and sets up a private implementation object (`FilePrivate`) to hide implementation details and maintain ABI stability.

---

## Syntax

```cpp
File::File();
```

---

## Parameters

This constructor takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | This is the default constructor; it does not accept any arguments. |

---

## Return Value

This constructor does **not** return a value. It constructs a fully initialized `File` object in place.

---

## Exceptions / Errors

| Exception                   | Condition                                                            |
|-----------------------------|----------------------------------------------------------------------|
| `std::bad_alloc`            | Thrown if the allocation of the internal `FilePrivate` object fails. |

> **Note:** No other exceptions are thrown by this constructor.

---

## Examples

### 1. Stack Allocation

```cpp
#include "File.h"

int main() {
    // Default-construct a File object on the stack.
    File myFile;

    // Use myFile...
    // e.g., myFile.open("example.txt");
    return 0;
}
```

### 2. Heap Allocation

```cpp
#include <memory>
#include "File.h"

int main() {
    // Create a File object on the heap using a smart pointer
    std::unique_ptr<File> pFile = std::make_unique<File>();

    // Use pFile...
    // e.g., pFile->open("data.bin");
    
    // Automatic cleanup when pFile goes out of scope.
    return 0;
}
```

---

## Notes

- **PIMPL Idiom**:  
  The constructor allocates a `FilePrivate` instance and stores it in the member pointer `d`. This separates interface from implementation and reduces compile‐time dependencies.
  
- **Resource Management**:  
  Ensure that the destructor of `File` properly releases the memory held by `d` to avoid memory leaks.
  
- **Exception Safety**:  
  Since allocation happens at construction time, clients should be prepared to handle `std::bad_alloc` if memory resources are exhausted.

- **Thread Safety**:  
  This default constructor is thread-safe as long as no other threads are accessing the same `File` instance during its construction.

---

*End of documentation for `File::File()`.*
```

# File

# `File` Constructor

---

## Overview

The `File` constructor initializes a new instance of the `File` class, associating it with a given file name. Internally, it uses the Pimpl (Pointer to Implementation) idiom to hide implementation details in a `FilePrivate` structure. This promotes better encapsulation and reduces compilation dependencies.

---

## Syntax

```cpp
File::File(const QString &fileName);
```

---

## Parameters

| Parameter  | Type           | Description                                                       |
|:-----------|:---------------|:------------------------------------------------------------------|
| `fileName` | `const QString &` | The name (and path, if applicable) of the file to be managed. |

---

## Return Value

Constructors do not return a value. On successful completion, a fully constructed `File` object is available for use.

---

## Exceptions / Errors

| Exception Type      | Condition                                                                                      |
|:--------------------|:-----------------------------------------------------------------------------------------------|
| `std::bad_alloc`    | Thrown if memory allocation for the internal `FilePrivate` object fails.                        |
| (Qt-specific notes) | Passing an invalid or empty `QString` will not throw by itself; subsequent file operations may fail. |

---

## Usage Examples

### Example 1: Basic File Construction

```cpp
#include "File.h"
#include <QDebug>

int main() {
    // Construct a File object for "example.txt"
    File file("example.txt");

    // Proceed to open or read from the file
    if (file.open(QIODevice::ReadOnly)) {
        qDebug() << "Successfully opened" << file.fileName();
        file.close();
    } else {
        qDebug() << "Failed to open" << file.fileName();
    }

    return 0;
}
```

### Example 2: Managing Files in a Function

```cpp
#include "File.h"

// Utility function that logs the size of a given file
void logFileSize(const QString &path) {
    File myFile(path);
    if (myFile.open(QIODevice::ReadOnly)) {
        qint64 size = myFile.size();
        qDebug() << "File" << myFile.fileName() << "has size" << size << "bytes.";
        myFile.close();
    } else {
        qWarning() << "Cannot open file at" << path;
    }
}

// Usage
int main() {
    logFileSize("/var/log/application.log");
    logFileSize("C:/Users/Example/Desktop/data.csv");
    return 0;
}
```

---

## Notes

- **Pimpl Idiom**:  
  The constructor allocates a new `FilePrivate` instance on the heap (`d(new FilePrivate)`), storing it in the private member pointer `d`. This decouples the public interface from implementation details, reducing header dependencies and improving compile times.

- **Ownership & Lifetime**:  
  The `File` instance assumes ownership of the private data. Proper destruction is guaranteed in the `File` destructor, which must delete `d` to avoid memory leaks.

- **Thread Safety**:  
  Constructing a `File` object is not inherently thread-safe with respect to other operations on the same object. Protect shared instances with external synchronization if accessed from multiple threads.

- **Error Handling Strategy**:  
  - The constructor itself performs minimal validation (simply stores the file name).  
  - Any I/O-related errors (e.g., failing to open or read the file) are reported by subsequent method calls (e.g., `open()`, `readAll()`, etc.), not by the constructor.

- **QString Semantics**:  
  Passing a null or empty `QString` is allowed at construction time, but operations on an invalid file path may fail later when performing file I/O.

---

*End of documentation for the `File` constructor.*

# File

```markdown
# `File::File(QIODevice* device)`

## Overview
The `File` constructor initializes a new `File` wrapper around an existing `QIODevice`. This allows you to treat any Qt I/O device (e.g., `QFile`, `QBuffer`, `QNetworkReply`) as a common file interface for reading, writing, seeking, and other file-like operations.

Under the hood, `File` uses the PIMPL (Pointer to IMPLementation) idiom to hide internal details and manage the lifetime of its implementation data (`FilePrivate`). The provided `QIODevice` pointer is stored in the private implementation and used for all subsequent I/O calls.

---

## Parameters

| Name     | Type             | Description                                                                                                                                                            |
| -------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `device` | `QIODevice*`      | Pointer to an existing `QIODevice` instance. The device **must** remain valid and open (if required) for the entire lifetime of the `File` object. Ownership remains with the caller. |

---

## Returns
Constructors in C++ do not return a value. Upon successful construction, a `File` object is ready to perform I/O through the provided `QIODevice`.

---

## Exceptions / Errors

| Exception Type          | Condition                                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `std::bad_alloc`        | Thrown if memory allocation for the private implementation fails (i.e., `new FilePrivate` cannot allocate memory).     |
| Runtime error (implicit) | If `device` is `nullptr`, subsequent calls on the `File` instance will lead to undefined behavior or runtime failures. |
| QIODevice errors        | Any read/write/seek operation may fail if the underlying `QIODevice` is not open, is in an error state, or is closed. |

---

## Examples

### Example 1: Wrapping a `QFile` for Text Reading
```cpp
#include <QFile>
#include <QTextStream>
#include "File.h"

int main() {
    QFile rawFile(":/resources/data.txt");
    if (!rawFile.open(QIODevice::ReadOnly | QIODevice::Text)) {
        qWarning() << "Failed to open file for reading:" << rawFile.errorString();
        return -1;
    }

    // Wrap the QFile in our File class
    File file(&rawFile);
    QString content = file.readAllAsString();  // hypothetical convenience method
    qDebug() << "File contents:" << content;

    rawFile.close();
    return 0;
}
```

### Example 2: Using a `QBuffer` for In-Memory Writes
```cpp
#include <QBuffer>
#include <QDataStream>
#include "File.h"

int main() {
    QByteArray bufferData;
    QBuffer rawBuffer(&bufferData);
    rawBuffer.open(QIODevice::ReadWrite);

    // Pass the QBuffer to File for generic write operations
    File file(&rawBuffer);
    file.write("Hello, world!\n");
    file.seek(0);
    qDebug() << "Buffer contents:" << rawBuffer.readAll();

    rawBuffer.close();
    return 0;
}
```

---

## Notes

- **Ownership Semantics**  
  The `File` constructor does *not* take ownership of the `QIODevice`. The caller is responsible for opening, closing, and eventually deleting (or letting Qt parent-child rules handle) the device.

- **Lifetime Requirements**  
  Ensure the `QIODevice` remains alive and in a valid state for as long as the `File` instance uses it. Destroying or closing the device prematurely will lead to undefined behavior.

- **PIMPL Idiom**  
  Internally, `File` uses a private implementation (`FilePrivate`) to store the `QIODevice*` and other state. This reduces compilation dependencies and hides implementation details from the public API.

- **Thread Safety**  
  `QIODevice` implementations are generally reentrant but not thread-safe. If you access the same `File` (and underlying device) from multiple threads, synchronize externally (e.g., via `QMutex`).

- **Error Checking**  
  Always check the return values or error codes of subsequent `File` methods (e.g., `read()`, `write()`, `seek()`) to handle I/O errors gracefully.
```

# File

# `File::File(KItinerary::File &&other) noexcept`

```cpp
// Defaulted move constructor for the File class
File::File(KItinerary::File &&other) noexcept = default;
```

---

## Overview

The move constructor for the **`KItinerary::File`** class. It efficiently transfers (moves) the internal state of an existing `File` object (`other`) into a new `File` instance. Since it is defaulted and marked `noexcept`, it is guaranteed not to throw exceptions and enables optimal performance when moving objects (for example, into STL containers).

## Syntax

```cpp
File::File(KItinerary::File &&other) noexcept = default;
```

---

## Parameters

| Name   | Type                   | Description                                                      |
|:-------|:-----------------------|:-----------------------------------------------------------------|
| `other`| `KItinerary::File &&`  | An rvalue reference to an existing `File` object to be moved from. After the move, `other` remains in a valid but unspecified state. |

---

## Returns

This constructor does not return a value. It initializes the newly created object by taking over the resources of `other`.

---

## Exceptions

This move constructor is marked `noexcept`, so it **will not** throw any exceptions.

---

## Examples

Below are two common usage scenarios demonstrating how to move a `KItinerary::File` object.

### Example 1: Directly constructing with `std::move()`

```cpp
#include <KItinerary/File>
// ... other includes ...

int main() {
    KItinerary::File originalFile;
    originalFile.setFileName("boarding_pass.pdf");
    originalFile.setMimeType("application/pdf");
    
    // Move-construct 'movedFile' from 'originalFile'
    KItinerary::File movedFile(std::move(originalFile));
    
    // 'originalFile' is now in a valid but unspecified state
    // 'movedFile' owns the filename and MIME-type previously in 'originalFile'
    
    // Use movedFile for further processing...
    return 0;
}
```

### Example 2: Emplacing into an STL container

```cpp
#include <vector>
#include <KItinerary/File>
// ... other includes ...

int main() {
    std::vector<KItinerary::File> fileList;
    
    KItinerary::File tempFile;
    tempFile.setFileName("itinerary.json");
    tempFile.setMimeType("application/json");
    
    // Emplace with move semantics—avoids an extra copy
    fileList.emplace_back(std::move(tempFile));
    
    // tempFile is now in a valid but unspecified state
    // fileList[0] holds the moved-in file data
    return 0;
}
```

---

## Notes

- **Compiler‑generated**: By using `= default`, the compiler provides a member-wise move constructor for all data members of `File`.
- **noexcept guarantee**: Marking the move constructor `noexcept` is crucial for performance when `File` objects are used in STL containers (e.g., `std::vector`, `std::map`). Containers can use the move constructor during reallocation without having to fall back to the (potentially throwing) copy constructor.
- **Moved‑from state**: After moving, the `other` object remains in a valid but unspecified state. Only operations on `other` that assign or destroy it are safe; accessing old data members on `other` may yield empty or default‑constructed values.
- **C++ Standard**: Requires a C++11 (or later) compliant compiler, as move semantics and `noexcept` specifications were introduced in C++11.
- **Related functions**:  
  - Copy constructor: `File::File(const File &other)`  
  - Copy/move assignment operators: `File &operator=(...) noexcept`; consult class reference for details.  
  - Destructor: `~File() noexcept`

---

*End of Documentation*

# setFileName

```markdown
# `File::setFileName`

---

## Overview

The `setFileName` method assigns a new name (path) to a `File` object. Internally, it updates the private data member that holds the file’s name without performing any file-system operations (e.g., renaming or moving the actual file on disk). Use this setter to change or clear the file name prior to subsequent operations such as open, save, or metadata queries.

---

## Declaration

```cpp
void File::setFileName(const QString &fileName);
```

---

## Parameters

| Name       | Type               | Description                                                       |
|------------|--------------------|-------------------------------------------------------------------|
| *fileName* | `const QString &`  | The new file name or path to assign to this `File` object. May be an absolute or relative path. An empty string clears the stored file name. |

---

## Returns

`void`

This function does not return a value.

---

## Exceptions / Errors

This method does **not** throw exceptions or perform validation on the provided string:

- No file-system checks are made (existence, permissions, etc.).
- Passing an empty or invalid path simply updates the internal state to that string.
- It is the caller’s responsibility to ensure the path is valid before performing file I/O operations.

---

## Examples

### Example 1: Basic usage before opening a file

```cpp
#include "File.h"

int main()
{
    File file;
    file.setFileName("/home/user/documents/report.txt");

    // Now you can open or manipulate the file:
    if (file.open(QIODevice::ReadOnly)) {
        // Read data...
        file.close();
    } else {
        qWarning() << "Failed to open" << file.fileName();
    }

    return 0;
}
```

---

### Example 2: Updating the file name via a Save As dialog

```cpp
#include <QFileDialog>
#include "File.h"

void saveDocument(QWidget *parent, File &doc)
{
    QString selectedPath = QFileDialog::getSaveFileName(
        parent,
        QObject::tr("Save Document As"),
        doc.fileName(),         // default path
        QObject::tr("Text Files (*.txt);;All Files (*)")
    );

    if (!selectedPath.isEmpty()) {
        doc.setFileName(selectedPath);
        if (!doc.save()) {
            qWarning() << "Save failed for" << doc.fileName();
        }
    }
}
```

---

## Notes

- **PIMPL Idiom**  
  This setter uses the private-implementation pointer (`d->fileName`) pattern. The actual member is stored in the implementation struct, and this call simply writes to that member.

- **No File-System Side Effects**  
  Calling `setFileName` does **not** rename an existing file on disk. To rename a file in the file system, use `QFile::rename()` or an equivalent API.

- **Thread Safety**  
  Like most non-const setters, `setFileName` is **not** thread-safe. Ensure external synchronization if multiple threads may access the same `File` instance.

- **Empty String Behavior**  
  Passing an empty `QString` will clear the stored file name. Subsequent calls to operations that rely on a valid file name (e.g., `open()`, `save()`) may fail until a non-empty name is set again.

- **No Path Normalization**  
  This method does not normalize or canonicalize the path. If normalization is required, use `QDir::cleanPath()` or `QFileInfo::absoluteFilePath()` before calling.

---
```

**Source Code Reference**  
```cpp
void File::setFileName(const QString &fileName)
{
    d->fileName = fileName;
}
```
```

# open

# `File::open`

## Overview
The `open` method prepares the underlying archive for I/O operations by initializing a `KZip` instance and opening it in either read or write mode. The method abstracts the creation of the KZip object based on whether the `File` is backed by a device or a file path and ensures that the zip archive is ready for the requested access mode.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `mode` | `File::OpenMode` | Specifies how the archive should be opened. When set to `File::Write`, the archive is opened for writing; otherwise, it's opened for reading.

## Returns
- **Type:** `bool`
- **Description:** Returns `true` if the archive was successfully opened in the requested mode; returns `false` if the operation failed. Failure typically corresponds to being unable to open or initialize the `KZip` object.

## Exceptions / Errors
- The function does not throw C++ exceptions. Instead, any failure to open the archive is logged using `qCWarning(Log)` including the `KZip::errorString()` and the target file name, and the method returns `false`.

## Examples

### Example 1: Reading an existing archive
```cpp
File archive("example.zip");
if (!archive.open(File::Read)) {
    qWarning("Failed to open example.zip for reading.");
    return;
}
// Proceed to inspect or extract archive contents.
```

### Example 2: Creating or writing to an archive
```cpp
File archive("output.zip");
if (!archive.open(File::Write)) {
    qWarning("Failed to open output.zip for writing.");
    return;
}
// Proceed to add files or modify the archive.
```

## Notes
- The method relies on `d->device` to determine whether the `File` instance is associated with a custom `QIODevice` or a file path (`d->fileName`). It constructs the `KZip` instance accordingly.
- The actual `KZip::open` call uses `QIODevice::WriteOnly` if `mode == File::Write`; otherwise, it uses `QIODevice::ReadOnly` for read-only access.
- Because the method only returns a boolean status, callers should check the return value before proceeding and may inspect `KZip::errorString()` via the logged warning for debugging.
- The method ensures that `d->zipFile` is always assigned before attempting to open, preventing uninitialized access even when `d->device` is null.

# errorString

# `File::errorString`

Retrieves the current error message associated with this `File` instance’s underlying ZIP file, if one exists and is not open.

---

## Overview

The `errorString()` member function provides a human-readable description of the last error that occurred on the internal ZIP file object (`d->zipFile`), but only if that ZIP file exists and is currently **not** open. If there is no ZIP file pointer or the ZIP file is open, the function returns an empty `QString`.

---

## Declaration

```cpp
QString File::errorString() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Return Value

| Return Type | Description |
|-------------|-------------|
| `QString`   | - If `d->zipFile` is non-null **and** not open, returns the ZIP file’s own error string. <br> - Otherwise, returns an empty `QString`. |

---

## Exceptions / Error Handling

- This function itself does **not** throw exceptions.
- Internally, it forwards to `d->zipFile->errorString()`, which may itself contain error details (depending on the ZIP library or Qt’s internal ZIP support).
- If there is no ZIP file object or if it is open, no error query is performed and an empty string is returned to indicate “no error” or “no applicable error.”

---

## Usage Examples

### Example 1: Checking for Errors After Attempting to Open a ZIP

```cpp
File myFile("/path/to/archive.zip");
if (!myFile.open(QIODevice::ReadOnly)) {
    // The open() call failed – retrieve and log the error message.
    qWarning() << "Failed to open ZIP archive:"
               << myFile.errorString();
    return;
}

// ... perform operations on the open ZIP ...

myFile.close();
```

### Example 2: Reporting Errors from a Custom File-Handling Routine

```cpp
void processZip(const QString& filePath) {
    File zipFile(filePath);
    if (!zipFile.open(QIODevice::ReadOnly)) {
        qDebug() << "Error opening file:" << zipFile.errorString();
        return;
    }

    // Simulate an action that causes the ZIP to close implicitly
    zipFile.close();

    // Now query any leftover ZIP errors
    QString leftoverError = zipFile.errorString();
    if (!leftoverError.isEmpty()) {
        qDebug() << "ZIP processing error:" << leftoverError;
    } else {
        qDebug() << "ZIP processed without errors.";
    }
}
```

---

## Notes

- **Internal Data Pointer (`d`)**  
  This method relies on a private data pointer (`d`) that holds the `zipFile` object. If your build or subclass alters this private data structure, be sure `d->zipFile` remains valid.
- **Open vs. Closed State**  
  The function is explicitly designed **not** to return errors while the ZIP file is open. If you need to check for mid-operation errors (e.g., during read/write), consider inspecting the ZIP API’s return codes or signals directly before closing it.
- **Empty Return Value**  
  An empty `QString` can mean either “no ZIP file was set up,” “the ZIP is currently open,” or “there is literally no error message.” Disambiguate if necessary by checking `d->zipFile` and its open state yourself before calling `errorString()`.
- **Thread Safety**  
  As with most Qt containers and I/O classes, ensure you call this method from a thread that “owns” the `File` instance. Concurrent access from multiple threads can lead to undefined behavior unless you provide your own synchronization.

---

*End of documentation.*

# close

# File::close

Closes the underlying ZIP (or file) handle held by the `File` instance and releases its associated resources.

---

## Overview

The `close()` method ensures that any open ZIP file (or similar file handle) wrapped by the `File` object is properly closed. If no file is currently open, calling `close()` is a no‑op. After calling `close()`, the `File` object no longer holds a valid file handle and must be reopened (via `open()`) before performing further I/O operations.

---

## Syntax

```cpp
void File::close();
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| –    | –    | –           |

---

## Returns

| Return Type | Description |
|:------------|:------------|
| `void`      | This method does not return a value. |

---

## Exceptions / Error Handling

- If the underlying zip/file library encounters an error while closing (for example, failing to flush pending writes or release OS handles), it may throw an exception. The exact exception type depends on the ZIP‑library implementation (e.g., `std::runtime_error`, `ZipException`, etc.).
- If no file is open (`d->zipFile` is null), no exception is thrown; the method simply returns.

---

## Examples

### Example 1: Basic ZIP file lifecycle

```cpp
#include "File.h"

int main()
{
    File myZip("archive.zip");

    // Open the ZIP for writing entries:
    myZip.open(OpenMode::Write);
    myZip.addEntry("document.txt", QByteArray("Hello, World!"));
    
    // Always close when done:
    myZip.close();

    return 0;
}
```

### Example 2: Reopening after close

```cpp
#include "File.h"

void processZip(const QString &zipPath)
{
    File archive(zipPath);
    
    // First pass: extract files
    archive.open(OpenMode::Read);
    archive.extractAll("output_folder");
    archive.close();
    
    // Second pass: add a new file
    archive.open(OpenMode::Write);
    archive.addEntry("new_image.png", loadImageData("image.png"));
    archive.close();
}
```

---

## Notes

- **Idempotent**: You can call `close()` multiple times safely; subsequent calls when no file is open have no effect.
- **Resource release**: Internally, `d->zipFile->close()` is invoked if an underlying handle exists. Afterwards, `d->zipFile.reset()` releases the smart pointer, freeing associated memory and OS resources.
- **Error propagation**: Any exceptions raised by the underlying ZIP library during `close()` are propagated to the caller.
- **Thread‑safety**: This method is **not** thread‑safe. Concurrent calls to `File::close()` (or other `File` methods) must be externally synchronized.
- **Reopening**: After closing, you must call `open()` again on the same `File` instance to perform further read/write operations.

---

## See Also

- `File::open(OpenMode mode)`
- `File::addEntry(const QString &name, const QByteArray &data)`
- `File::extractAll(const QString &destination)`
- `File` class overview in this documentation set.

# reservations

```markdown
# `reservations`

## Overview
Retrieves the list of available reservations stored within the zipped resource bundle managed by the `File` instance. Each reservation corresponds to a JSON entry found under the `reservations` directory inside the archive. The method strips the `.json` suffix and returns only the base identifier for each reservation.

## Parameters
This method does not take any parameters.

## Returns
- **Type:** `QList<QString>`
- **Description:** A list of reservation identifiers found inside the `reservations` directory. Each identifier is derived from the filename of the corresponding JSON entry, with the `.json` suffix removed. If the directory does not exist or there are no JSON entries, an empty list is returned.

## Exceptions/Errors
- An assertion failure occurs if the underlying ZIP archive (`d->zipFile`) is not initialized (`Q_ASSERT(d->zipFile);`). This indicates a programming error or improper initialization of the `File` object.
- No exceptions are thrown for missing directories; instead, the method safely returns an empty list.

## Examples

### Example 1: Retrieving Available Reservations
```cpp
File file;
file.loadFromArchive("reservations.zip"); // hypothetical initialization
QList<QString> availableReservations = file.reservations();
for (const QString &reservationId : availableReservations) {
    qDebug() << "Found reservation:" << reservationId;
}
```
This example demonstrates how to collect and log all reservation identifiers available in the archive.

### Example 2: Checking for a Specific Reservation
```cpp
File file;
file.openArchive("data.zip");
bool hasReservation = file.reservations().contains("team-meeting");
if (hasReservation) {
    qDebug() << "Reservation 'team-meeting' is present.";
} else {
    qDebug() << "Reservation 'team-meeting' does not exist.";
}
```
Here, the method is used to verify whether a specific reservation identifier exists in the zipped set.

## Notes
- The method assumes that the `File` object has already opened a valid ZIP archive (`d->zipFile` must be non-null). Failing to do so triggers an assertion in debug builds.
- The `reservations` directory is expected to be present at the top level of the archive. If the directory is missing, an empty list is returned instead of raising an error, allowing callers to handle the absence gracefully.
- Only files ending with `.json` are considered valid reservation entries; other files or directories are ignored.
- The returned reservation identifiers are the filenames stripped of the `.json` extension, ensuring a consistent identifier format.
- The method avoids unnecessary allocations by reserving space in the result list based on the number of entries found in the directory.
```

# reservation

```markdown
# `reservation`

## Overview
Retrieves reservation metadata stored within a ZIP-based archive. Given a reservation identifier, the function looks up the corresponding JSON file inside the `reservations/` directory of the archive, parses it as JSON-LD, and returns the first (and only) document found. It gracefully handles missing data by returning an invalid `QVariant` if anything goes wrong during the lookup or parsing process.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `resId` | `const QString &` | Identifier of the reservation to retrieve. This is used to construct the filename `<resId>.json` within the `reservations` directory of the archive. |

## Returns

| Type | Description |
| --- | --- |
| `QVariant` | A variant wrapping the parsed JSON-LD document for the reservation. Returns an invalid variant if the reservation file is missing, malformed, or if the archive does not contain the expected directory. If the file contains an array, only the first element is returned after validating that exactly one element exists. |

## Exceptions / Errors
- Uses `Q_ASSERT` to ensure that the ZIP archive (`d->zipFile`) is available. In debug builds this will trigger a runtime assertion if the archive is missing.
- If the `reservations` directory or the file `<resId>.json` does not exist, returns an invalid `QVariant` without throwing.
- Logs warnings via `qCWarning(Log)` when a reservation JSON array contains more than one element.
- Logs debug information via `qCDebug(Log)` when the reservation file is not found.

## Examples

### Example 1: Fetching a single reservation
```cpp
File file(...); // assume file is initialized and archive is open
const QString reservationId = "abc123";
QVariant reservation = file.reservation(reservationId);
if (!reservation.isNull()) {
    // Process reservation data (e.g., extract fields via JsonLdDocument)
} else {
    qWarning() << "Reservation" << reservationId << "could not be retrieved.";
}
```

### Example 2: Handling missing reservation gracefully
```cpp
File file(...);
QVariant reservation = file.reservation("missing-id");
if (reservation.isNull()) {
    // Fallback logic: perhaps create a reservation or notify the user
    qDebug() << "Reservation missing-id was not found in the archive.";
}
```

## Notes
- Assumes that the `File` object has already opened or initialized `d->zipFile`; otherwise, the assertion will fail.
- The reservation files are expected to be valid JSON-LD documents; the function uses helper utilities (`JsonLdDocument::fromJson`, `JsonLdDocument::fromJsonSingular`) to convert JSON structures into appropriate Qt types.
- If the reservation JSON contains an array, it must contain exactly one element. Otherwise, a warning is emitted and an invalid `QVariant` is returned.
```

# addReservation

```markdown
# `File::addReservation(const QVariant &res)`

---

## Overview

The `addReservation(const QVariant &res)` method is a convenience overload in the `File` class that registers a new reservation entry. Internally, it generates a new unique identifier (UUID) without braces and forwards both the generated ID and the reservation payload to the primary `addReservation(const QString &id, const QVariant &res)` method.

---

## Signature

```cpp
void File::addReservation(const QVariant &res);
```

---

## Parameters

| Name | Type            | Description                                                                 |
|:----:|:----------------|:----------------------------------------------------------------------------|
| res  | `const QVariant &` | A Qt `QVariant` encapsulating the reservation data. Can hold custom types, maps, lists, or simple Qt types such as `QString`, `int`, etc. |

---

## Returns

| Type | Description                               |
|:----:|:------------------------------------------|
| `void` | This method does not return a value. It delegates to the primary overload. |

---

## Exceptions / Errors

This overload does not throw directly; however, the following conditions may lead to runtime errors or exceptions:

- **UUID Generation Failure**  
  Although extremely rare, if the underlying platform UUID subsystem fails, `QUuid::createUuid()` may produce an invalid UUID. In practice, Qt does not throw an exception for this—check the validity via `QUuid::isNull()` if you need to guard against it.

- **Primary Overload Errors**  
  Any exceptions or error conditions thrown by `addReservation(const QString &id, const QVariant &res)` (disk I/O failures, validation errors, duplicate-ID checks, etc.) will propagate up to the caller.

---

## Usage Examples

### Example 1: Basic Reservation of a Simple Type

```cpp
#include <QVariant>
#include "File.h"

int main() {
    File fileManager;
    QVariant reservationNote = QStringLiteral("Conference Room A booked from 10:00 to 11:00");
    fileManager.addReservation(reservationNote);
    // Internally creates a new UUID, e.g. "d305f78e-1a33-4e7f-9d2d-d2b1f1fc68b2",
    // and registers the reservation under that key.
    return 0;
}
```

### Example 2: Reservation with Custom Data Structure

```cpp
#include <QVariant>
#include <QMap>
#include <QString>
#include "File.h"

int main() {
    File fileManager;

    // Build a more complex reservation payload
    QMap<QString, QVariant> payload;
    payload["startTime"] = QTime(14, 30);
    payload["endTime"]   = QTime(16, 00);
    payload["room"]      = QStringLiteral("Lecture Hall 3");
    payload["userId"]    = 42;

    QVariant reservationData = QVariant::fromValue(payload);
    fileManager.addReservation(reservationData);
    // A new reservation ID is auto-generated for this QMap payload.
    return 0;
}
```

---

## Notes

- **UUID Formatting**  
  The generated UUID string omits braces (`{}`, `}`) by using `QUuid::WithoutBraces`.  
- **Delegation**  
  This overload simply packages a fresh UUID and delegates to `addReservation(const QString &id, const QVariant &res)`. If you need to supply your own reservation ID (for example, restoring from a backup), use the primary overload directly.
- **Thread Safety**  
  Ensure your `File` instance is used in a thread-safe manner if your application is multi-threaded. This method itself does not perform internal locking.
- **QVariant Compatibility**  
  Any type stored in `QVariant` must be registered with Qt’s meta-object system if it is a custom class (via `Q_DECLARE_METATYPE` and `qRegisterMetaType`).

---
```

# addReservation

# `addReservation`

Adds a reservation record to an internal ZIP container by serializing the provided data into a JSON file under the `reservations/` directory. The file is named using the reservation’s unique identifier (`id`) and has a `.json` extension.

---

## Syntax

```cpp
void File::addReservation(const QString &id, const QVariant &res);
```

---

## Overview

`addReservation` takes a reservation identifier and an arbitrary Qt data structure (wrapped in `QVariant`), converts that data into a JSON-LD‐aware `QJsonDocument`, and writes the resulting JSON bytes into a file inside a ZIP archive. The JSON file is placed under the `reservations/` folder in the archive, with the filename pattern:

```
reservations/<id>.json
```

---

## Parameters

| Name | Type                  | Description                                                                                               |
| ---- | --------------------- | --------------------------------------------------------------------------------------------------------- |
| `id` | `const QString &`     | The unique identifier for the reservation. Used to name the JSON file (`<id>.json`).                      |
| `res`| `const QVariant &`    | The reservation payload. Must be convertible by `JsonLdDocument::toJson()` into a valid JSON-LD structure. |

---

## Return Value

```cpp
void
```

This function does **not** return a value. On success, the JSON data is silently written into the ZIP archive.

---

## Exceptions / Errors

- **Assertion Failure**  
  - `Q_ASSERT(d->zipFile);`  
    Triggers in debug builds if the internal ZIP file pointer (`d->zipFile`) is null. This check ensures that the archive is open and ready for writing.
- **Write Failure**  
  - If writing to the ZIP archive fails (e.g., I/O error, corrupted archive), the behavior depends on the underlying ZIP implementation. No exception is thrown by `addReservation()` itself, but you should check the ZIP subsystem’s error-reporting mechanism for details.

---

## Examples

### Example 1: Simple Reservation Map

```cpp
#include <QVariantMap>
#include "File.h"

File file;
// (Assume file.openZip(...) or similar initialization has already been done)

QVariantMap reservationData;
reservationData["customer"]    = "Alice Smith";
reservationData["roomNumber"]  = 402;
reservationData["checkInDate"] = "2023-08-01";
reservationData["checkOutDate"]= "2023-08-05";

// Writes a file "reservations/resA123.json" containing the JSON representation of reservationData
file.addReservation("resA123", reservationData);
```

### Example 2: JSON-LD Structured Reservation

```cpp
#include <QVariantMap>
#include "File.h"

// Prepare a JSON-LD–style QVariant for richer metadata
QVariantMap jsonLd;
jsonLd["@context"] = "https://schema.org/";
jsonLd["@type"]    = "LodgingReservation";
jsonLd["@id"]      = "resB456";
jsonLd["underName"] = QVariantMap{
    {"@type", "Person"},
    {"name",  "Bob Johnson"}
};
jsonLd["reservationFor"] = QVariantMap{
    {"@type",      "Room"},
    {"roomNumber", 101}
};
jsonLd["checkInTime"]  = "2023-09-10T15:00:00Z";
jsonLd["checkOutTime"] = "2023-09-12T11:00:00Z";

File file;
// (Ensure the ZIP file is initialized/opened prior to use)
file.addReservation("resB456", jsonLd);
```

---

## Notes

- **Thread Safety**: This method is **not** inherently thread-safe. Ensure external synchronization if multiple threads may call `addReservation()` on the same `File` instance.
- **ZIP Initialization**: Before calling `addReservation()`, you must have a valid ZIP container opened and assigned to `d->zipFile`. Failing to do so will trigger the debug assertion.
- **JSON-LD Conversion**: Internally, `JsonLdDocument::toJson(res)` is used to transform the `QVariant` into a JSON-LD–compliant `QJsonDocument`. The final `toJson()` call serializes it to raw JSON bytes.
- **File Path Sanitization**: The method concatenates `id` directly into the filename. Ensure `id` does not contain directory traversal characters (e.g., `../`) to avoid unintentional archive structure manipulation.
- **Encoding**: The output JSON is in UTF-8 by default (as produced by `QJsonDocument::toJson()`).

---  
*Document version: 1.0.0*  
*Last updated: 2023-XX-XX*

# passId

```markdown
# File::passId(const KPkPass::Pass *pass)

---

## Overview

`File::passId` is a convenience wrapper that generates a unique, filesystem‑friendly identifier string for a Wallet/PKPass object. Internally, it extracts the pass’s **passTypeIdentifier** and **serialNumber** and delegates to the two‑argument overload of `passId(...)`. This identifier is suitable for use as a filename, cache key, or any other context where a compact, human‑readable unique key is required.

---

## Declaration

```cpp
// In File.h
class File
{
public:
    // ...
    QString passId(const KPkPass::Pass *pass);
    // ...
};
```

---

## Parameters

| Name | Type                          | Description                                                                                       |
| ---- | ----------------------------- | ------------------------------------------------------------------------------------------------- |
| pass | `const KPkPass::Pass *`       | Pointer to a loaded `KPkPass::Pass` object. Must not be `nullptr`.                                |

---

## Returns

**Type:** `QString`

A unique identifier string for the given pass. It is derived by combining the pass’s **passTypeIdentifier** and **serialNumber** (via the two‑argument overload of `passId`). The format is typically:

```
<passTypeIdentifier>-<serialNumber>
```

---

## Exceptions / Error Conditions

- **Null Pointer Dereference**  
  If `pass` is `nullptr`, the behavior is undefined (likely segmentation fault).  
- **Empty Fields**  
  If either `pass->passTypeIdentifier()` or `pass->serialNumber()` returns an empty string, the returned ID will contain a leading or trailing dash (e.g., `"-12345"` or `"com.example.pass-"`). Clients should validate the input pass object as needed.

> **Note:** This function itself does not throw exceptions. Any exceptions from the underlying two-argument `passId(...)` overload (if it throws) will propagate.

---

## Examples

### Example 1: Generating a Cache Key for a Pass

```cpp
#include "File.h"
#include <KPkPass/Pass>
#include <QDebug>

void cachePass(const KPkPass::Pass *loadedPass)
{
    File fileHandler;
    if (!loadedPass) {
        qWarning() << "No pass loaded. Cannot generate cache key.";
        return;
    }

    QString key = fileHandler.passId(loadedPass);
    qDebug() << "Caching pass under key:" << key;
    // e.g. cachePath might be "/home/user/.cache/passes/com.example.pass-ABC123"
    QString cachePath = QDir::homePath() + "/.cache/passes/" + key;
    // … store the pass file …
}
```

### Example 2: Logging and Error‑Checking

```cpp
#include "File.h"
#include <KPkPass/Pass>
#include <QFile>
#include <QDebug>

bool storePassToDisk(const KPkPass::Pass *pass, const QString &outputDir)
{
    File fileHandler;
    if (!pass) {
        qCritical() << "storePassToDisk: pass pointer is null!";
        return false;
    }

    const QString filename = fileHandler.passId(pass) + ".pkpass";
    const QString fullPath  = QDir(outputDir).filePath(filename);

    QFile outFile(fullPath);
    if (!outFile.open(QIODevice::WriteOnly)) {
        qCritical() << "Cannot open file for writing:" << fullPath;
        return false;
    }

    // Assume pass->rawData() returns QByteArray of the .pkpass contents
    outFile.write(pass->rawData());
    outFile.close();

    qInfo() << "Pass stored at:" << fullPath;
    return true;
}
```

---

## Notes

- **Delegation**  
  This overload simply delegates to `File::passId(const QString &passTypeId, const QString &serial)`. Refer to that method for details on escaping, encoding, or formatting rules.
- **Thread Safety**  
  The function itself is *const*-correct and does not modify any internal state. It is safe to call concurrently as long as the `KPkPass::Pass` object is not modified concurrently.
- **Filesystem Safety**  
  The returned identifier uses only characters from the pass’s type identifier and serial number. If your pass properties contain characters that are invalid in filenames on certain platforms, you should sanitize or percent‑encode them in the two‑argument overload.
- **Performance**  
  This is a lightweight string‑joining operation and does not involve any I/O. It can be called repeatedly (e.g., when iterating over a collection of passes) without significant overhead.

---

*Document last updated: 2023‑11‑06*
```

# passId

```markdown
# File::passId

## Overview

`File::passId` generates a unique, filesystem‑safe identifier by concatenating a pass‑type identifier with a sanitized (URL‑safe Base64‑encoded) serial number. This is especially useful when you need to store or reference Apple Wallet/Passbook passes on disk without worrying about invalid filename characters (e.g. slashes, percent signs, etc.).

- **Early exit**: returns an empty `QString` if either input is empty.
- **Sanitization**: encodes the serial number using RFC 4648 “URL and filename safe” Base64.
- **Composition**: joins the two parts with a forward slash (`/`).

---

## Function Signature

```cpp
QString File::passId(
    const QString &passTypeIdenfier,
    const QString &serialNumber
);
```

---

## Parameters

| Name                    | Type               | Description                                                                                                                                         |
|-------------------------|--------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `passTypeIdenfier`      | `const QString &`  | The pass‑type identifier (e.g. bundle identifier of the pass, such as `"com.example.mywallet.pass"`). Must be non‑empty.                            |
| `serialNumber`          | `const QString &`  | The serial number of the pass. May contain characters (slashes, percent‑encoding, etc.) that are unsafe for filenames. Must be non‑empty.           |

---

## Return Value

**Type:** `QString`

- If **either** `passTypeIdenfier` or `serialNumber` is empty, returns an empty `QString`.
- Otherwise, returns a composite string in the form:

  ```
  <passTypeIdenfier>/<base64UrlEncoded(serialNumber)>
  ```

---

## Exceptions / Errors

This function does **not** explicitly throw Qt exceptions. Under normal usage:

- No exceptions are raised for empty input; you simply get an empty string.
- Low‑level errors (e.g. out‑of‑memory) may propagate as standard C++ exceptions (`std::bad_alloc`) depending on the Qt build configuration, but Qt’s container classes generally handle memory gracefully.

---

## Examples

### Example 1: Simple Pass ID

```cpp
#include <QDebug>

// Generate a pass ID for a simple alphanumeric serial
QString passType = "com.example.wallet.coupon";
QString serial   = "ABC123";

QString id = File::passId(passType, serial);
// id == "com.example.wallet.coupon/QUJDMTIz"
qDebug() << "Pass ID:" << id;
```

### Example 2: Serial Number with Unsafe Characters

```cpp
#include <QDebug>

// Serial contains slashes and percent‑encoded data
QString passType = "com.example.wallet.offer";
QString serial   = "promo/2021%SUMMER";

QString id = File::passId(passType, serial);
// serial.toUtf8()          -> "promo/2021%SUMMER"
// .toBase64(Base64Url)     -> "cHJvbW8vMjAyMSVTVVVNTUVS"
// id                       -> "com.example.wallet.offer/cHJvbW8vMjAyMSVTVVVNTUVS"
qDebug() << "Encoded Pass ID:" << id;
```

---

## Notes

1. **URL‑Safe Base64 Encoding**  
   Uses `QByteArray::Base64UrlEncoding` to ensure:
   - `"+"` → `"-"` and `"/"` → `"_"`.
   - Padding characters (`"="`) are omitted.
2. **UTF‑8 Conversion**  
   Converts the `serialNumber` to UTF‑8 (`serialNumber.toUtf8()`) before encoding, preserving any Unicode content.
3. **Early Exit**  
   An empty `passTypeIdenfier` or `serialNumber` immediately returns an empty `QString {}`, preventing invalid identifiers.
4. **Filesystem Compatibility**  
   The result is safe for filenames and directory names across major platforms (Windows, macOS, Linux).

---

*Document generated by [YourName/Team], Date: YYYY‑MM‑DD*
```

# decodePassId

# `decodePassId`

## Overview
`decodePassId` parses a pass identifier string of the form `passTypeIdentifier/passSerialNumber`, where the serial number is Base64-URL encoded. The function validates the format, splits the string at the last slash (`/`), decodes the trailing segment using Base64 URL encoding, and returns a `File::PkPassIdentifier` structure containing the decoded components. This utility is typically used when a pass identifier is received as a compact string and needs to be split into its readable pass type and serial components.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `passId` | `QStringView` | The full pass identifier string expected to contain a pass type prefix, a slash (`/`), and a Base64-URL encoded serial segment. |

## Returns
**Type:** `File::PkPassIdentifier`  
Returns a `File::PkPassIdentifier` object constructed with:
- `passTypeIdentifier`: the portion of `passId` before the last `/`.
- `serialNumber`: the Base64-URL decoded remainder after the last `/`.

If the input does not contain a valid slash-separated pair (e.g., missing slash, slash at beginning or end), or the Base64 decoding fails, an empty/default `File::PkPassIdentifier` is returned.

## Exceptions / Errors
- The function itself does not throw exceptions. It performs defensive checks on the format and returns an empty identifier if the input is invalid.
- Base64 decoding errors are implicitly handled by `QByteArray::fromBase64`, which returns an empty byte array for invalid input. As a result, the returned serial string may be empty even though no explicit exception is raised.

## Examples

```cpp
QStringView passId = "com.example.myPass/UGFzc1NlcmlhbA";
auto identifier = File::decodePassId(passId);
// identifier.passTypeIdentifier == "com.example.myPass"
// identifier.serialNumber == "PassSerial"
```

```cpp
QStringView passId = "org.company.loyalty/MTIzNDU2Nzg5";
auto identifier = File::decodePassId(passId);
// identifier.passTypeIdentifier == "org.company.loyalty"
// identifier.serialNumber == "123456789"
```

## Notes
- The function uses `QStringView::lastIndexOf` to find the final slash (`/`). This allows `passId` to contain additional slashes earlier in the string while only treating the final slash as the separator between type and serial.
- The base serial segment is decoded with `QByteArray::Base64UrlEncoding` to support the URL-safe Base64 alphabet (`-` and `_`), which is common for pass identifiers transmitted over HTTP.
- `passId.left(idx).toString()` converts the pass type segment into a `QString`, ensuring the return type matches `File::PkPassIdentifier`.
- `QString::fromUtf8` is used to convert the decoded byte array into a UTF-8 string. If the decoded bytes are not valid UTF-8, the resulting string may contain replacement characters.
- If the `passId` lacks the expected slash structure or ends with a slash (`idx >= passId.size() - 1`), the function immediately returns a default-constructed identifier, avoiding downstream errors.

# passes

```markdown
# `File::passes()`

## Overview
`File::passes()` collects identifiers for each pass stored inside the `passes` directory of the archived ZIP file represented by this `File` instance. It traverses the entries inside the `passes` directory, inspects every subdirectory, and compiles a list of pass IDs derived from filenames ending in `.pkpass`.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `QList<QString>`
- **Description:** A list containing the pass identifiers found in the `passes` directory from the archive. Each entry in the returned list is formed as `subdirectoryName/passName` (with the `.pkpass` extension removed).

## Exceptions / Errors
- **`Q_ASSERT(d->zipFile);`**  
  A debug assertion ensures that the underlying ZIP archive (`d->zipFile`) is valid. In release builds, if `zipFile` is null, behavior is undefined; typical usage should guarantee initialization before calling this method.
- The method gracefully handles missing directories: if there is no `passes` entry or if subentries are not directories, those cases are skipped without raising exceptions.

## Examples

### Example 1: Retrieving pass identifiers for display
```cpp
File file = File::open("/path/to/archive.pkpassbundle");
QList<QString> passIds = file.passes();
std::cout << "Found passes:\n";
for (const auto &passId : passIds) {
    std::cout << passId.toStdString() << "\n";
}
```
*This example opens a bundle, retrieves all pass identifiers, and prints them.*

### Example 2: Validating that a specific pass exists
```cpp
const auto passId = QStringLiteral("boarding_pass/carrier123");
if (file.passes().contains(passId)) {
    qDebug() << "Pass" << passId << "is included in the archive.";
} else {
    qDebug() << "Pass" << passId << "is missing.";
}
```
*This example checks whether a particular pass is present within the archive.*

## Notes
- The method assumes the archive follows the structure where each pass resides in a subdirectory under `passes` and the pass file has the `.pkpass` extension.
- Only files inside directories are considered; entries that are not directories are skipped.
- The pass identifier returned removes the `.pkpass` suffix and concatenates the directory name and pass file name using `/` to maintain a namespace-like structure.
- Non-standard entries (such as directories without `.pkpass` files) are ignored silently, ensuring resilient behaviour when the archive contains extra metadata or structures.
```

# passData

# `File::passData`

Retrieves the raw contents of a `.pkpass` file bundled inside the ZIP archive’s `passes/` directory.

---

## Overview

The `passData` method looks up and returns the binary data of a pass file (`<passId>.pkpass`) stored under the `passes/` folder in an open ZIP archive. If the ZIP archive is not initialized properly, or if the requested pass entry is missing, the method returns an empty `QByteArray`.

---

## Declaration

```cpp
QByteArray File::passData(const QString &passId) const;
```

---

## Parameters

| Name     | Type            | Description                                                                 |
|:---------|:----------------|:----------------------------------------------------------------------------|
| `passId` | `const QString&`| The identifier (base name) of the pass to load. Corresponds to the file `<passId>.pkpass` within the archive’s `passes/` directory. |

---

## Return Value

**Type:** `QByteArray`

- On success, contains the full binary content of the requested `.pkpass` file.
- Returns an **empty** `QByteArray` if:
  - The archive’s `passes/` directory is missing.
  - The specified pass file (`<passId>.pkpass`) does not exist.
  - (In debug builds) the internal ZIP file pointer is null, triggering an assertion failure before returning.

---

## Errors & Fault Handling

| Condition                                    | Behavior                                                     |
|:---------------------------------------------|:-------------------------------------------------------------|
| `d->zipFile` is null (only in debug builds)  | `Q_ASSERT(d->zipFile);` fires, terminating in debug mode.    |
| Missing `passes/` directory                  | Method returns an empty `QByteArray`.                        |
| Requested `<passId>.pkpass` not found        | Logs a debug message `pass not found <passId>` and returns empty. |

---

## Examples

### 1. Simple Retrieval

```cpp
#include <QDebug>
#include "File.h"     // Assumes File wraps KArchive for ZIP handling

int main() {
    File walletArchive("/path/to/walletArchive.pkpasszip");
    QByteArray rawPass = walletArchive.passData("boarding_pass_123");

    if (rawPass.isEmpty()) {
        qWarning() << "Failed to load boarding_pass_123.pkpass";
    } else {
        qDebug() << "Pass size:" << rawPass.size() << "bytes";
        // Further processing, e.g. write to disk or pass to a rendering engine.
    }

    return 0;
}
```

### 2. Integrating with a QML/Qt GUI Application

```cpp
// MyPassLoader.h
#include <QObject>
#include <QByteArray>
#include "File.h"

class MyPassLoader : public QObject {
    Q_OBJECT
public:
    explicit MyPassLoader(const QString &archivePath, QObject *parent = nullptr);
    Q_INVOKABLE QByteArray loadPass(const QString &id);

private:
    File m_file;
};

// MyPassLoader.cpp
#include "MyPassLoader.h"

MyPassLoader::MyPassLoader(const QString &archivePath, QObject *parent)
    : QObject(parent)
    , m_file(archivePath)
{}

QByteArray MyPassLoader::loadPass(const QString &id) {
    return m_file.passData(id);
}
```

```qml
// main.qml
import QtQuick 2.15
import QtQuick.Controls 2.15

ApplicationWindow {
    width: 400
    height: 200
    title: "Pass Viewer"

    MyPassLoader {
        id: passLoader
        // e.g. "walletArchive.pkpasszip"
        Component.onCompleted: console.log("Archive loaded")
    }

    Column {
        anchors.centerIn: parent

        TextField {
            id: passIdField
            placeholderText: "Enter pass identifier"
        }

        Button {
            text: "Load Pass"
            onClicked: {
                var data = passLoader.loadPass(passIdField.text)
                if (data.length === 0) {
                    console.log("Pass not found or empty.")
                } else {
                    console.log("Loaded pass, size:", data.length)
                    // e.g. display or save the .pkpass data
                }
            }
        }
    }
}
```

---

## Notes

- **Assertion Check**:  
  A `Q_ASSERT(d->zipFile)` ensures that the internal `KArchive` object is properly initialized before accessing any entries. In release builds, this check is omitted and a null pointer would lead to undefined behavior—so always ensure you have opened or set the ZIP archive beforehand.

- **`_L1` String Literal**:  
  The code uses Qt’s 8-bit Latin-1 literal suffix (`"foo"_L1`) for performance. This does not affect function semantics but avoids a deep UTF-16 conversion for ASCII-only strings.

- **Ownership & Copying**:  
  The returned `QByteArray` makes a deep copy of the pass data. Modifying the returned data does not affect the archive or subsequent calls.

- **Thread Safety**:  
  This method is **not** inherently thread-safe if multiple threads share the same `File` instance. Protect concurrent access to the underlying archive if needed.

- **Logging**:  
  Missing-pass scenarios are reported via `qCDebug(Log)` for diagnostic purposes. Adjust your logging category or verbosity if necessary.

---

*End of Documentation*

# addPass

```markdown
# File::addPass

---

## Overview

`File::addPass(KPkPass::Pass *pass, const QByteArray &rawData)` is a convenience overload that registers or stores a PKPass in a file‑backed repository (e.g. a cache directory or on‑disk storage). It hides the boilerplate of generating a filesystem‑safe pass identifier by delegating to the string‑based overload `addPass(const QString &passId, const QByteArray &rawData)` via `passId(pass)`.

---

## Declaration

```cpp
// File.h

class File
{
public:
    // ...

    /**
     * Stores a pass on disk (or in an internal cache) by deriving
     * a filesystem‑safe identifier from the pass object.
     *
     * @param pass    Pointer to a loaded KPkPass::Pass object (must not be null).
     * @param rawData The raw PKPass archive bytes (ZIP data) to store.
     */
    void addPass(KPkPass::Pass *pass, const QByteArray &rawData);

    // ...
};
```

---

## Parameters

| Name     | Type                   | Description                                                                                   |
|:---------|:-----------------------|:----------------------------------------------------------------------------------------------|
| pass     | `KPkPass::Pass *`      | Pointer to a loaded pass instance. Must not be `nullptr`.                                      |
| rawData  | `const QByteArray &`   | The raw `.pkpass` archive bytes (ZIP-compressed bundle) associated with this pass.             |

---

## Returns

**Type:** `void`  
This method does not return a value.

---

## Exceptions / Error Conditions

- **Null Pointer Dereference**  
  If `pass` is `nullptr`, the behavior is undefined (likely a segmentation fault). Clients must validate non‑nullness before calling.
- **Underlying Errors**  
  Any exceptions (e.g. I/O failures) or error codes thrown/returned by the delegated overload  
  `addPass(const QString &passId, const QByteArray &rawData)` will propagate to the caller.

---

## Examples

### Example 1: Caching a Pass in the User’s Cache Directory

```cpp
#include "File.h"
#include <KPkPass/Pass>
#include <QDebug>
#include <QDir>

void cachePass(KPkPass::Pass *loadedPass)
{
    if (!loadedPass) {
        qWarning() << "cachePass: no pass loaded, aborting.";
        return;
    }

    // Obtain the raw PKPass ZIP data from the pass object
    QByteArray rawData = loadedPass->rawData(); 
    File fileHandler;

    // Store on disk under a safe filename derived from passTypeIdentifier + serialNumber
    fileHandler.addPass(loadedPass, rawData);

    qDebug() << "Pass cached at:"
             << QDir::homePath() + "/.cache/passes/" + fileHandler.passId(loadedPass);
}
```

### Example 2: Bulk‑Importing Passes from a Network Response

```cpp
#include "File.h"
#include <KPkPass/Pass>
#include <QNetworkReply>
#include <QList>
#include <QDebug>

void importPasses(const QList<KPkPass::Pass*> &passes, QNetworkReply *reply)
{
    if (!reply || reply->error() != QNetworkReply::NoError) {
        qCritical() << "Network error:" << (reply ? reply->errorString() : "null reply");
        return;
    }

    // Suppose parseRawPassDataList splits the reply body into multiple .pkpass archives
    QList<QByteArray> archives = parseRawPassDataList(reply->readAll());
    File fileHandler;

    for (int i = 0; i < passes.size() && i < archives.size(); ++i) {
        KPkPass::Pass *p = passes.at(i);
        if (!p) {
            qWarning() << "Skipping null pass at index" << i;
            continue;
        }
        fileHandler.addPass(p, archives.at(i));
        qInfo() << "Imported pass with ID:" << fileHandler.passId(p);
    }
}
```

---

## Notes

- **Delegation**  
  This overload simply calls the two-argument `addPass(const QString &passId, const QByteArray &rawData)` after computing the ID via `File::passId(pass)`. See that overload for details on path construction, I/O semantics, and error handling.
- **Pass ID Generation**  
  The identifier is derived from the pass’s `passTypeIdentifier()` and `serialNumber()` (via the `passId(pass)` helper). It produces a compact, human‑readable key, typically in the form `<passTypeIdentifier>-<serialNumber>`.
- **Thread Safety**  
  The method does not mutate internal state. It is safe to call concurrently from multiple threads, provided that no other thread is modifying the same `KPkPass::Pass` instance at the same time.
- **Filesystem Safety**  
  Any necessary sanitization or percent‑encoding of invalid filename characters is handled by the two‑argument overload of `addPass` and the underlying `passId(const QString&, const QString&)` logic.
- **Performance**  
  Computing the pass ID is lightweight (string concatenation). Actual storage (disk I/O) happens in the delegated overload—consider performing bulk operations off the main/UI thread to avoid blocking.

---

*Document last updated: 2023‑11‑06*
```

# addPass

# `File::addPass`

```cpp
void File::addPass(const QString &passId, const QByteArray &rawData)
```

---

## Overview

`addPass` embeds a `.pkpass` file into the `passes/` directory of an open ZIP archive represented by this `File` instance. This is typically used when programmatically constructing Apple Wallet packages (`.pkpass` bundles), where each pass is stored inside the archive under the `passes/` folder with a unique identifier.

---

## Parameters

| Name     | Type              | Description                                                                                     |
|:--------:|:-----------------:|:------------------------------------------------------------------------------------------------|
| passId   | `const QString&`  | A unique identifier for the pass. This value is used to form the filename (`<passId>.pkpass`). |
| rawData  | `const QByteArray&` | The binary content of the `.pkpass` file to be written into the archive.                        |

---

## Return Value

```cpp
void
```

This function does not return a value. On success, the pass is added to the in‑memory ZIP structure; on failure, behavior is described under **Errors & Exceptions**.

---

## Errors & Exceptions

- **`Q_ASSERT(d->zipFile);`**  
  In debug builds, if the internal ZIP writer (`d->zipFile`) is not initialized or has been closed, this assertion will fire and abort the application.  
  In release builds, `Q_ASSERT` has no effect.

- **ZIP write failures**  
  The underlying call to `QZipWriter::writeFile()` does not throw exceptions but can fail silently or set the writer’s error status (e.g., `QZipWriter::FileWriteError`). It is recommended to check the ZIP writer’s status after all write operations:
  ```cpp
  if (d->zipFile->status() != QZipWriter::NoError) {
      // Handle error...
  }
  ```
  
- **Invalid arguments**  
  Passing an empty `passId` may lead to ambiguous filenames (`passes/.pkpass`) and is not recommended.

---

## Examples

### Example 1: Adding a Pass from a Local File

```cpp
#include <QFile>
#include "File.h"  // Assuming File is your wrapper around QZipWriter

// 1. Prepare your File instance (opens "Wallet.pkpass" for writing)
File walletPackage("Wallet.pkpass");

// 2. Read a .pkpass blob from disk
QFile passFileOnDisk("boardingPass.pkpass");
if (!passFileOnDisk.open(QIODevice::ReadOnly)) {
    qCritical() << "Unable to open boardingPass.pkpass for reading.";
    return;
}
QByteArray passData = passFileOnDisk.readAll();

// 3. Add the pass under the identifier "boardingPass"
walletPackage.addPass("boardingPass", passData);

// 4. (Optional) Add manifest, signature, etc.
//    walletPackage.addManifest(...);
//    walletPackage.addSignature(...);

// 5. Finalize and close the ZIP archive
walletPackage.close();
```

### Example 2: Embedding a Downloaded Pass

```cpp
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include "File.h"

void downloadAndEmbedPass(const QUrl &passUrl, File &walletPackage, const QString &passIdentifier) {
    QNetworkAccessManager *netManager = new QNetworkAccessManager;
    QObject::connect(netManager, &QNetworkAccessManager::finished,
        [=](QNetworkReply *reply) {
            if (reply->error() != QNetworkReply::NoError) {
                qWarning() << "Download failed:" << reply->errorString();
            } else {
                QByteArray downloadedData = reply->readAll();
                walletPackage.addPass(passIdentifier, downloadedData);
                // Optionally check walletPackage.d->zipFile->status()
            }
            reply->deleteLater();
            netManager->deleteLater();
        }
    );
    netManager->get(QNetworkRequest(passUrl));
}

// Usage
File myPassbook("MyPassbook.pkpass");
downloadAndEmbedPass(QUrl("https://example.com/pass.pkpass"), myPassbook, "eventTicket");
myPassbook.close();
```

---

## Notes

- **ZIP Writer Initialization**  
  Ensure `d->zipFile` (typically a `QZipWriter*`) is properly constructed and opened (e.g., in write mode) before calling `addPass`. Failing to do so will trigger the `Q_ASSERT`.

- **Filename Construction**  
  The path is built using Qt Latin‑1 string literals (`"_L1"`):
  ```cpp
  "passes/"_L1 + passId + ".pkpass"_L1
  ```
  This avoids unnecessary UTF‑8 conversions and is efficient for ASCII paths.

- **Thread Safety**  
  `addPass` is **not** thread‑safe. All calls that modify the underlying ZIP writer should occur on the same thread (typically the GUI or a dedicated worker thread).

- **File Ordering**  
  The order in which passes are added may affect how some wallet rendering engines display them. If ordering matters, add passes in the desired sequence.

- **Error Checking**  
  After you have added all passes (and other required files such as `manifest.json` and `signature`), always verify the ZIP writer’s final status:
  ```cpp
  if (d->zipFile->status() != QZipWriter::NoError) {
      // Handle or log the error appropriately
  }
  ```

---

*End of documentation for `File::addPass`.*

# documents

# `File::documents()` Documentation

## Overview

Retrieves all top-level subdirectory names from the `documents` folder inside the ZIP archive managed by this `File` instance. If the `documents` directory is not present (or not a directory), an empty list is returned.

---

## Signature

```cpp
QList<QString> File::documents() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This is a const member function; no arguments are required. |

---

## Returns

| Return Type             | Description                                                                                         |
|-------------------------|-----------------------------------------------------------------------------------------------------|
| `QList<QString>`        | A list of string names, each corresponding to a subdirectory directly under the `documents` entry.  |

- If the `documents` directory is missing or is not actually a directory, the returned list will be empty (`{}`).

---

## Exceptions / Error Handling

This function itself does **not** throw exceptions. Instead, it handles lookup failures gracefully:

- **Missing `documents` entry**:  
  If the archive root contains no `documents` entry or that entry is not a directory, the method returns an empty `QList<QString>`.

- **Invalid archive state**:  
  If the internal archive pointer (`d->zipFile`) is invalid or not open, undefined behavior (e.g., a segmentation fault) may occur. It is the caller’s responsibility to ensure the archive is loaded correctly before invoking `documents()`.

---

## Examples

### Example 1: Listing all document subdirectories

```cpp
#include <QDebug>
#include "File.h"

int main()
{
    File archiveFile(QStringLiteral("myArchive.zip"));
    auto docDirs = archiveFile.documents();

    if (docDirs.isEmpty()) {
        qDebug() << "No 'documents' directory found in the archive.";
    } else {
        qDebug() << "Subdirectories under 'documents':";
        for (const auto &dirName : docDirs) {
            qDebug() << "  -" << dirName;
        }
    }

    return 0;
}
```

### Example 2: Checking for a specific documents category

```cpp
#include <QDebug>
#include "File.h"

void processReports(File &archive)
{
    auto docDirs = archive.documents();
    if (docDirs.contains(QStringLiteral("reports"))) {
        qDebug() << "Found 'reports' folder – ready to extract report files.";
        // … perform extraction or further processing …
    } else {
        qDebug() << "'reports' folder not present in documents.";
    }
}
```

---

## Notes

- **KArchive Integration**  
  Internally, this method uses [KArchiveDirectory](https://api.kde.org/frameworks/karchive/html/classKArchiveDirectory.html) to navigate the archive structure:
  ```cpp
  const auto docDir = dynamic_cast<const KArchiveDirectory *>(
      d->zipFile->directory()->entry("documents"_L1)
  );
  ```
  The `_L1` literal ensures correct translation/localization handling when looking up the directory entry.

- **Directory Filtering**  
  Once the `documents` directory is obtained, the code iterates its entries and only includes those that are themselves directories (i.e. `isDirectory() == true`).

- **Performance Consideration**  
  The result list is pre-reserved to the number of entries in the `documents` folder to minimize reallocations:
  ```cpp
  res.reserve(entries.size());
  ```

- **Return Semantics**  
  A fresh `QList<QString>` is returned by value. Modifying the returned list does not affect the internal state of the `File` object.

---

*End of `File::documents()` documentation.*

# documentInfo

# `File::documentInfo`

Retrieves and parses the JSON‑LD metadata for a specific document stored in a ZIP archive.

---

## Overview

The `documentInfo` method looks up a subdirectory under `documents/<id>` in the ZIP file managed by the `File` instance, reads the `meta.json` file found there (if any), parses it as JSON‑LD, and returns the resulting object as a `QVariant`. This is typically used to fetch descriptive metadata (title, author, timestamps, custom properties, etc.) for individual documents packaged in the archive.

```cpp
QVariant File::documentInfo(const QString &id) const;
```

---

## Parameters

| Name | Type               | Description                                                  |
|:----:|:-------------------|:-------------------------------------------------------------|
| `id` | `const QString &`  | The unique identifier (directory name) of the document whose metadata you wish to retrieve. |

---

## Returns

| Type         | Description                                                                                 |
|:------------:|:--------------------------------------------------------------------------------------------|
| `QVariant`   | A `QVariant` containing the parsed JSON‑LD object for the document.                        |
|              | - If the metadata file is missing, malformed, or contains unexpected JSON content, an empty `QVariant` is returned. |

**Note**: Under the hood, JSON‑LD data is converted to a `QVariantMap` or a custom JSON‑LD wrapper type (depending on your `JsonLdDocument` implementation). You can inspect or cast the result accordingly.

---

## Errors & Logging

This function does **not** throw C++ exceptions. Instead, it uses Qt assertions and logging:

| Condition                                            | Behavior                                                                                                  |
|:-----------------------------------------------------|:----------------------------------------------------------------------------------------------------------|
| `d->zipFile` is `nullptr`                            | Triggers a `Q_ASSERT` failure in debug builds (missing or uninitialized archive).                         |
| `documents/<id>` directory is not found              | Returns empty `QVariant`.                                                                                 |
| `meta.json` file is not found in that directory      | Emits a debug log (`qCDebug(Log) << "document meta data not found" << id;`) and returns empty `QVariant`. |
| JSON parsing fails or yields neither object nor array | Returns empty `QVariant` (parsing errors are silently discarded).                                        |
| Parsed JSON‑LD is an array with size != 1            | Emits a warning log (`qCWarning(Log) << "document meta data for" << id << "contains" << array.size() << "elements!";`) and returns empty `QVariant`. |

---

## Examples

Below are two practical usage examples. These snippets assume you have already constructed a `File` object (`archiveFile`) and opened/initialized its ZIP backend.

---

### Example 1: Basic metadata retrieval

```cpp
#include <QVariant>
#include <QDebug>

// Assume `archiveFile` is a valid, opened File instance
QString docId = "invoice-2023-07";
QVariant metadata = archiveFile.documentInfo(docId);

if (metadata.isValid()) {
    // For a JSON‑LD object, cast to QVariantMap to inspect fields:
    QVariantMap mdMap = metadata.toMap();
    qDebug() << "Title:" << mdMap.value("http://purl.org/dc/terms/title").toString();
    qDebug() << "Author:" << mdMap.value("http://purl.org/dc/terms/creator").toString();
} else {
    qWarning() << "No metadata found for document" << docId;
}
```

---

### Example 2: Handling missing or malformed metadata

```cpp
#include <QVariant>
#include <QDebug>

// Attempt to load metadata for a document that may not exist
QString missingDocId = "nonexistent-doc";
QVariant meta = archiveFile.documentInfo(missingDocId);

if (!meta.isValid()) {
    // Fallback: create default metadata or prompt user
    qDebug() << "Using default metadata for" << missingDocId;
    QVariantMap defaultMeta {
        { "@id", missingDocId },
        { "@type", "CustomDefaultType" },
        { "http://purl.org/dc/terms/title", "Untitled Document" }
    };
    meta = defaultMeta;
}

// Continue processing with `meta`...
qDebug() << "Final metadata:" << meta;
```

---

## Notes

- **Directory Structure**  
  The ZIP archive is expected to have the following layout for document metadata:

  ```
  root.zip
  └── documents/
      └── <id>/
          └── meta.json
  ```

- **JSON‑LD Parsing**  
  - If `meta.json` contains a JSON **array**, it must have **exactly one** element. Otherwise, a warning is emitted and the result is discarded.  
  - If `meta.json` contains a JSON **object**, it is treated as a single JSON‑LD document.  
  - Any other JSON shape (e.g., a bare string, number, or nested arrays >1 element) is considered invalid for metadata and results in an empty return.

- **Thread Safety**  
  This method is `const`, but internally relies on the mutable ZIP archive handle (`d->zipFile`). Ensure that concurrent access to the same `File` instance is properly synchronized if used across threads.

- **Debug vs. Release Behavior**  
  - In Debug builds, missing `d->zipFile` triggers a `Q_ASSERT`.  
  - In Release builds, assertions are disabled, and the function will likely return an empty `QVariant` silently if the archive was never initialized.

- **Logging Categories**  
  - Debug messages use `qCDebug(Log)`  
  - Warnings use `qCWarning(Log)`  
  Make sure the `Log` category is enabled at the appropriate verbosity level to capture these messages.

---

*End of documentation.*

# documentData

```markdown
# `File::documentData`

## Overview
Retrieves the raw binary contents of a document stored inside a ZIP archive managed by the `File` instance. Before accessing the actual document file, `documentData` validates that the metadata (`meta.json`) under the document’s directory represents a `CreativeWork`. This ensures that the requested document has the required structure and metadata semantics before returning its data blob.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `id` | `const QString &` | The unique identifier (directory name under `documents/`) corresponding to the document whose contents you wish to read. |

## Returns

| Type | Description |
| ---- | ----------- |
| `QByteArray` | Raw binary data of the document file whose name is specified by the document’s `CreativeWork.name`. Returns an empty `QByteArray` if the metadata is invalid, if the document file is missing, or if any other precondition fails. |

## Exceptions / Errors

- The function never throws C++ exceptions.
- `Q_ASSERT(dir)` is used to guarantee that the `documents/<id>` directory exists. In release builds this assertion is disabled, but the directory is expected to have been validated earlier.
- If the metadata does not convert into a `CreativeWork`, the method returns an empty `QByteArray`.
- If the document file (whose name is taken from `CreativeWork::name`) does not exist, the function logs a warning (`qCWarning(Log) << "document data not found" << id << fileName;`) and returns an empty array.
- Any missing or malformed ZIP archive, directory, or file data will result in an empty return value, with logs emitted at appropriate verbosity levels when available.

## Examples

### Example 1: Reading a PDF document for display

```cpp
QString documentId = "expense-report-2024";
QByteArray data = archiveFile.documentData(documentId);

if (!data.isEmpty()) {
    QFile output("/tmp/expense-report-2024.pdf");
    if (output.open(QIODevice::WriteOnly)) {
        output.write(data);
        output.close();
        qDebug() << "Document exported to /tmp/expense-report-2024.pdf";
    }
} else {
    qWarning() << "Failed to retrieve document data for" << documentId;
}
```

### Example 2: Passing document data to a renderer

```cpp
QString docId = "invoice-2024-07";
QByteArray docData = archiveFile.documentData(docId);

if (docData.isEmpty()) {
    qWarning() << "Document missing or metadata invalid:" << docId;
    return;
}

renderer->loadDocument(docData);
renderer->display();
```

## Notes

- **Metadata Validation**: Before reading the document contents, the function validates that the JSON‑LD metadata returned by `documentInfo(id)` can be converted into a `CreativeWork`. This ensures the `name()` property is available and trustworthy.
- **Document Location**: Documents are stored under `documents/<id>/<fileName>` inside the ZIP archive. The `fileName` comes directly from `CreativeWork::name()`.
- **Thread Safety**: The method is `const`, but it relies on a shared `KArchive` instance (`d->zipFile`). Concurrent access to the same ZIP archive should be synchronized externally.
- **Logging**: Missing files emit a warning through the `Log` category, making it easier to debug issues related to document storage. Ensure the logging category (`Log`) is enabled if you need visibility into failures.
- **Empty Returns**: An empty `QByteArray` signifies either invalid metadata or a missing document. Consumers should always check the return value before attempting to use the data.
```

# normalizeDocumentFileName

```markdown
# `normalizeDocumentFileName`

## Overview
`normalizeDocumentFileName` sanitizes and normalizes arbitrary document file names so they can be safely stored or processed by the application. It strips any path information, replaces problematic characters with safe alternatives, and guarantees a valid fallback name for empty or meta file names.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `name` | `const QString &` | The potentially untrusted or user-supplied document name that requires normalization before use in the file system or other subsystems. |

## Returns

| Type | Description |
|------|-------------|
| `QString` | A normalized filename that contains no path components, disallowed characters (`?`, `*`, space, `\` replaced with `_`), and always resolves to a non-empty string (defaulting to `"file"` if the resulting string would otherwise be empty or exactly `"meta.json"`). |

## Exceptions/Errors
This function does not throw exceptions. It operates entirely on Qt string methods and always returns a valid `QString`.

## Examples

```cpp
QString safeName = File::normalizeDocumentFileName("/home/user/notes/project plan?.txt");
// Result: "project_plan_.txt"
```

```cpp
QString fallbackName = File::normalizeDocumentFileName("meta.json");
// Result: "file"
```

## Notes
- The function explicitly removes directory components by taking the substring after the last `/`, ensuring only the base filename is returned.
- Characters that are commonly prohibited or problematic in file systems (`?`, `*`, spaces, and backslashes) are replaced with underscores to avoid issues.
- When the normalized filename is empty (e.g., the original name was `/` or consisted entirely of replaced characters) or exactly `"meta.json"`, it falls back to `"file"` to ensure the caller always receives a usable name.
- The normalization logic favors simplicity and safety over retaining the original appearance of filenames, making it suitable for use in contexts like temporary storage or metadata extraction where predictability is critical.
```

# addDocument

```markdown
# `File::addDocument`

## Overview
`addDocument` is a member function of the `File` class that takes a document’s metadata and content, normalizes the metadata (including its file name), and writes both the metadata and binary data into a ZIP archive in a predictable folder layout. Internally, it enforces that the metadata can be interpreted as a JSON‑LD `CreativeWork`, ensures a non‑empty document identifier, sanitizes the document’s file name, and then writes:
1. `documents/<id>/meta.json` — the normalized metadata in JSON format  
2. `documents/<id>/<fileName>` — the raw document bytes  

By doing so, it guarantees a consistent structure inside the archive and prevents invalid or unsafe file names from being used.

---

## Parameters

| Name     | Type                     | Description                                                                                       |
|:---------|:-------------------------|:--------------------------------------------------------------------------------------------------|
| `id`     | `const QString &`        | A user‑supplied, non‑empty identifier for this document. Used as the subfolder name under `documents/`. |
| `docInfo`| `const QVariant &`       | A QVariant wrapping JSON‑LD metadata for the document. Must be convertible to a `CreativeWork`.    |
| `docData`| `const QByteArray &`     | The raw contents of the document (e.g., PDF, image, etc.) that will be stored in the ZIP archive. |

---

## Returns
```cpp
void
```
This function does not return a value. In case of invalid input, it logs a warning and exits early without modifying the ZIP archive.

---

## Errors / Logging
- **Debug Assertion Failure**  
  - `Q_ASSERT(d->zipFile);`  
    Ensures that the underlying ZIP wrapper (`d->zipFile`) is valid. Will trigger only in debug builds if `zipFile` is null.
- **Invalid Metadata**  
  - If `JsonLd::canConvert<CreativeWork>(docInfo)` returns `false`, a warning is emitted:  
    ```
    qCWarning(Log) << "Invalid document meta data" << docInfo;
    ```
    and the function returns without writing anything.
- **Empty Identifier**  
  - If `id.isEmpty()`, a warning is emitted:  
    ```
    qCWarning(Log) << "Trying to add a document with an empty identifier!";
    ```
    and the function returns without writing anything.

_No exceptions are thrown by this function; all error conditions are handled via Qt assertions and warnings._

---

## Examples

### 1. Adding a PDF document successfully
```cpp
#include <QVariant>
#include <QByteArray>
#include <QFile>

// ... (assume File f has been properly constructed and opened)

QVariantMap meta;
meta.insert("@context", "http://schema.org");
meta.insert("@type", "CreativeWork");
meta.insert("name", "Quarterly_Report.pdf");  // original file name

// Load PDF from disk
QFile pdfFile("/path/to/Quarterly_Report.pdf");
pdfFile.open(QIODevice::ReadOnly);
QByteArray pdfBytes = pdfFile.readAll();
pdfFile.close();

f.addDocument("report-2023-q1", meta, pdfBytes);
// This writes:
//   documents/report-2023-q1/meta.json
//   documents/report-2023-q1/Quarterly_Report.pdf  (after normalization)
```

### 2. Handling invalid metadata or empty ID
```cpp
QVariantMap badMeta;
badMeta.insert("title", "Untyped document");  // missing @type / invalid JSON‑LD

QByteArray someData = ...;

f.addDocument("", badMeta, someData);
// Logs: "Trying to add a document with an empty identifier!"

f.addDocument("doc-1234", badMeta, someData);
// Logs: "Invalid document meta data" followed by the badMeta QVariant
```

---

## Notes
1. **Metadata Validation**  
   - Uses `JsonLd::canConvert<CreativeWork>(docInfo)` to guard that the provided metadata conforms to the JSON‑LD schema for a `CreativeWork`.
2. **File Name Normalization**  
   - Extracts the raw `"name"` property from `docInfo`.
   - Calls `normalizeDocumentFileName(...)` (see [normalizeDocumentFileName](#)) to strip path components, replace disallowed characters (`?`, `*`, spaces, `\`) with `_`, and fallback to `"file"` if needed.
   - Updates the metadata’s `"name"` field with the sanitized file name before serialization.
3. **ZIP Entry Layout**  
   - Metadata is always written as JSON to `documents/<id>/meta.json`.
   - Raw data is written to `documents/<id>/<normalizedName>`.
4. **Error Handling**  
   - No exceptions are thrown; invalid inputs result in early returns after logging with `qCWarning`, preventing partial or corrupt ZIP entries.
5. **Thread Safety**  
   - This function is not inherently thread‑safe. Ensure external synchronization if multiple threads share the same `File` instance or underlying `zipFile`.
6. **Dependency**  
   - Relies on Qt’s `QJsonDocument`, `QVariant` and `QByteArray` for JSON serialization and binary data handling.
   - Requires the `normalizeDocumentFileName` helper (see below) to guarantee a valid, safe filename.

---

### Dependency: `normalizeDocumentFileName`
Refer to the [normalizeDocumentFileName](#normalizeDocumentFileName) documentation for details on how file names are sanitized and fallback to `"file"` when necessary.
```

# listCustomData

```markdown
## `listCustomData`

### Overview
Retrieves the entries stored in the custom data directory for the given scope inside the file's archive. The method looks up `custom/<scope>` within the underlying ZIP archive and returns the list of entry names, allowing callers to discover what custom metadata or auxiliary resources are available for that specific scope.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `scope` | `QStringView` | The specific custom data scope to query. This value is appended to the `"custom/"` prefix and used to locate the directory inside the archive. |

### Returns
`QList<QString>` – A list of entry names found under `custom/<scope>`. If the scope directory does not exist, an empty list is returned.

### Exceptions/Errors
- `Q_ASSERT(d->zipFile);` – In debug builds, the method asserts that the archive has been opened. If this assertion fails, it indicates a programming error where the `File` instance does not have a valid archive.
- If the `custom/<scope>` directory is missing or is not a directory entry, an empty list is returned instead of throwing an exception.

### Examples

#### Example 1: Listing user-specific metadata
```cpp
const QString scope = "user";
const QList<QString> userMetadata = file.listCustomData(scope);
for (const QString &entry : userMetadata) {
    qDebug() << "Custom data entry:" << entry;
}
```
This prints all entries available under `custom/user`, such as per-user settings or overrides.

#### Example 2: Checking available plugins for a module
```cpp
const QStringView scope = QStringViewLiteral("moduleA");
if (auto moduleCustomData = file.listCustomData(scope); !moduleCustomData.isEmpty()) {
    qDebug() << "Module A custom data files:" << moduleCustomData;
} else {
    qDebug() << "No custom data found for Module A.";
}
```
This example demonstrates using the returned list to determine whether there are any custom files associated with `custom/moduleA`.

### Notes
- The function relies on the `KArchive` framework, specifically `KArchiveDirectory`, so the file must be backed by a ZIP archive with a `custom/` hierarchy.
- Because of the `dynamic_cast`, only directory entries are considered; any non-directory entry matching the name will result in an empty return value.
- `res.reserve(entries.size())` preallocates the result list for performance, and `std::copy` transfers the entries into a `QList<QString>` for caller convenience.
- Since the method is `const`, it does not modify the `File` instance.
- The `scope` parameter is used verbatim after the `"custom/"` prefix, so callers should ensure it is a valid fragment (e.g., no leading slashes unless intended).

# hasCustomData

```markdown
## `File::hasCustomData`

### Overview
`hasCustomData` determines whether a specific custom data entry exists within the archive-backed `File` object. It checks under a scoped subdirectory (`custom/<scope>`) inside the underlying ZIP archive and reports whether a file with the given identifier is present.

### Parameters

| Name | Type | Description |
|------|------|-------------|
| `scope` | `QStringView` | The logical namespace for the custom data. Corresponds to a subdirectory under `custom/` in the archive. For example, passing `"settings"` looks under `custom/settings/`. |
| `id` | `const QString &` | The identifier (filename) of the custom data entry you are looking for within the scoped directory. |

### Returns
| Type | Description |
|------|-------------|
| `bool` | `true` if the archive contains a file named `id` inside `custom/<scope>`; `false` otherwise. |

### Exceptions / Errors
- An `Q_ASSERT` ensures `d->zipFile` is initialized; in debug builds, the application will abort if it is null. In release builds, the call will silently operate assuming a valid archive.
- No exceptions are thrown in regular operation. A false return value simply indicates absence of the requested entry.

### Examples

```cpp
// Example 1: Check if a user-customized configuration exists
File projectFile = File::load("project.zip");
if (projectFile.hasCustomData("userOverrides", "theme.json")) {
    qDebug() << "A custom theme override is available.";
} else {
    qDebug() << "Default theme will be used.";
}
```

```cpp
// Example 2: Verifying presence of plugin metadata before loading
QString pluginId = "com.example.plugin";
if (file.hasCustomData("plugins", pluginId + ".meta")) {
    loadPluginMetadata(pluginId);
} else {
    qWarning() << "Plugin" << pluginId << "does not have metadata.";
}
```

### Notes
- `hasCustomData` relies on the internal `KArchiveDirectory` structure, so it requires that `d->zipFile` is already opened and that corresponding directories exist in the archive.
- The function does not create directories; it only inspects existing entries. If `custom/<scope>` is missing, the call returns `false`.
- Because it uses `dynamic_cast`, the method assumes the `directory()->entry(...)` returns an archive directory; if the entry exists but is not a directory, it is treated as absent.
- This method is intended for lightweight existence checks; retrieving the actual data should be performed by corresponding accessor functions that read the file contents.


# customData

# `customData` Method Documentation

Retrieves raw, “custom” binary data stored under a specified scope and identifier inside the file’s ZIP archive. If the requested scope or entry does not exist, an empty `QByteArray` is returned.

---

## Prototype

```cpp
QByteArray File::customData(QStringView scope, const QString &id) const;
```

---

## Overview

The `customData` method looks up a subdirectory named `custom/<scope>` inside the ZIP archive associated with this `File` object, then reads and returns the binary contents of the entry named `<id>` within that directory. This is typically used to bundle arbitrary supplemental data (icons, metadata blobs, language files, etc.) alongside the primary file contents.

---

## Parameters

| Name    | Type              | Description                                                                 |
|---------|-------------------|-----------------------------------------------------------------------------|
| `scope` | `QStringView`     | Logical grouping or namespace for your custom data. Corresponds to a sub‑directory under `custom/`. |
| `id`    | `const QString&`  | The filename or identifier of the resource within the `custom/<scope>` folder whose raw data you want. |

---

## Returns

| Type           | Description                                                                                 |
|----------------|---------------------------------------------------------------------------------------------|
| `QByteArray`   | The raw bytes of the requested custom data. If the scope directory or the file ID is not found, returns an empty `QByteArray`. |

---

## Errors & Debugging

| Condition                                    | Behavior                                                                                              |
|----------------------------------------------|-------------------------------------------------------------------------------------------------------|
| `d->zipFile` is null (debug builds only)     | Triggers `Q_ASSERT`, terminating the application in debug mode.                                        |
| `custom/<scope>` directory not found         | Returns an empty `QByteArray` without logging.                                                        |
| Requested file `id` not found in that folder | Emits a debug message via `qCDebug(Log)` and returns an empty `QByteArray`.                           |

> **Note:** No exceptions are thrown. Error handling is done via return values and debug assertions/logging.

---

## Examples

### Example 1: Loading a Custom Icon

```cpp
#include <QPixmap>
#include "File.h"

// Assume `file` is a valid File object with an open ZIP archive.
QStringView scope = "icons";
QString iconId   = "user_avatar.png";

QByteArray iconData = file.customData(scope, iconId);
if (!iconData.isEmpty()) {
    QPixmap avatar;
    avatar.loadFromData(iconData);
    // Use avatar in the UI...
} else {
    qWarning() << "Failed to load custom icon:" << scope << iconId;
}
```

### Example 2: Retrieving a JSON Metadata Blob

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include "File.h"

auto jsonBytes = file.customData("metadata", "version.json");
if (!jsonBytes.isEmpty()) {
    QJsonDocument doc = QJsonDocument::fromJson(jsonBytes);
    if (doc.isObject()) {
        QJsonObject obj = doc.object();
        qDebug() << "Loaded version metadata:" << obj.value("version").toString();
    } else {
        qWarning() << "JSON data is malformed or not an object.";
    }
} else {
    qWarning() << "No version metadata found in ZIP archive.";
}
```

---

## Notes

- **Dependency on KArchive**  
  Internally uses `KArchiveDirectory` (from KArchive) to navigate the ZIP archive hierarchy.
- **Performance**  
  Reading the same custom data repeatedly may re-parse/compress the data each time. Cache the returned `QByteArray` if used often.
- **Threading**  
  This method is `const` but not inherently thread‑safe if the underlying `d->zipFile` object is modified from another thread. Ensure proper synchronization.
- **Debug vs. Release**  
  - In debug builds, a missing `zipFile` pointer triggers a `Q_ASSERT`.  
  - In both debug and release builds, missing directories or files silently yield an empty `QByteArray` (with a debug log when the file ID is absent).

---

*End of `customData` method documentation.*

# customDataFileTime

# `customDataFileTime`

## Overview
Retrieves the modification timestamp of a custom data file stored inside the asset’s packaged ZIP archive. The function looks up the file located under a namespaced `custom/<scope>/` directory and returns its last modified time.

## Parameters
| Name  | Type | Description |
|-------|------|-------------|
| `scope` | `QStringView` | Namespace or category under `custom/` where the target file resides. This is appended to `custom/` to form the directory path (`custom/<scope>`). |
| `id` | `const QString &` | The name or identifier of the specific file inside the scoped directory whose timestamp is requested. |

## Returns
| Type | Description |
|------|-------------|
| `QDateTime` | The modification date/time of the requested file. Returns an invalid `QDateTime` (default-constructed) if the directory or file does not exist. |

## Exceptions / Errors
- An `Q_ASSERT` ensures that the internal ZIP archive (`d->zipFile`) is available; in release builds, this will not throw, but in debug builds it will halt execution if the archive is missing.
- If the scoped directory or file is missing inside the ZIP archive, the function logs a `qCDebug(Log)` message: `"custom data not found <scope> <id>"` and returns an invalid `QDateTime`.

## Examples

### Example 1: Check for a custom manifest
```cpp
QDateTime manifestTime = file.customDataFileTime("manifests", "level_manifest.json");
if (manifestTime.isValid()) {
    qDebug() << "Custom manifest last modified at" << manifestTime.toString(Qt::ISODate);
} else {
    qWarning() << "Manifest not present in custom data.";
}
```

### Example 2: Determine whether to reload overrides
```cpp
const QString overrideId = QStringLiteral("override_rules.dat");
QDateTime overrideTimestamp = file.customDataFileTime("overrides", overrideId);
if (overrideTimestamp > lastKnownTimestamp) {
    reloadOverrideRules(overrideId);
    lastKnownTimestamp = overrideTimestamp;
}
```

## Notes
- The function assumes the archive inside `d->zipFile` follows the structure created by `KArchiveDirectory`, with `custom/<scope>` directories containing the relevant custom data.
- The lookup uses `dynamic_cast` to ensure the entry is treated as a directory; if the entry is missing or not a directory, the function exits early.
- An invalid `QDateTime` serves as a sentinel for missing data; callers should guard against this before relying on the timestamp.

# addCustomData

## Overview
`File::addCustomData` embeds supplementary data into the current archive under a dedicated `custom/` namespace. It writes the provided byte sequence as a file entry whose path is derived from the combination of the supplied scope and identifier. The method also preserves the provided modification timestamp, enabling consumers to track when the custom entry was last updated.

## Parameters
| Name    | Type         | Description |
|---------|--------------|-------------|
| `scope`  | `QStringView` | Logical grouping or namespace for the custom data. It is used as a directory name under the `custom/` prefix. |
| `id`     | `const QString &` | Unique identifier of the custom data entry. This becomes the file name under the scoped directory. |
| `data`   | `const QByteArray &` | Payload to store. The raw byte sequence is written directly into the archive entry. |
| `mtime`  | `const QDateTime &` | Modification timestamp recorded for the created entry. Useful for tracking file time metadata. |

## Returns
This function returns nothing (`void`). Its primary effect is writing data into the archive.

## Exceptions / Errors
- An assertion (`Q_ASSERT(d->zipFile)`) ensures that the archive object (`zipFile`) is valid before attempting to write. If `d->zipFile` is null in debug builds, this assertion will fail.
- Underlying write operations can trigger errors propagated by the `ZipFile::writeFile` implementation (e.g., I/O errors, write permission issues). Callers should ensure the archive is open and writable before invoking this method.

## Examples

### Example 1: Storing User Metadata
```cpp
QByteArray metadata = QByteArray::fromStdString(R"({"user":"alice","prefs":{"theme":"dark"}})");
file->addCustomData("userSettings", "alice.json", metadata, QDateTime::currentDateTimeUtc());
```
This stores JSON metadata for user `alice` inside `custom/userSettings/alice.json`, with the current UTC time as the modification timestamp.

### Example 2: Embedding Binary Assets
```cpp
QFile binary("icon.bin");
binary.open(QIODevice::ReadOnly);
QByteArray iconData = binary.readAll();
file->addCustomData("assets", "icon", iconData, binary.fileTime(QFileDevice::FileModificationTime));
```
Reads a binary icon file and adds it to `custom/assets/icon`, preserving the source file’s modification time.

## Notes
- The path inside the archive is constructed as `custom/<scope>/<id>`. Ensure `scope` and `id` do not contain characters invalid for file paths.
- File permissions are set to `0100644`, matching typical Unix regular file permissions (read/write for owner, read for others).
- The method relies on the underlying `ZipFile` implementation, so any constraints or behaviors there (e.g., compression settings, conflict resolution) apply here.
- Because the method requires a valid `zipFile`, ensure the containing `File` object has been properly initialized and associated with an open archive before calling `addCustomData`.