# TerminalFinder

# `TerminalFinder`

## Overview
`TerminalFinder` is a constructor that initializes a collection of regular expressions used to identify terminal sequences within a string. It combines provided `frontAnchor` and `backAnchor` anchors with each predefined terminal pattern, ensuring that every regular expression is scoped precisely to the intended context. This setup is commonly used in parsing or syntax highlighting systems where recognized terminal tokens must be matched between known delimiters.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `frontAnchor` | `QStringView` | Prefix anchor pattern that begins each terminal regular expression. It ensures the terminal match is preceded by a known context. |
| `backAnchor` | `QStringView` | Suffix anchor pattern appended after each terminal match. It guarantees the terminal sequence is followed by a specific context. |

**Note:** The constructor combines these anchors with each pattern in `terminal_patterns`, wrapping each in a named capture group `(?<terminal>...)`.

## Returns
This is a constructor and therefore does not return a value.

## Exceptions/Errors
No explicit exceptions are thrown. However, if any `QRegularExpression` construction fails due to invalid anchor or pattern strings, Qt may log parsing errors internally or mark the regex as invalid. Clients should ensure the provided anchors are valid regex fragments.

## Examples

1. **Highlighting terminal tokens within JSON-like data**
   ```cpp
   QStringView frontAnchor = QLatin1String("^\\s*");
   QStringView backAnchor = QLatin1String("\\s*(,|$)");
   TerminalFinder finder(frontAnchor, backAnchor);
   // finder now contains regexes that can match terminal values at line start followed by a comma or end-of-line
   ```

2. **Parsing custom scripting language statements**
   ```cpp
   QStringView frontAnchor = QLatin1String("(?<=BEGIN\\s)");
   QStringView backAnchor = QLatin1String("(?=\\sEND)");
   TerminalFinder finder(frontAnchor, backAnchor);
   // Regex patterns inside finder now match only when surrounded by ‘BEGIN’ and ‘END’
   ```

## Notes
- The constructor uses a static assertion to ensure `m_patterns` and `terminal_patterns` have matching sizes, preventing out-of-bounds initialization.
- Each pattern is wrapped with `(?<terminal>...)` to provide a named capture group, simplifying extraction of the terminal content during matches.
- Anchors are concatenated using `QLatin1StringView` for efficient literal handling.
- The order of initialization follows the order of `terminal_patterns`, so any logic relying on specific indices should align with that order.

# find

```markdown
# `TerminalFinder::find`

## Overview
Scans the provided string view for the first occurrence of any terminal pattern previously registered with the `TerminalFinder` instance. When a match is found, it extracts the named capture group `"terminal"` (to compute the start and end character positions) and the named capture group `"name"` (as a `QString`), wrapping these details in a `TerminalFinder::Result`. This function enables consumers to locate terminal definitions in text while preserving their positional metadata and names.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `s` | `QStringView` | The input text to examine. This should remain valid for the duration of the call. The function only inspects this view and does not store references to it beyond the scope of the call.

## Returns
- **Type**: `TerminalFinder::Result`
- **Description**: If a pattern matches, returns a `Result` containing:
  - `start`: the starting index of the `"terminal"` capture in `s`
  - `end`: the ending index of the `"terminal"` capture in `s`
  - `name`: the string captured by the `"name"` capture group
  If no pattern matches, returns a default-constructed `Result` (typically containing zeroed indices and an empty name).

## Exceptions / Errors
- The method is exception-safe and does not throw explicitly. However, if any of the underlying regular expression operations throw (e.g., due to bad patterns), those exceptions propagate up as per Qt’s `QRegularExpression` behavior.
- The returned `Result::name` is a `QString` (not a `QStringView`) to ensure it remains valid after the temporary `QRegularExpressionMatch` goes out of scope.

## Examples

### Example 1: Basic terminal search
```cpp
TerminalFinder finder;
finder.addPattern(QRegularExpression(R"((?<terminal>terminal:\s+)(?<name>\w+))"));

QStringView document = u"start\ntype terminal: ttyUSB0\nend";
auto result = finder.find(document);

if (result) {
    qDebug() << "Terminal found from" << result.start << "to" << result.end
             << "with name" << result.name;
}
```

### Example 2: No match scenario
```cpp
TerminalFinder finder;
// assume patterns expect the word "terminal"
QStringView document = u"no terminal appeared here";
auto result = finder.find(document);

if (!result) {
    qDebug() << "No terminal definition found.";
}
```

## Notes
- The function iterates through `m_patterns`, which are `QRegularExpression` objects configured elsewhere (for example via an `addPattern` method). Each pattern is expected to define named capture groups `"terminal"` and `"name"`.
- `match.capturedStart(u"terminal")` and `match.capturedEnd(u"terminal")` measure positions in `s`, giving you precise span indices for the matched terminal token.
- The choice to store `name` as a `QString` instead of `QStringView` ensures the captured name remains valid even after the local `QRegularExpressionMatch` destructs when the function returns.