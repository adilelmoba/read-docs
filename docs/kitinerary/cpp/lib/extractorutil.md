# trimAirportName

```markdown
# `trimAirportName`

## Overview
`trimAirportName` is a utility function that sanitizes airport name strings by removing any trailing whitespace, hyphens, or commas. This is useful when presenting or comparing airport names that may have formatting artifacts appended at the end (e.g., `"Chicago O'Hare -"` or `"Los Angeles International, "`), ensuring a clean, normalized result for display or processing.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `in` | `QStringView` | A view into the input string containing the airport name. The function does not modify the original string but uses it to construct a trimmed `QString`. |

## Returns
`QString` — A copy of the input string with any trailing spaces, hyphens (`-`), or commas (`,` ) removed. If the input string contains no such trailing characters, the original string contents are returned unmodified.

## Exceptions/Errors
This function does not throw exceptions or report errors. It relies on Qt’s `QString` APIs, which are exception-safe under normal usage. No additional validation is performed; if the input is empty, an empty `QString` is returned.

## Examples

### Example 1: Cleaning a name with trailing punctuation
```cpp
QString airport = trimAirportName(QStringView("Denver International Airport, "));
qDebug() << airport;  // Output: "Denver International Airport"
```

### Example 2: Removing trailing hyphen and spaces
```cpp
QString airport = trimAirportName(QStringView("San Francisco International -  "));
qDebug() << airport;  // Output: "San Francisco International"
```

## Notes
- The function repeatedly examines the last character of the string and removes it if it is a space, hyphen, or comma. The loop exits as soon as the last character is none of these, so internal instances of these characters (e.g., “St. Louis – Lambert”) are preserved.
- Because the function constructs a `QString` copy via `QString::toString()` before trimming, it ensures safe, mutable storage even when the caller provides a read-only `QStringView`.
- No locale-dependent logic is applied; trimming is based solely on the specific ASCII characters and standard whitespace detection provided by `QChar::isSpace()`.

# splitAirportName

# `splitAirportName`

## Overview
`spl­­itAirportName` takes a full airport name string—potentially including terminal designators, punctuation, or hyphens—and returns a cleanly separated base airport name and an optional terminal suffix. Internally, it uses a static `TerminalFinder` (configured with the project’s terminal‑matching patterns) to locate the terminal portion, trims any trailing punctuation or whitespace from the base name, and even recurses to handle nested or repeated terminal tags.

---

## Parameters

| Name   | Type               | Description                                                                                     |
| :----- | :----------------- | :---------------------------------------------------------------------------------------------- |
| `name` | `const QString &`  | The full airport name to split. May include trailing hyphens, commas, parentheses, etc., plus terminal info (e.g. “Terminal 2”, “(T3)”). |

---

## Returns
`std::tuple<QString, QString>` — a pair consisting of:

| Element        | Type        | Description                                                                                              |
| :------------- | :---------- | :------------------------------------------------------------------------------------------------------- |
| **first**      | `QString`   | The cleaned base airport name, with trailing whitespace/hyphens/commas removed and any terminal suffix stripped out. |
| **second**     | `QString`   | The extracted terminal string (e.g. `"Terminal 5"` or `"(T3)"`). Empty if no terminal information was found. |

---

## Exceptions / Error Handling
This function does **not** throw exceptions under normal operation. It relies on Qt’s `QString`/`QStringView` APIs (which are exception‑safe) and on the project’s `TerminalFinder` utility. If no terminal pattern is matched, it simply returns the original input as the base name and an empty `QString` for the terminal.

---

## Examples

```cpp
// Example 1: Standard terminal suffix at end
auto [airport1, terminal1] = splitAirportName("Munich Airport Terminal 2");
qDebug() << airport1;   // Outputs: "Munich Airport"
qDebug() << terminal1;  // Outputs: "Terminal 2"

// Example 2: Terminal info in parentheses
auto [airport2, terminal2] = splitAirportName("Los Angeles International (T3)");
qDebug() << airport2;   // Outputs: "Los Angeles International"
qDebug() << terminal2;  // Outputs: "(T3)"

// Example 3: Nested or repeated terminal tags
auto [airport3, terminal3] = splitAirportName("XYZ - Terminal 1 Terminal 2");
qDebug() << airport3;   // Outputs: "XYZ"
qDebug() << terminal3;  // Outputs: "Terminal 2"

