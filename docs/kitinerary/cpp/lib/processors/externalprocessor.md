# ExternalProcessor

```markdown
# `ExternalProcessor`

## Overview
The `ExternalProcessor` constructor initializes the processor by locating the external `kitinerary-extractor` helper binary that resides in the KF6 executable directory. On creation, it builds the expected file path using CMake’s `LIBEXECDIR_KF6`, verifies that the file exists, is a regular file, and is executable. If the extractor binary is found, the constructor stores the canonical path for further use; otherwise, it logs a critical error.

## Parameters
This constructor takes no parameters.

## Returns
This constructor does not return a value. Its sole purpose is to establish the `m_externalExtractor` member if the helper binary is found.

## Exceptions / Errors
- If the expected `kitinerary-extractor` binary does not exist, is not a regular file, or lacks execute permissions, the constructor logs a critical error message:
  ```
  Cannot find external extractor: kitinerary-extractor
  ```
  After logging, initialization stops without setting `m_externalExtractor`.

## Examples

### Example 1: Standard Initialization
```cpp
ExternalProcessor processor;
// Assuming /usr/libexec/kitinerary-extractor exists and is executable,
// processor.m_externalExtractor now points to the canonical path.
```

### Example 2: Failure Case
```cpp
ExternalProcessor processor;
// If the kitinerary-extractor binary is missing or not executable,
// a critical log entry is emitted and processor.m_externalExtractor remains empty.
```

## Notes
- The path is constructed using `CMAKE_INSTALL_FULL_LIBEXECDIR_KF6`, so deployment must ensure the extractor is installed in that location.
- `QFileInfo::canonicalFilePath()` resolves symlinks, ensuring `m_externalExtractor` references the true binary location.
- Critical logging uses `qCCritical(Log)` for visibility in system logs, which aids diagnostics during startup.
- No exception is thrown; the setup simply aborts silently (aside from the log message) if the extractor cannot be located.
```

# fi

```markdown
# fi

Constructs a `QFileInfo` object for the given file or directory path, providing access to metadata such as existence, size, permissions, and timestamps.

---

## Overview

The `fi` instance of `QFileInfo` encapsulates filesystem information for the specified `filepath`. It can be used to:

- Check if the file or directory exists  
- Retrieve the file name, absolute path, and canonical path  
- Query size, permissions, owner, and timestamps (creation, modification)  
- Determine if the path points to a file, directory, symbolic link, etc.  

This approach leverages Qt’s cross‑platform filesystem API in `QFileInfo`.

---

## Parameters

| Name     | Type                                 | Description                                                                 |
|----------|--------------------------------------|-----------------------------------------------------------------------------|
| filepath | `QString` (or any type convertible to `QString`) | The path to the file or directory. Can be absolute or relative.             |

> **Note:** Alternatively, you can pass a `QUrl` (using `QFileInfo::QFileInfo(const QUrl &url)`) or, in Qt 6.5+, a `std::filesystem::path` directly if your application uses those types.

---

## Returns

| Type        | Description                                             |
|-------------|---------------------------------------------------------|
| `QFileInfo` | An object encapsulating metadata about the given path.  |

---

## Exceptions / Errors

`QFileInfo` constructors and methods do **not** throw exceptions:

- If `filepath` points to a non‑existent location, `fi.exists()` returns `false`, and other attribute queries reflect non‑existence (e.g., `fi.isFile()` and `fi.isDir()` will both be `false`).  
- No runtime errors are thrown simply by constructing a `QFileInfo` object.

---

## Examples

### Example 1: Basic Existence Check

```cpp
#include <QCoreApplication>
#include <QFileInfo>
#include <QDebug>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);

    QString filepath = "/home/user/documents/report.pdf";
    QFileInfo fi(filepath);

    if (fi.exists()) {
        qDebug() << "File exists:" << fi.filePath();
    } else {
        qDebug() << "File does not exist:" << fi.filePath();
    }

    return 0;
}
```

### Example 2: Retrieving File Metadata

```cpp
#include <QFileInfo>
#include <QDateTime>
#include <QDebug>

