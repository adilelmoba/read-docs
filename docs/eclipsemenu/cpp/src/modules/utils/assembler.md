# add

## `add`

### Overview
The `add` function constructs the machine code bytes for an ARM64 `ADD` instruction that adds an immediate value to the contents of a source register and writes the result into a destination register. It encodes the instruction in the 4-byte little-endian format expected by the architecture, taking into account the 32-bit or 64-bit width of the target register and the ability to represent the immediate either directly or with the required shift.

### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `dst` | `Register` | Destination register where the result should be stored. Determines the width (32-bit vs 64-bit) of the operation. |
| `src` | `Register` | Source register whose value is added to the immediate. Only the lower 5 bits are used, matching the ARM64 register encoding. |
| `imm` | `uint64_t` | Immediate value to add. The helper attempts to encode it as a 12-bit value, optionally shifted left by 12 bits if the lower bits are zero. |

### Returns
`constexpr std::array<uint8_t, 4>`

An array of four bytes representing the encoded ARM64 `ADD (immediate)` instruction that performs `dst ← src + imm`.

### Exceptions / Errors
No exceptions are thrown. If the immediate does not fit into the encoding constraints (either a 12-bit value or a 12-bit value with a 12-bit left shift), the function conservatively encodes only the lower 12 bits and ignores the overflow, which may lead to incorrect semantics—this should be handled at a higher level if precise immediates are required.

### Examples
```cpp
// Example 1: Add a small immediate to a 64-bit register
auto instr = add(Register::X0, Register::X1, 42);
// Encodes: ADD X0, X1, #42
// `instr` now contains the 4 bytes of the instruction.
```

```cpp
// Example 2: Add a larger immediate that requires a shift
auto instr = add(Register::X2, Register::X3, 0x12345000);
// Encodes: ADD X2, X3, #0x12345, LSL #12
// Since the lower 12 bits are zero, the helper shifts the immediate as required.
```

### Notes
- `is_w(dst)` is assumed to determine whether the destination register is a 32-bit (`W`) or 64-bit (`X`) register; `sf` is set to 0 or 1 accordingly to select the instruction width.
- Only the lower 5 bits of `src` and `dst` are used, matching the ARM64 register encoding, so register enums should be defined with those constraints.
- The immediate is first attempted to be encoded directly as a 12-bit constant. If it is a multiple of `2^12` and the shifted value fits within 12 bits, the shift bit (`sh`) is set. Otherwise, the helper conservatively encodes just the lower 12 bits and clears `sh`, which may result in an incorrect instruction if the full immediate is required.
- The final byte concatenates the opcode (`0x91`), the register width flag (`sf`), and other fixed bits necessary for `ADD (immediate)` in the ARM64 ISA.

# ldr

# `ldr`

## Overview

The `ldr` function encodes an AArch64 floating‑point load instruction with an unsigned immediate offset.  
Depending on the destination register (`FloatRegister`), it produces either:

- **Single‑precision** (32‑bit) form: `LDR S<rt>, [X<rn>, #imm]`  
- **Double‑precision** (64‑bit) form: `LDR D<rt>, [X<rn>, #imm]`  

This function is `constexpr`, allowing the 4‑byte machine code to be generated at compile time for JIT engines, AOT assemblers, or static binary emission.

---

## Function Signature

```cpp
constexpr std::array<uint8_t, 4> ldr(
    FloatRegister rt,
    Register      rn,
    uint16_t      imm = 0
);
```

---

## Parameters

| Name   | Type            | Description                                                                                                                                                   |
|:------:|:---------------:|:--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `rt`   | `FloatRegister` | Destination floating‑point register. Determines precision: <br>• **Single** if `is_d(rt)==false` (S0–S31)<br>• **Double** if `is_d(rt)==true` (D0–D31)      |
| `rn`   | `Register`      | Base general‑purpose register (X0–X31) that holds the memory address.                                                                                         |
| `imm`  | `uint16_t`      | Byte offset from `rn`. Must be aligned to **4 bytes** for single‑precision or **8 bytes** for double‑precision, and `(imm >> scale)` must fit in 12 bits. Defaults to `0`. |

---

## Return Value

**Type:** `std::array<uint8_t, 4>`  
**Description:** Little‑endian encoding of the AArch64 `LDR{S|D} rt, [rn, #imm]` instruction.

---

## Exceptions / Errors

This function is `constexpr` and does **not** perform runtime validation or throw exceptions. Caller must ensure:

