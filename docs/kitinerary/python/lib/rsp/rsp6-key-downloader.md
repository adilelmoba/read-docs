# hexToBase64

```markdown
# `hexToBase64`

## Overview
`hexToBase64` converts a hexadecimal string representation into its Base64-encoded equivalent. It handles odd-length hex strings by prepending a `'0'` to ensure byte alignment, decodes the hex into raw bytes, and then encodes those bytes using Base64 encoding. This utility is useful when dealing with binary data represented as hex (e.g., hashes, binary blobs) that needs to be transmitted or stored in Base64 form.

Common use cases include:
- Converting cryptographic digests or binary IDs from hex to Base64 for APIs that require Base64 signatures.
- Translating hex files or dumps for compatibility with services that expect Base64-encoded payloads.
- Data transformation steps within encoding/decoding pipelines.

## Parameters

| Name | Type | Description | Default | Constraints |
| ---- | ---- | ----------- | ------- | ----------- |
| `s` | `str` | Hexadecimal string to convert. Can contain either uppercase or lowercase hexadecimal digits. | _Required_ | - Must consist of characters in `[0-9a-fA-F]`.<br>- Can be of odd or even length; if odd, the function prepends a `'0'` to align to full bytes. |

## Returns

- **Type:** `str`
- **Description:** The Base64-encoded representation of the input hexadecimal data.
- **Possible values:**
  - A string using the Base64 alphabet (`A–Z`, `a–z`, `0–9`, `+`, `/`) with padding `=` as defined in the Base64 specification.
  - If the input hex string is empty (`""`), this function returns an empty string.

## Raises

- `ValueError`: Raised by `bytes.fromhex()` when the input string `s` contains non-hexadecimal characters or an odd number of hex digits after padding. This error bubbles up if the input is invalid.

## Examples

```python
import base64

# Example 1: Even-length hex string
hex_input = "4d616e"
print(hexToBase64(hex_input))  # Outputs: "TWFu"
# Explanation: "4d616e" is the ASCII representation of "Man", and Base64 of "Man" is "TWFu".

# Example 2: Odd-length hex string
hex_input = "abc"  # Equivalent to "0abc"
print(hexToBase64(hex_input))  # Outputs: "Crw="
# Explanation: Padding with '0' yields bytes b'\x0a\xbc', which Base64-encodes to "Crw=".
```

## Notes

- **Implementation details:** The function relies on Python’s built-in `bytes.fromhex` to parse hex strings and `base64.b64encode` to perform Base64 encoding. It ensures byte alignment by padding single-digit hex sequences.
- **Performance:** Efficient for small to moderately sized strings. For very large hex inputs, consider streaming or chunking if memory becomes a concern since `bytes.fromhex` builds the entire byte array in memory.
- **Caveats:** The function assumes that the `base64` module has already been imported in the calling scope (`import base64`). Invalid hex input will raise a `ValueError`.

## Pseudocode
1. If the input string length is odd, prepend `'0'`.
2. Convert the (possibly padded) hex string to bytes.
3. Encode the bytes using Base64.
4. Decode the Base64 bytes into a string and return it.
```