void printFileInfo(const QString &path) {
    QFileInfo fi(path);

    qDebug() << "Path:           " << fi.filePath();
    qDebug() << "File Name:      " << fi.fileName();
    qDebug() << "Absolute Path:  " << fi.absoluteFilePath();
    qDebug() << "Size (bytes):   " << fi.size();
    qDebug() << "Last Modified:  " << fi.lastModified().toString();
    qDebug() << "Permissions:    " << fi.permissions();
    qDebug() << "Is Directory:   " << fi.isDir();
    qDebug() << "Is SymLink:     " << fi.isSymLink();
}

int main() {
    printFileInfo("example.txt");
    return 0;
}
```

---

## Notes

- **Caching Behavior:** `QFileInfo` caches file‑system lookups. If the file is modified after the object is constructed, call `fi.refresh()` to update its state.  
- **Symbolic Links:** Use `fi.isSymLink()` and `fi.symLinkTarget()` to handle symlinks explicitly.  
- **Performance:** For bulk directory operations, prefer `QDirIterator` and create `QFileInfo` objects only when needed to reduce overhead.  
- **Thread Safety:** `QFileInfo` is reentrant but not thread‑safe. Use distinct instances in separate threads.  
- **Path Normalization:** Qt normalizes path separators (`/` vs `\`) based on the platform. To resolve `.`/`..`, use `fi.canonicalFilePath()`.

---
*End of documentation for `fi`.*
```


# canHandleData

```markdown
# ExternalProcessor::canHandleData

```cpp
bool ExternalProcessor::canHandleData(
    const QByteArray &encodedData,
    QStringView fileName
) const;
```

---

## Overview

`canHandleData` is a utility method of the `ExternalProcessor` class that determines whether a given buffer or file name corresponds to a PDF document. Internally, it first inspects the raw byte sequence for a valid PDF signature (using `PdfDocument::maybePdf`). If that check fails, it falls back to evaluating the file extension (case‑insensitive comparison against “.pdf”).

---

## Parameters

| Name           | Type                      | Description                                                                                   |
| -------------- | ------------------------- | --------------------------------------------------------------------------------------------- |
| `encodedData`  | `const QByteArray&`       | Raw data buffer to examine for a PDF file signature (e.g., `%PDF-1.4`).                      |
| `fileName`     | `QStringView`             | Name (or path) of the file to inspect for a “.pdf” extension. The comparison is case‑insensitive. |

---

## Returns

**Type:** `bool`  
**Description:**  
Returns `true` if **either** of the following is true:

1. The byte buffer appears to be a PDF (as determined by `PdfDocument::maybePdf`), **or**  
2. The file name ends with “.pdf” (case‑insensitive).

Returns `false` if neither condition is met.

---

## Exceptions / Errors

This function is exception‑safe and does **not** throw any C++ exceptions under normal operation.

> **Note:** Any exceptions thrown by lower‑level Qt routines or `PdfDocument::maybePdf` (if it is implemented to throw) are not caught here. In the current implementation, neither Qt’s `QStringView::endsWith` nor `QLatin1StringView` throw exceptions.

---

## Examples

### 1. Detecting a PDF by signature

```cpp
#include <QByteArray>
#include <QDebug>

// Assume ExternalProcessor and PdfDocument are already included and set up.

ExternalProcessor processor;

// A typical PDF header starts with "%PDF-"
QByteArray samplePdfData = "%PDF-1.7\n%âãÏÓ\n...";

bool result = processor.canHandleData(samplePdfData, QStringView("document.dat"));
qDebug() << "PDF detected by signature? " << result; 
// Output: PDF detected by signature?  true
```

---

### 2. Detecting a PDF by file extension

```cpp
#include <QByteArray>
#include <QDebug>

ExternalProcessor processor;

QByteArray randomData = "Hello, world!";
QStringView pdfFileName = QStringView("MyReport.PDF");  // Upper‑case extension

bool result = processor.canHandleData(randomData, pdfFileName);
qDebug() << "PDF detected by extension? " << result;
// Output: PDF detected by extension?  true
```

---

### 3. Non‑PDF example

```cpp
ExternalProcessor processor;

QByteArray textData = "Just plain text...";
QStringView textFileName = QStringView("notes.txt");