// Example 4: No terminal information present
auto [airport4, terminal4] = splitAirportName("John F. Kennedy International Airport");
qDebug() << airport4;   // Outputs: "John F. Kennedy International Airport"
qDebug() << terminal4;  // Outputs: ""
```

---

## Notes
- **TerminalFinder Usage**  
  A single static `TerminalFinder` instance (initialized with the project’s terminal‑matching regex or patterns) scans the input string for known terminal designators.  
- **Trimming Punctuation**  
  Before recursion, any trailing spaces, hyphens, or commas immediately preceding the detected terminal are removed via the helper function `trimAirportName`.  
- **Recursive Splitting**  
  After extracting and trimming, the function calls itself on the shorter base string to catch multiple or nested terminal tags. Recursion ends when no further terminal can be extracted or when the name no longer changes.  
- **Performance**  
  Each scan-and-trim cycle operates in O(n) time (n = length of the string). Because each recursion shortens the string (by removing a terminal segment), the overall cost remains linear in the size of the original input.  
- **Empty or Unmatched Input**  
  If the input is empty or no terminal pattern matches, the function returns `(name, QString())`—i.e., the original string and an empty terminal.  

---

*See also:*  
- [trimAirportName](#trimAirportName) for details on how trailing punctuation is removed.  
- Project‑specific documentation on `TerminalFinder` for the regex/patterns used to identify terminal designators.

# extractTerminals

```markdown
## `extractTerminals`

### Overview
`extractTerminals` ensures that `Flight` objects have explicit departure and arrival terminal information by deriving any missing terminal data from the airport names. When a `Flight` already contains a terminal, it is left untouched. If a terminal is missing, the function delegates to `splitAirportName` to parse the airport’s stored name, strips the terminal suffix from that name, updates the airport record, and fills in the appropriate terminal field on the `Flight`. This keeps the airport name clean while making terminal data available in the dedicated terminal properties.

### Parameters

| Name   | Type     | Description |
| :----- | :------- | :---------- |
| `flight` | `Flight` | The flight object that may have its departure or arrival terminals missing. The `Flight` type exposes accessors for departure/arrival airports and terminals, and allows those sub-objects to be modified. |

### Returns
`Flight` — A copy of the input `Flight` with departure and arrival terminal fields populated whenever a terminal could be parsed from the corresponding airport name. If no terminal information can be extracted, the returned `Flight` is identical to the input.

### Exceptions / Errors
This function does not throw exceptions under normal operation. It relies on Qt types (`QString`) and the helper `splitAirportName`, both of which are exception-safe. If terminal parsing fails (no recognizable terminal pattern), the airport names and terminal fields remain unchanged for that leg.

### Examples

```cpp
Flight flight = ...; // Flight with departure airport name "Berlin Brandenburg Terminal 1" and empty departure terminal.
Flight updated = ExtractorUtil::extractTerminals(flight);

// updated.departureAirport().name() -> "Berlin Brandenburg"
// updated.departureTerminal() -> "Terminal 1"
```

```cpp
Flight codeShare = ...; 
codeShare.setArrivalAirport(Airport("Los Angeles International (T3)"));
codeShare.setArrivalTerminal(QString()); // terminal missing

Flight result = ExtractorUtil::extractTerminals(codeShare);

// result.arrivalAirport().name() -> "Los Angeles International"
// result.arrivalTerminal() -> "(T3)"
// Departure fields are untouched if already populated.
```

### Notes
- The helper `splitAirportName` is responsible for identifying and separating terminal segments from airport names. It uses the shared `TerminalFinder` logic to match common terminal patterns (e.g., `Terminal 2`, `(T3)`), trims trailing punctuation, and recursively removes nested terminal tags.
- The function operates on copies of the airport objects (`auto a = flight.departureAirport()`), modifies them, and writes them back to the `Flight` before returning; it does not mutate the input `Flight` instance directly if it is passed by value.
- Terminal extraction only occurs when the terminal field is empty. Pre-existing terminal values are preserved.
- Because the function processes each airport independently and only when needed, it has minimal performance impact and avoids redundant parsing.
- This utility is useful when importing flight data from sources that embed terminal info in the airport name rather than using explicit terminal fields.
```