- **Alignment**: `imm` is a multiple of the data size (4 for single, 8 for double).  
- **Immediate Range**: `(imm >> scale)` ≤ 0xFFF (i.e. fits in 12 bits).  
- **Register Range**: `rt` and `rn` indices are within 0–31 (higher bits are silently truncated).

Failure to meet these constraints will result in an incorrect or truncated instruction encoding.

---

## Examples

### Example 1: Load a 32‑bit Float into S0

```cpp
// Assume FloatRegister::s0 maps to S0 and Register::x1 maps to X1
constexpr auto instr = ldr(FloatRegister::s0, Register::x1, /*imm=*/16);

// instr == { 0x00, 0x41, 0x00, 0x29 }
// Assembled instruction: LDR S0, [X1, #16]
```

### Example 2: Load a 64‑bit Double into D5

```cpp
// Assume FloatRegister::d5 maps to D5 and Register::x2 maps to X2
constexpr auto instr = ldr(FloatRegister::d5, Register::x2, /*imm=*/32);

// instr == { 0xA5, 0x42, 0x40, 0x29 }
// Assembled instruction: LDR D5, [X2, #32]
```

---

## Notes

### Scaled Immediate

ARM64 encodes the immediate offset in element‑sized units:

- **Single‑precision (32‑bit):**  
  `scale = 2` → offset / 4  
- **Double‑precision (64‑bit):**  
  `scale = 3` → offset / 8  

Internally:
```cpp
uint8_t  scale = is_d(rt) ? 3 : 2;
uint16_t imm12 = imm >> scale;  // 12‑bit scaled immediate
```

### Instruction Bit‑Field Layout

The 32‑bit instruction word is assembled from these fields:

| Bits    | Field   | Description                          |
|:-------:|:-------:|:-------------------------------------|
| 31–30   | size    | 10 = 32‑bit / 11 = 64‑bit            |
| 29–27   | 111     | Fixed “111” bits for this encoding   |
| 26–24   | opc     | 01 = LDR                             |
| 23–22   | 00      | Unsigned offset addressing mode      |
| 21–10   | imm12   | Scaled immediate (offset >> scale)   |
| 9–5     | rn      | Base register (low 5 bits)           |
| 4–0     | rt      | Target register (low 5 bits)         |

### Byte Assembly (Little‑Endian)

```cpp
return {
  uint8_t(rt_bits        | ((rn_bits & 0b111) << 5)),
  uint8_t((rn_bits >> 3) | ((imm12 & 0b01111111) << 2)),
  uint8_t(0b01000000     | ((imm12 >> 7) & 0b00011111)),
  uint8_t((size << 6)    | 0b111000 | (opc << 2) | 0b1)
};
```

### Usage Context

- **`constexpr`**: Allows compile‑time emission of machine‐code bytes for JIT/AOT or embedding in static arrays.  
- **No External Dependencies**: Only `<array>` and `<cstdint>` are required.  
- **Error Handling**: None at runtime—this is a low‑level code‐generation primitive.

---

_End of documentation for `ldr`._

# ldr