bool result = processor.canHandleData(textData, textFileName);
qDebug() << "Is this a PDF? " << result;  
// Output: Is this a PDF?  false
```

---

## Notes

- **Signature Check First**: The method short‑circuits on the first successful check. If `PdfDocument::maybePdf(encodedData)` returns `true`, the file‑extension test is skipped.
- **Case‑Insensitive Extension**: Uses `QStringView::endsWith` with a `QLatin1StringView(".pdf")` and `Qt::CaseInsensitive` for fast, literal comparison.
- **Qt Version**: Requires Qt 5.10 or newer for `QStringView`. If you target earlier Qt versions, you may need to switch to `QStringRef` or plain `QString`.
- **Thread Safety**: This const method does not modify `ExternalProcessor`’s state. Assuming `PdfDocument::maybePdf` is thread‑safe, `canHandleData` can be called concurrently from multiple threads.
- **Performance**:  
  - `PdfDocument::maybePdf` typically checks only the first handful of bytes for the PDF header, so it is O(1) with respect to the buffer size.  
  - The file‑extension check is also O(1) in practice (comparing a small literal).
- **Extensibility**:  
  - If in the future you need to support other document types, consider refactoring this method (or adding overloads) to chain additional signature/extension checks.

---
```

# createNodeFromData

# `ExternalProcessor::createNodeFromData`

## Overview

Creates an `ExtractorDocumentNode` by embedding raw binary data and tagging it as a PDF. This helper function is typically used in document‐extraction pipelines where you need to wrap a byte buffer (e.g., a PDF file read from disk or network) into a node that downstream components can process.

---

## Function Signature

```cpp
ExtractorDocumentNode ExternalProcessor::createNodeFromData(const QByteArray &encodedData) const;
```

---

## Parameters

| Name           | Type                    | Description                                                                 |
| -------------- | ----------------------- | --------------------------------------------------------------------------- |
| `encodedData`  | `const QByteArray &`    | Raw binary data (byte array) representing the contents of a PDF document.   |

---

## Returns

**Type:** `ExtractorDocumentNode`  
**Description:**  
A newly created document node whose content is set to the provided byte array and whose MIME type is hard‑coded to `"application/pdf"`.

---

## Exceptions / Errors

This function does **not** throw any exceptions on its own. However, be aware of the following considerations:

- If `encodedData` is empty, the returned node will carry an empty payload. Downstream processors may treat an empty payload as invalid or simply skip it.
- The method does **not** perform deep validation of the PDF structure. If the byte buffer is not valid PDF data, downstream parsing or rendering steps may fail or yield errors.

---

## Examples

### 1. Creating a PDF Node from a File

```cpp
#include <QFile>
#include <QDebug>
#include "ExternalProcessor.h"

void createPdfNodeFromFile(const QString &filePath) {
    QFile file(filePath);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open PDF file:" << filePath;
        return;
    }

    QByteArray pdfData = file.readAll();
    ExternalProcessor processor;
    ExtractorDocumentNode node = processor.createNodeFromData(pdfData);

    // Verify content and MIME type
    qDebug() << "Node MIME type:" << node.mimeType();           // "application/pdf"
    qDebug() << "Content size (bytes):" << node.content().size();
}
```

### 2. Handling an Empty Byte Array

```cpp
#include <QDebug>
#include "ExternalProcessor.h"

void handleEmptyDataScenario() {
    QByteArray emptyData;
    ExternalProcessor processor;
    ExtractorDocumentNode emptyNode = processor.createNodeFromData(emptyData);

    if (emptyNode.content().isEmpty()) {
        qDebug() << "Warning: Created node has no content. Input data was empty.";
    }
}
```

---

## Notes

- **MIME Type Hard‑Coding**  
  The MIME type is fixed to `"application/pdf"`. If you need to handle other document types (e.g., `"application/msword"` or `"image/png"`), you will have to override or post‑process the node’s MIME type.
  
- **Performance & Copy Elision**  
  The function returns by value but relies on C++11 move semantics (and/or guaranteed copy elision) to avoid unnecessary data copies.

- **Const Correctness**  
  Marked `const` to guarantee that calling this method does not modify the internal state of `ExternalProcessor`.

- **Validation Responsibility**  
  This helper strictly wraps raw data in a node. It does **not** validate PDF conformance. Consumers of the generated `ExtractorDocumentNode` should perform any needed integrity checks or use a dedicated PDF parser.

---

*End of Documentation*

# preExtract

# `ExternalProcessor::preExtract`

