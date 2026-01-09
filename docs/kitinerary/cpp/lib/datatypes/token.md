# tokenType

```markdown
# `Token::tokenType`

## Overview
The `tokenType` method inspects the prefix of a textual token and determines which barcode or URI type it represents. It performs case-insensitive comparisons against a set of known prefixes and returns the corresponding `Token::TokenType` enumeration value. If no known prefix is found, the method conservatively classifies the token as `Unknown`. This function is useful for parsing user inputs, clipboard contents, or scanned strings to dispatch them to the proper processing pipeline.

## Parameters

| Name  | Type            | Description |
|-------|-----------------|-------------|
| `token` | `QStringView` | A view into the string that should be evaluated. Only the beginning of the string is examined to match known barcode or URL identifiers. Pass in any `QString`-compatible data or `QLatin1StringView` for efficiency. |

## Returns
| Type | Description |
|------|-------------|
| `Token::TokenType` | The detected token type, one of the specific barcode/URL enumerators (e.g., `QRCode`, `AztecCode`, `Code128`, etc.). If no matching prefix is found, the function returns `Unknown`. |

## Exceptions / Errors
- This method does not throw exceptions.
- It handles empty or null tokens by falling through to the `Unknown` return value, so no special error handling is required prior to calling the function.

## Examples

### Example 1: Determining a QR code token
```cpp
QStringView token("QRCODE:HelloWorld");
Token::TokenType type = Token::tokenType(token);
// type == Token::QRCode
```

### Example 2: Handling an HTTP URL
```cpp
QStringView urlToken("https://example.com");
Token::TokenType type = Token::tokenType(urlToken);
// type == Token::Url
```

### Example 3: Unknown Token Handling
```cpp
QStringView unknown("random_data");
Token::TokenType type = Token::tokenType(unknown);
// type == Token::Unknown
```

## Notes
- Prefix checks use `QLatin1StringView` literals for efficient comparison and rely on `Qt::CaseInsensitive` so token case variations are accepted (`"QRCode"`, `"qrcode"`, `"QrCoDe"` all map to `QRCode`).
- Recognized prefixes include: `"qrcode"`, `"aztec"`, `"barcode128:"`, `"datamatrix:"`, `"pdf417"`, `"code39:"`, `"ean13:"`, and `"http"`. 
- If future barcode formats must be supported, add additional `else if` branches with the new prefix and return value.

# tokenData

# `tokenData` Documentation

## Overview
`Token::tokenData` parses a token string and returns the decoded payload appropriate to the encoded barcode/QR representation. It supports several prefix markers (such as `qrcode:`, `azteccode:`, `barcode128:`, etc.) and returns either the raw substring after the prefix or a decoded `QByteArray` when binary data is encoded with Base64. When token is empty, the function ensures compatibility with Qt 6’s shallow null-check behavior by returning an empty `QVariant`.

## Parameters

| Name    | Type             | Description |
|---------|------------------|-------------|
| `token` | `const QString&` | The token string that describes the encoded data. The token may include a prefix such as `qrcode:`, `azteccode:`, `pdf417bin:`, etc., optionally followed by Base64-encoded payload for binary variants. |

## Returns
| Type     | Description |
|----------|-------------|
| `QVariant` | Returns the decoded data based on the identified prefix:<br>- For text-based tokens, returns the substring after the prefix as a `QString`.<br>- For binary tokens (with `*bin` suffix), returns the Base64-decoded data as a `QByteArray`.<br>- If the input token is empty, returns an empty `QVariant` (not a `QString`). |

## Exceptions/Errors
- The function does not throw exceptions.
- Invalid Base64 sequences in `*bin` tokens result in an invalid or empty `QByteArray`, depending on `QByteArray::fromBase64` behavior, but no exception is thrown.

## Examples

```cpp
QString token = "qrcode:https://example.com";
QVariant data = Token::tokenData(token);
// data contains QString("https://example.com")
```

```cpp
QString binToken = "pdf417bin:SGVsbG8gV29ybGQ="; // Base64 for "Hello World"
QVariant decoded = Token::tokenData(binToken);
QByteArray byteArray = decoded.toByteArray(); // "Hello World"
```

## Notes
- Prefix matching is case-insensitive (`Qt::CaseInsensitive`), so `QRCode:`, `qrcode:`, or `QRCODE:` are treated equally.
- Binary payload prefixes include `qrcodebin:`, `aztecbin:`, and `pdf417bin:`; the data following these prefixes is decoded from Base64 using `QByteArray::fromBase64`.
- The function covers common barcode formats: QR Code, Aztec Code, Code 128, DataMatrix, PDF417, EAN-13, and Code 39.
- To retain compatibility with Qt 6’s shallow null semantics, the method returns an empty `QVariant` when the input token is empty; non-empty inputs always return a valid variant containing the parsed data.