```markdown
# `ldr`

## Overview
`ldr` assembles a single ARM64 load instruction (`LDR`) that loads a register from memory using an unsigned immediate offset. It supports both 32-bit (`W`) and 64-bit (`X`) destination registers and encodes the instruction into the corresponding 32-bit machine code payload, broken out as a `std::array<uint8_t, 4>` in little-endian byte order.

This utility is primarily intended for low-level code generation contexts where emitting raw instruction bytes is required, such as in JIT compilers, binary patching, or embedded systems tooling.

---

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `Register rt` | `Register` | Destination register for the load. The register width (32-bit `W` or 64-bit `X`) is inferred via `is_w(rt)`. |
| `Register rn` | `Register` | Base register used to compute the memory address from which to load. Only the lower 5 bits are encoded. |
| `uint16_t imm` | `uint16_t` (optional) | Byte offset from the base register. An unsigned immediate. The value is divided by the access size (4 for `W`, 8 for `X`) and must fit within the scaled 12-bit immediate field. Defaults to `0`. |

---

## Returns
- **Type:** `constexpr std::array<uint8_t, 4>`
- **Description:** Four bytes representing the encoded ARM64 `LDR` instruction using an unsigned scaled immediate offset, ready to be emitted into memory in little-endian form.

---

## Exceptions/Errors
- The function does **not** perform explicit error handling or validation. Misuse (for example, passing an immediate that is not aligned to the access size or exceeds the scaled immediate range) may result in an incorrect instruction encoding. The caller is responsible for ensuring:
  - `imm` is aligned to 4 bytes if `rt` is a `W` register, or 8 bytes if `rt` is an `X` register.
  - The scaled immediate value fits within a 12-bit unsigned field (`imm >> scale < 4096`).

---

## Examples

### Example 1: Load into a 32-bit register
```cpp
// Load from address [X0] into W1 with no offset.
auto bytes = ldr(W1, X0);
```
This emits a 32-bit `LDR` that reads a 32-bit value from the address stored in `X0` into the `W1` register.

### Example 2: Load into a 64-bit register with an offset
```cpp
// Load a 64-bit value from [X2, #16] into X5.
// Since X registers use an 8-byte scale, the immediate is divided by 8 internally.
auto bytes = ldr(X5, X2, 16);
```
This produces the instruction encoding that loads from the address `X2 + 16` (which becomes the scaled immediate `16 / 8 = 2`).

---

## Notes
- The encoding differentiates between 32-bit and 64-bit loads by setting `size` and `scale` appropriately (`size = 0b10` and `scale = 2` for `W`, `size = 0b11` and `scale = 3` for `X`).
- The lower 5 bits of both `rt` and `rn` are used; the function masks the register inputs accordingly.
- The scaled immediate is split across multiple fields and packed according to the ARM64 base+unsigned imm encoding (`imm12` spanning bits from the second and third bytes).
- The returned array is ordered for direct writing to memory on little-endian architectures, matching typical instruction stream layout.

---

This documentation should provide a comprehensive understanding of how to use `ldr` for encoding ARM64 load instructions programmatically.

# mov_double

```markdown
# `mov_double`

## Overview
`mov_double` constructs the machine code sequence needed to materialize a 64-bit floating-point immediate (an IEEE-754 double) inside an AArch64 general-purpose register. Since ARM64 does not support directly encoding arbitrary double constants in a single instruction, this helper builds the double bit-pattern by emitting three data-move instructions (`MOVZ` followed by two `MOVK`s), each targeting a different 16-bit segment of the destination register. The result is a 12-byte little-endian sequence that can be written into a code buffer or instruction stream for Just-In-Time compilation or binary emission.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `dst` | `Register` | Destination general-purpose register (`X0`–`X30`). Because doubles occupy 64 bits, the helper assumes a 64-bit register; the helper relies on `movz`/`movk` to set the `sf` bit accordingly. |
| `imm` | `double` | The floating-point immediate whose raw bit pattern will be loaded into `dst`. The bits are reinterpreted (without conversion) and spread across three instructions. |

## Returns
- **Type**: `std::array<uint8_t, 12>`
- **Description**: Little-endian bytes for `MOVZ`/`MOVK`/`MOVK` that materialize the provided double bit pattern in `dst`. The first four bytes correspond to the `MOVZ` instruction (bits `[15:0]`), followed by two `MOVK` instructions filling bits `[31:16]` and `[47:32]`, and finally the last `MOVK` for bits `[63:48]`.

## Exceptions/Errors
This helper is `[[nodiscard]] inline` and does not throw exceptions. It also performs no runtime validation: passing a non-64-bit register (e.g., a `W` register) or relying on undefined register encodings yields incorrect code, but no diagnostics are emitted. Ensure the target register is 64 bits wide and valid for AArch64.

## Examples

### Example 1: Encode `3.141592653589793` into `X0`
```cpp
auto bytes = mov_double(Register::X0, 3.141592653589793);
// `bytes` now holds the 12-byte sequence that loads the IEEE-754 bit pattern
// for π into X0 using MOVZ/MOVK instructions.
```

### Example 2: Emit code for `-0.0` into `X1`
```cpp
auto neg_zero = -0.0;
auto encoding = mov_double(Register::X1, neg_zero);
// Encodes the canonical negative zero by traversing the bit pattern through
// MOVZ (lower 16 bits) and MOVK (upper halves).
```