## Overview
`ExternalProcessor::preExtract` prepares an `ExtractorDocumentNode` by gathering the applicable extractors from the `ExtractorEngine`, invoking an external extraction binary with the document content, and collecting the structured extraction results that the external tool emits via standard output. The method handles MIME-type considerations (e.g., PDF to plain-text conversion), passes relevant context such as extraction date and extractor list to the external process, and integrates any extractor repository search paths. The results are parsed as JSON and appended to the node so downstream processing stages can consume them.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `node` | `ExtractorDocumentNode &` | Reference to the document node whose content and metadata will be processed. The method may temporarily mutate the node’s MIME type to discover extractors (especially for PDFs) and will add the returned extraction results to the node. |
| `engine` | `const ExtractorEngine *` | Pointer to the extractor engine providing access to the extractor repository, context information, and any additional search paths required by the external extractor binary. |

## Returns
`void`

This method does not return a value. Instead, it mutates the provided `node` by adding the JSON array of results obtained from the external extractor, allowing the extraction pipeline to continue enriched with those results.

## Exceptions / Errors
- **Logging of failures**: The method leverages `qCWarning` to log issues rather than throwing exceptions.
  - If the external extractor binary fails to start within 1 second, a warning is logged: `"could not start external extractor ..."` with accompanying error information, and the method returns without altering the node.
  - If the extractor process does not finish within 15 seconds or exits with an error, a warning is logged: `"external extractor did not exit cleanly ..."`, and no results are added to the node.
- **JSON Parsing**: The method assumes the external tool emits valid JSON array output. Malformed JSON will cause `QJsonDocument::fromJson` to produce an empty or invalid `QJsonArray`, but no direct error is emitted by this method; downstream code should handle empty results accordingly.

## Examples

### Example 1: Processing a Plain Text Document
```cpp
ExtractorDocumentNode node;
node.setContent("Hello, world!");
node.setMimeType(QStringLiteral("text/plain"));
node.setContextDateTime(QDateTime::currentDateTime());

ExternalProcessor processor("/usr/bin/custom-extractor");
processor.preExtract(node, extractorEngine);
```
In this scenario, `preExtract` discovers the relevant extractors for a plain text MIME type, runs the external binary `/usr/bin/custom-extractor` with the document text, and appends the JSON extraction results to `node`.

### Example 2: Handling a PDF Node With PDF-to-Text Conversion
```cpp
ExtractorDocumentNode pdfNode;
pdfNode.setContent(loadPdfBytes("report.pdf"));
pdfNode.setMimeType(QStringLiteral("application/pdf"));
pdfNode.setContextDateTime(QDateTime::fromString("2024-05-01T12:00:00", Qt::ISODate));

processor.preExtract(pdfNode, extractorEngine);
```
For PDFs, the method temporarily switches the MIME type to `text/plain` to account for extractors that can interpret PDFs as plain text, ensuring the additional extractor discovery stage is invoked before reverting to `application/pdf` and invoking the external extractor.

## Notes
- **Extractor Discovery**: The method populates a list of extractor names by querying the `ExtractorEngine`’s `ExtractorRepository`, first for the node’s original MIME type and then again after a temporary conversion for `application/pdf`. This ensures any implicit plain-text conversion extractors are included.
- **External Process Invocation**: The external extractor binary is invoked with contextual command-line arguments:
  - `--context-date`: ISO-formatted context date/time from the node.
  - `--extractors`: Semicolon-separated list of extractor names that should process the node.
  - `--no-validation`: Signifies that the tool should not perform additional schema validation.
  - `--additional-search-path`: One argument per repository-provided search path to assist with resolving extractor resources.
- **Timeouts**: The method waits up to 1 second for process start and 15 seconds for completion. These timeouts can impact responsiveness if the external extractor is slow.
- **Content Transmission**: The node’s raw `QByteArray` content is streamed to the external process via its stdin (`QProcess::ReadWrite`), and the write channel is closed before waiting for the process to finish.
- **Output Handling**: Only the standard output channel is read for JSON data; standard error is forwarded to the calling application’s logging infrastructure via `ForwardedErrorChannel`. The extracted JSON array is appended to the node through `node.addResult(res)` and is expected to conform to the extractor schema.
- **Thread Safety**: The method assumes it is invoked in a thread-safe context relative to the `ExtractorDocumentNode` and `ExtractorEngine` instances used; no internal synchronization is performed.

This documentation should help maintainers and integrators understand how `preExtract` orchestrates external extraction, what inputs and outputs to expect, and how to handle failure cases gracefully.