## Notes
- The implementation directly reinterprets the double’s memory representation (`reinterpret_cast<uint64_t*>(&imm)`), so no floating-point conversion occurs: the emitted bits match the IEEE-754 layout exactly.
- The helper relies on the previously documented `movz` and `movk` helpers to encode each 16-bit chunk of the 64-bit value. These helpers produce 4-byte instruction encodings in little-endian order; concatenating three of them yields the 12-byte sequence returned here.
- Because the helper always emits three instructions, it can be used in contexts where the double constant is not known until runtime, as long as there is space to store 12 bytes in the generated code stream.
- This function is suitable for use in assemblers, JIT engines, or any low-level code-emission pipeline targeting AArch64 that needs to embed double constants directly into register values.
```

# mov_float

# `mov_float`

## Overview
`mov_float` assembles the machine code bytes needed to load a 32-bit floating-point immediate directly into a register. It does so by treating the IEEE 754 bit pattern of the provided `float` value as an unsigned 32-bit quantity and emitting two AArch64 wide move instructions (`MOVZ` + `MOVK`) to load the lower and upper 16-bit halves of that pattern into the destination register. The helper returns the combined 8-byte encoding in little-endian order, ready to be copied into a code buffer.

This helper is useful when constructing JIT-generated code or an assembler backend that needs to initialize a register with a constant float value without touching memory.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `dst` | `Register` | Destination register (`W0`–`W30` or `X0`–`X30`). Because only 32 bits of data are written, it is most commonly used with 32-bit `W` registers, but the helper works with 64-bit `X` registers as well (the upper bits remain zero after this sequence). |
| `imm` | `float` | Floating-point immediate value. The IEEE 754 bit pattern of this value is emitted directly into the register via two move instructions. |

## Returns
- **Type**: `[[nodiscard]] inline std::array<uint8_t, 8>`
- **Description**: An 8-byte array representing the assembled instructions (`MOVZ` + `MOVK`) that load the 32-bit float immediate into `dst`. The first four bytes encode the `MOVZ` instruction for the low half, and the next four bytes encode the `MOVK` instruction (shifted by 16) for the high half.

## Exceptions/Errors
This function performs no runtime validation and does not throw exceptions. However, callers should be aware that:

- The behavior assumes a little-endian target. The byte extraction relies on reading the float's raw bytes directly, which is meaningful only on little-endian platforms.
- The resulting register content is the raw bit pattern of the float; interpreting it as a floating-point value later is up to the user.
- Using registers that expect 64-bit semantics (`X` registers) will zero-extend the 32-bit pattern without affecting the upper bits beyond the encoded value.

## Examples

### Example 1: Load `1.5f` into `W0`
```cpp
auto encoding = mov_float(Register::W0, 1.5f);
// encoding now contains 8 bytes: [MOVZ W0, #0xXXXX] followed by [MOVK W0, #0xYYYY, LSL #16]
// Write the bytes into an executable buffer to emit the instruction sequence.
```

### Example 2: Encode `-3.25f` for `W1` and append to a stream
```cpp
auto bytes = mov_float(Register::W1, -3.25f);
buffer.insert(buffer.end(), bytes.begin(), bytes.end());
// Later, executing the buffer will load the IEEE 754 bit pattern of -3.25 into W1.
```

## Notes
- The helper relies on `movz` to write the lower 16 bits and `movk` with a 16-bit shift to overlay the upper half, effectively writing all 32 bits of the float.
- Because the helper only handles 32-bit immediates, it does not emit a third `MOVK` for bits 32–47; thus, it only works for values that fit within 32 bits (single-precision floats).
- Machine code is returned in little-endian order, matching how instructions are stored in memory on AArch64 systems.
- This function is marked `[[nodiscard]] inline`, encouraging the caller to use the returned encoding immediately for emission, and allowing the compiler to optimize away redundant copies.
- As the helper merely reinterprets the bit pattern of `float`, it avoids any floating-point constant pool access, making it useful for low-level code generation where speed and position independence matter.

# movk

# `movk`

## Overview
`movk` constructs the machine code encoding for the ARM64 `MOVK` instruction, which writes an immediate value to a register while keeping the existing contents of other bit fields. This helper is useful when emitting instructions manually (e.g., in a JIT compiler or assembler). The function computes a 32-bit instruction as an array of four bytes.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `dst` | `Register` | The destination register. The helper assumes a contiguous encoding of the 31 registers, and `is_w(dst)` determines whether the instruction operates on a 32-bit or 64-bit register. |
| `imm` | `uint16_t` | A 16-bit immediate value to write into the register. Only the lower 16 bits are used; higher bits are truncated. |
| `shift` | `uint8_t` | A shift amount, in bits, that must be a multiple of 16 (i.e., `0`, `16`, `32`, or `48`). This determines which 16-bit half-word of the register is updated. |

## Returns
**Type:** `std::array<uint8_t, 4>`  
A 4-byte encoding of the ARM64 `MOVK` instruction. The array is arranged with the least significant byte first, matching the instruction stream layout expected by most binary emitters.

## Exceptions/Errors
This `constexpr` helper does not throw exceptions. However, it assumes that:
- `imm` fits within 16 bits.
- `shift` is a multiple of 16; passing other values yields an invalid encoding.
- The `Register` type and `is_w` helper provide valid, consistent register numbering.

Invalid usage (e.g., unsupported `shift` values or out-of-range registers) may result in unpredictable machine code.

## Examples

### Example 1: Load a 16-bit Immediate into the Low Half of a 64-bit Register
```cpp
auto instruction = movk(Register::x0, 0x1234, 0);
// Emits the MOVK instruction that writes 0x1234 into bits [15:0] of x0.
```
This emits a `MOVK` encoding for `x0`, targeting the least-significant half-word.

### Example 2: Update the Middle Half-Word of a 32-bit Register
```cpp
auto instruction = movk(Register::w1, 0xABCD, 32);
// Writes 0xABCD to bits [47:32] of w1 (effectively the second 16-bit chunk).
```
The helper automatically sets the `sf` flag to indicate a 32-bit operation because `w1` is a 32-bit register. Only the specified 16-bit chunk is updated; other bits remain intact.

## Notes
- The function sets the `sf` bit based on whether the destination register is 32-bit (`w` register) or 64-bit (`x` register).
- The `hw` field is derived from `shift / 16` and positions the immediate in the correct half-word.
- The encoding follows the ARM64 `MOVK` format:
  - Byte 0: opcode bits including the destination register.
  - Byte 1: low bits of the immediate.
  - Byte 2: high bits of the immediate and half-word selector.
  - Byte 3: `sf` flag and fixed opcode bits.
- Because the function is `constexpr`, it can be evaluated at compile time, enabling use in constant expression contexts, such as static instruction tables.
- No validation is performed for `imm` or `shift`, so callers must ensure those arguments are in range.

# movz

# `movz`

## Overview
`movz` assembles the ARM64 *MOVZ* (Move Wide with Zero) instruction encoding for a given destination register, immediate value, and optional shift. It produces the 32-bit little-endian machine code that moves a 16-bit immediate into a register while zeroing the remaining bits. The function is `constexpr`, so the resulting encoding can be computed at compile time.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `dst` | `Register` | The destination register into which the zero-extended immediate is written. The register encoding is assumed to be contained in the lower five bits of this value. |
| `imm` | `uint16_t` | The 16-bit immediate value to insert into the destination register. |
| `shift` | `uint8_t` (default `0`) | Amount to left-shift the immediate before inserting. Valid values are multiples of 16 (0, 16, 32, 48), corresponding to the `hw` field in the encoding. |

## Returns
- **Type:** `constexpr std::array<uint8_t, 4>`
- **Description:** The 4-byte little-endian encoding of the ARM64 `MOVZ` instruction with the provided operands.

## Exceptions/Errors
- This function does not throw exceptions or signal errors.
- **Note:** The caller must ensure `shift` is one of the allowed multiples of 16 (typically `0`, `16`, `32`, or `48`); otherwise the generated encoding will be invalid or unintended.

## Examples

```cpp
// Encode MOVZ X0, #0x1234
constexpr auto encoding = movz(Register::X0, 0x1234);
// encoding now contains the 4 bytes representing MOVZ X0, #0x1234
```

```cpp
// Encode MOVZ W1, #0xABCD shifted left by 16 bits (hw = 1)
constexpr auto encoding = movz(Register::W1, 0xABCD, 16);
// This produces MOVZ W1, #0xABCD, LSL #16
```

## Notes
- The function determines the register width (`sf`) via `is_w(dst)` (assumed elsewhere in the codebase), so it can emit either 32-bit (`sf = 0`) or 64-bit (`sf = 1`) variants.
- The shift amount is converted into the `hw` field by dividing by 16; this field occupies bits 21:21 of the instruction. Providing a non-multiple of 16 renders an incorrect encoding.
- The opcode bits (`0b1010010`) correspond to the fixed portion of the `MOVZ` encoding.
- Because the function directly maps the fields into the instruction bytes, it assumes the register and immediate values are already validated and appropriately masked.