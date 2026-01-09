# LBlock

```markdown
# `LBlock` Class Documentation

## Overview

The `LBlock` class represents an L-shaped tetromino in a Tetris-like game. It initializes the block with a specific orientation (defined by its `cells` array) and positions it on the game grid. The block is identified by `id = 1`, and it supports rotation through its internal `cells` array, which contains four configurations (rotations) of the L-shape.

The constructor initializes the block with its four possible orientations and then immediately moves it to a starting position using the `Move(0, 3)` method, which typically positions the block at the top of the playfield.

## Parameters

None. The `LBlock` constructor has no parameters. It initializes the block with a fixed set of positions and orientation.

## Returns

None. The `LBlock` constructor does not return any value. It initializes the internal state of the block.

## Exceptions/Errors

None explicitly thrown. The constructor assumes that the `Position` class and `Move` method are correctly implemented and do not throw exceptions. If `Position` or `Move` methods are faulty, undefined behavior may occur.

## Examples

### Example 1: Creating and Positioning an LBlock

```cpp
LBlock myBlock;
// The block is initialized with id=1 and positioned at (0,3) after rotation 0
// You can now use myBlock to rotate, move, or check its cells.
```

### Example 2: Using LBlock in a Game Loop

```cpp
LBlock currentBlock;
currentBlock.Move(0, 3); // Position at top of grid

// Rotate to the second orientation
currentBlock.Rotate();

// Check current positions
for (const auto& cell : currentBlock.cells[currentBlock.rotation]) {
    std::cout << "Cell at: (" << cell.x << ", " << cell.y << ")\n";
}
```

## Notes

- **Orientation Management**: The `cells` array contains 4 configurations (rotations) of the L-shaped block. The `rotation` index (not shown in the code) is likely used to track the current orientation.
- **Initial Positioning**: The `Move(0, 3)` call suggests the block is positioned at column 3 (x=0) and row 3 (y=3) in the grid, which is typically the top of the playfield.
- **Assumptions**: The `Position` class must have `x` and `y` members, and the `Move` method must accept `(x, y)` coordinates to shift the block's position.
- **Game Logic**: This class is likely part of a larger Tetris game engine. It should be paired with a `GameBoard` or similar class to validate moves and handle collisions.
- **Rotation Behavior**: The `Rotate()` method (not shown) must update the `rotation` index and potentially reassign the `cells` array to the next configuration. This is implied by the 4-element `cells` array.

This implementation is suitable for a classic Tetris game where the L-block can be rotated and moved within a grid.
```

# JBlock

```markdown
# `JBlock` Class Documentation

## Overview

The `JBlock` class represents a "J-shaped" tetromino in a classic Tetris-style game. It is one of the seven standard tetromino shapes, characterized by its L-shaped configuration with a protruding cell on one side. The class initializes the block with four possible orientations (rotations) stored in the `cells` array, and immediately moves it to the starting position (row 0, column 3) after construction.

This class is typically used in a game engine where tetrominoes fall and rotate, and it manages the block's position and orientation during gameplay.

## Parameters

None. The constructor `JBlock()` is a default constructor with no parameters.

## Returns

None. The class does not return any value. It initializes the block's state and position.

## Exceptions/Errors

- **None explicitly thrown**. The class assumes a well-behaved environment (e.g., game engine managing position and rotation constraints). If the game logic fails to handle invalid rotations or positions, it may result in undefined behavior, but no exceptions are thrown by this class itself.

## Examples

### Example 1: Creating a JBlock and initializing its position

```cpp
JBlock jBlock;
// The block is now initialized with 4 orientations and positioned at (0, 3)
// The block can be rotated and moved as needed in the game loop
```

### Example 2: Using JBlock in a game loop with rotation

```cpp
JBlock jBlock;
// Rotate the block to orientation 1 (second configuration)
jBlock.Rotate();
// Move the block left by one column
jBlock.Move(-1, 0);
```

## Notes

- **Orientation Storage**: The `cells` array contains four configurations representing the J-block in all possible rotations (0°, 90°, 180°, 270°). Each configuration is stored as a `std::vector<Position>` with four cells.

- **Initial Position**: After construction, the block is immediately moved to position `(0, 3)` — this is likely the starting column for the J-block in the game grid, assuming a 10-column grid and the block is placed at the top-right edge of the play area.

- **Position Type**: The `Position` type is assumed to be a structure or class with `x` and `y` coordinates (e.g., `struct Position { int x, y; };`).

- **Rotation Handling**: The class likely uses a `Rotate()` method (not shown here) to cycle through the four orientations. The `Move(dx, dy)` method is used to shift the block's position.

- **Game Logic Assumption**: This class assumes that the game engine handles collision detection and grid boundaries. If the block is moved outside the playable area or into an occupied cell, the game logic should handle it — this class does not validate moves.

- **Id Field**: The `id = 2` suggests this is the second tetromino type in an enumeration (e.g., 0 = I, 1 = O, 2 = J, etc.), which may be used for identification in the game state or rendering system.

- **Performance**: The class is lightweight and designed for real-time game logic. No heavy computations are performed during initialization.

- **Extensibility**: The `cells` array can be extended or modified to support additional orientations or custom shapes, though the current implementation is standard for a J-tetromino.

This class is a foundational component in a Tetris-style game and should be used in conjunction with other tetromino classes (e.g., `IBlock`, `TBlock`, etc.) and a game state manager.
```

# IBlock

```markdown
# `IBlock` Class Documentation

## Overview

The `IBlock` class represents the "I" shaped tetromino in a tetris-like game. It is a special block that consists of four cells arranged in a straight vertical or horizontal line. The constructor initializes the block in its default orientation (horizontal) and then moves it to a specific position on the game grid for initial placement.

This block is commonly known as the "I" piece in Tetris, and it can rotate to form either a vertical or horizontal line of four cells.

## Parameters

None. The constructor does not accept any parameters.

## Returns

None. The constructor initializes the block's state and does not return a value.

## Exceptions/Errors

None. The constructor does not throw any exceptions under normal operation. However, if the underlying `Position` class or game grid system throws exceptions (e.g., invalid coordinates or out-of-bounds access), those exceptions may propagate up.

## Examples

### Example 1: Initialize and Display I-Block

```cpp
IBlock iBlock;
// The block is initialized with horizontal orientation
// and moved to position (-1, 3) for initial placement
// You can then use methods like Rotate(), Move(), or GetCells() to manipulate it
```

### Example 2: Rotate and Move the I-Block

```cpp
IBlock iBlock;
// Initial state: horizontal line at position (-1, 3)
iBlock.Rotate(); // Rotate to vertical orientation
iBlock.Move(0, 0); // Move to origin for rendering or game logic
```

## Notes

- **Initial Orientation**: The block is initialized in a horizontal orientation, with cells spanning from `(1,0)` to `(1,3)` in the `cells[0]` array.
- **Rotation**: The `IBlock` class likely supports rotation (via `Rotate()`), which will change the orientation between horizontal and vertical lines. The internal `cells` array is updated accordingly.
- **Positioning**: The `Move(-1, 3)` call at the end of the constructor positions the block for initial placement in the game grid. The coordinates are relative to the grid’s origin.
- **Cell Structure**: The block has four possible orientations, stored in the `cells` array:
  - `cells[0]`: Horizontal line (top row)
  - `cells[1]`: Vertical line (right column)
  - `cells[2]`: Horizontal line (bottom row)
  - `cells[3]`: Vertical line (left column)
- **Assumptions**: This class assumes the existence of a `Position` struct or class with `x` and `y` coordinates. It also assumes the game grid or engine supports moving and rotating blocks.

This class is typically used in a game engine or simulation where tetrominoes are rendered and manipulated.
```

# OBlock

```markdown
# `OBlock` Class Documentation

## Overview

The `OBlock` class represents the "O" (square) tetromino in a tetris-like game. This block is unique because it consists of four cells arranged in a 2x2 square, and it cannot be rotated. The constructor initializes the block with its fixed 2x2 cell layout and positions it at the top of the playfield (specifically, at row 0, column 4).

This block is typically used in games like Tetris where the "O" piece is a solid 2x2 block that moves and falls without rotation.

## Parameters

None. The constructor is default and does not accept any parameters.

## Returns

None. The constructor initializes the block's state and does not return a value.

## Exceptions/Errors

None. The constructor does not throw exceptions under normal operation. It assumes the game environment provides valid memory and coordinate space.

## Examples

### Example 1: Creating and Initializing an OBlock

```cpp
OBlock block;
// The block is now initialized with 4 cells forming a 2x2 square
// Positioned at (0, 0), (0, 1), (1, 0), (1, 1) relative to its origin
// Then moved to column 4 (i.e., offset by 4 columns to the right)
```

### Example 2: Using OBlock in a Game Loop

```cpp
OBlock currentBlock;
// Initialize the block
currentBlock.Move(0, 4); // Position it at the top of the playfield

// In the game loop, you can check if it can move down:
if (canMoveDown(currentBlock)) {
    currentBlock.Move(1, 0); // Move down one row
} else {
    // Block has landed — handle collision
    placeBlockOnGrid(currentBlock);
}
```

## Notes

- **Fixed Shape**: The `OBlock` always has a 2x2 grid of cells. It cannot be rotated, making it the only tetromino without rotational variants.
- **Initial Position**: The block is initialized with its top-left cell at `(0, 0)` and then moved to column 4, which likely corresponds to the starting position on the game grid (e.g., center or right edge of the playfield).
- **Movement**: The `Move(dx, dy)` function is assumed to be part of the class and is used to shift the block’s position. In this case, it’s called after initialization to position the block correctly.
- **Game Logic**: Since the O-block cannot rotate, game logic must handle this constraint — for example, by not allowing rotation inputs or ignoring rotation methods for this block type.
- **Memory and Performance**: No special memory management is required. The block’s cell array is small (4 elements), so it’s lightweight and suitable for real-time game logic.

This block is essential for games requiring a stable, non-rotating piece — such as classic Tetris or similar puzzle games.
```

# SBlock

```markdown
# `SBlock` Class Documentation

## Overview

The `SBlock` class represents an "S" shaped tetromino in a classic Tetris-style game. It is one of the seven standard tetromino shapes, characterized by its zigzag or "S" configuration. The class initializes the block with its four cell positions in its default orientation and then rotates it to the initial position (rotation index 3) to match the standard S-block orientation in most Tetris implementations.

The block is designed to be used in a grid-based game where each cell is represented by a `Position` object (typically with x and y coordinates). The class likely inherits from a base `Block` class that provides common functionality for tetrominoes.

## Parameters

This constructor takes no parameters. It initializes the block with:

- **`id`**: Set to `5`, which is the standard identifier for the S-block in many Tetris implementations.
- **`cells`**: An array of four `Position` arrays, each representing one of the four possible rotations of the S-block:
  - Rotation 0: `{(0,1), (0,2), (1,0), (1,1)}`
  - Rotation 1: `{(0,1), (1,1), (1,2), (2,2)}`
  - Rotation 2: `{(1,1), (1,2), (2,0), (2,1)}`
  - Rotation 3: `{(0,0), (1,0), (1,1), (2,1)}`
- **Initial Rotation**: The block is immediately rotated to index `3` using the `Move(0, 3)` method, which likely sets the current rotation state.

## Returns

This is a constructor, so it returns `void`. No value is returned — it initializes the object and sets its state.

## Exceptions/Errors

No explicit exceptions are thrown in the provided code. However, potential issues may arise if:

- The `Move` method (used to set the rotation) throws an exception (e.g., invalid rotation index).
- The `Position` class or its underlying coordinate system has invalid bounds or behavior.
- The game logic later attempts to place the block in an invalid position (e.g., off-grid or overlapping with existing blocks).

## Examples

### Example 1: Basic Initialization

```cpp
SBlock sBlock;
// sBlock is now initialized with id=5 and rotated to orientation 3
// Cells are positioned as: {(0,0), (1,0), (1,1), (2,1)}
```

### Example 2: Using in a Game Loop

```cpp
SBlock sBlock;
// Assume a game grid and a method to draw the block
for (int i = 0; i < 4; ++i) {
    Position p = sBlock.cells[sBlock.currentRotation][i];
    grid[p.y][p.x] = BLOCK_S; // Mark grid cell as occupied by S-block
}
```

## Notes

- **Rotation System**: The `Move(0, 3)` call suggests that the block uses a rotation system where `0` is the default orientation, and `3` is the final orientation. This is consistent with standard Tetris rotation systems (e.g., 90° increments).
- **Positioning**: The S-block is defined with its top-left cell at `(0,0)` in the final orientation. This is typical for Tetris implementations where the block’s origin is the top-left cell of its bounding box.
- **Implementation Assumptions**: The `Position` class is assumed to be a simple structure with `x` and `y` coordinates. The `Move` method is assumed to update the current rotation index and possibly recompute the cell positions based on the new rotation.
- **Game Logic Integration**: This class should be used in conjunction with a game engine that handles grid placement, collision detection, and rotation logic. The `cells` array should be updated dynamically as the block rotates.
- **Standard Tetromino**: The S-block is one of the seven standard tetrominoes. Its shape is fixed and cannot be altered — only rotated or moved.
```

This documentation provides a complete, accurate, and practical description of the `SBlock` class for developers integrating it into a Tetris-style game.

# TBlock

```markdown
# `TBlock` Class Documentation

## Overview

The `TBlock` class represents a "T-shaped" tetromino in a classic Tetris game. It initializes the block with a specific orientation and position, defining its four cells (squares) in a T-shape configuration. The block is initialized with an ID of `6` (commonly used to identify the T-block in Tetris), and it is immediately moved to a starting position `(0, 3)` on the grid (typically the top row, 3rd column from the left).

This class is typically used in a Tetris game engine to manage the shape, orientation, and position of the T-tetromino during gameplay.

## Parameters

None — The constructor `TBlock()` is a default constructor with no parameters.

## Returns

None — This is a constructor that initializes the block's state and does not return a value.

## Exceptions/Errors

No explicit exceptions are thrown in the provided code. However, if the underlying `Position` class or grid system throws exceptions (e.g., out-of-bounds access or invalid coordinates), those may propagate up. The code assumes valid grid operations and does not include error handling.

## Examples

### Example 1: Basic Initialization and Positioning

```cpp
TBlock tBlock;
// The T-block is now initialized with ID 6 and positioned at (0, 3)
// Its cells are set to form a T-shape in the default orientation.
```

### Example 2: Using After Game Logic

```cpp
TBlock tBlock;
// Assume game grid is initialized
// Move the block to a new position if needed
tBlock.Move(1, 2); // Move to row 1, column 2
// Now render or check collisions with the grid
```

## Notes

- **Orientation**: The T-block is initialized with four possible orientations stored in `cells[0]` to `cells[3]`. These represent the T-shape rotated in four directions (0°, 90°, 180°, 270°).
  
- **Initial Position**: The block is immediately moved to `(0, 3)` after initialization. This is likely the starting column for the T-block in a Tetris game, assuming the grid starts at `(0, 0)` and columns are indexed from left to right.

- **ID**: The block ID `6` is commonly used in Tetris to represent the T-tetromino (e.g., in the standard Tetris piece numbering system).

- **Position Class**: The `Position` class is assumed to be a simple structure or class with `x` and `y` coordinates. It is used to define the grid positions of each cell in the block.

- **Move Method**: The `Move(dx, dy)` method is assumed to be defined elsewhere in the class and is used to shift the entire block by `dx` rows and `dy` columns. The current code calls `Move(0, 3)` to position the block at the top of the grid.

- **Implementation Considerations**: This class likely belongs to a larger Tetris game system. It should be used in conjunction with a grid system, rotation logic, and collision detection to ensure valid gameplay.

- **Extensibility**: The class could be extended to support more complex behaviors such as rotation, merging with the grid, or collision detection with other blocks.
```

# ZBlock

```markdown
# `ZBlock` Class Documentation

## Overview

The `ZBlock` class represents a "Z" shaped tetromino in a tetris-like game. It is one of the seven standard tetromino shapes, identified by ID `7`. The block is initialized with four possible orientations (rotations) stored in the `cells` array, each defined as a set of `Position` objects that represent the grid coordinates of the block's cells. After initialization, the block is moved to an initial position using the `Move(0, 3)` method, which likely shifts it to start at column 3 (rightmost column in a typical 10-column grid).

This class is typically used in game logic to manage the placement, rotation, and movement of the Z-shaped tetromino during gameplay.

## Parameters

None. The `ZBlock` constructor does not accept any parameters. It initializes the block with predefined cell positions and moves it to the starting position.

## Returns

None. The `ZBlock` constructor does not return a value.

## Exceptions/Errors

No explicit exceptions are thrown in the provided code. However, the following assumptions may apply:

- If the `Position` class or `Move` method throws exceptions (e.g., out-of-bounds or invalid state), those exceptions may propagate up.
- If the game engine or underlying system enforces constraints (e.g., invalid rotation or position), those may result in runtime errors or game state invalidation.

## Examples

### Example 1: Creating and Initializing a ZBlock

```cpp
ZBlock zBlock;
// The block is now initialized with 4 orientations and positioned at column 3.
// It can be rotated or moved as needed in the game loop.
```

### Example 2: Using ZBlock in a Game Loop

```cpp
ZBlock zBlock;
// Assume a game grid with 10 columns and 20 rows
// Move block to initial position
zBlock.Move(0, 3); // Move to column 3, row 0

// Rotate the block (assuming rotation is handled by game logic)
zBlock.Rotate(); // This would switch to the next orientation in cells

// Check if the block can be placed at a new position
if (gameGrid.CanPlace(zBlock, 0, 3)) {
    gameGrid.PlaceBlock(zBlock);
}
```

## Notes

- **Orientation Management**: The `cells` array contains 4 orientations of the Z-block, which are typically used for rotation. The block can be rotated by selecting a different index in the `cells` array.
- **Positioning**: The `Move(0, 3)` call suggests that the block is initialized at row 0, column 3. This is common in tetris games where blocks start near the top of the playfield.
- **Game Logic Integration**: This class is likely part of a larger game system that manages tetrominoes. The `Position` class is assumed to represent grid coordinates, and `Move` and `Rotate` methods are expected to be part of the game’s state management.
- **ID Assignment**: The ID `7` is likely used for identification in a game state or for lookup in a tetromino factory or switch-case logic.
- **Assumed Behavior**: The `Move` method is not fully documented, but it likely adjusts the block’s position on the grid. The `Rotate` method is not shown but is implied by the 4 orientations.
- **No Memory Management**: The class appears to be value-based (no pointers or dynamic allocation), so no manual memory management is required.
- **Thread Safety**: Not addressed in the code — assume single-threaded usage unless otherwise specified.

This class is designed for use in a 2D grid-based game like Tetris, where blocks are rotated and moved by the player or game logic.
```

# LBlock

```markdown
# `LBlock` Class Documentation

## Overview

The `LBlock` class represents an "L-shaped" tetromino block commonly found in Tetris-style games. It initializes with a specific orientation of four cells arranged in an "L" shape, assigns it an ID (`1`), and then moves it to a default starting position on the game grid. This class is likely part of a larger tetromino system where different block types (I, J, L, O, S, T, Z) are instantiated and manipulated.

The block is initialized with four possible orientations stored in the `cells` array, allowing for rotation during gameplay. The `Move(0, 3)` call positions the block at the top of the grid, typically at column 3 (0-indexed), which may be a standard starting position for L-shaped blocks.

## Parameters

None. The `LBlock` constructor is default and does not accept any parameters.

## Returns

None. The constructor initializes the block's state and does not return a value.

## Exceptions/Errors

No explicit exceptions are thrown in the provided code. However, if the underlying `Position` class or grid system throws exceptions (e.g., invalid coordinates, out-of-bounds access), those may propagate up. It is assumed that the `Move` method handles positioning safely within the game grid.

## Examples

### Example 1: Creating and Initializing an LBlock

```cpp
LBlock block;
// block is now initialized with ID 1 and positioned at (0, 3)
// The cells array contains 4 orientations for rotation
```

### Example 2: Using LBlock in a Game Loop

```cpp
LBlock currentBlock;
// ... later in game logic ...
// Rotate the block to orientation 1
currentBlock.Rotate(); // Assuming Rotate() is implemented to cycle through cells

// Move the block down one row
currentBlock.Move(1, 0);
```

> **Note**: The `Rotate()` method is not shown in the provided code, but is commonly implemented in tetromino systems to cycle through the `cells` array.

## Notes

- The `LBlock` class uses a fixed ID (`1`) to identify the block type. This ID may be used for rendering, scoring, or collision detection.
- The `cells` array contains four different orientations of the L-shaped tetromino, allowing for rotation during gameplay.
- The `Move(0, 3)` call positions the block at the top of the grid, column 3 (0-indexed). This is a common default starting position for tetrominoes.
- The `Position` class is assumed to represent a 2D coordinate (row, column) on the grid.
- The block’s orientation is likely managed by a `Rotate()` method (not shown here), which cycles through the `cells` array.
- The implementation assumes that the game grid is 0-indexed and that the `Move` method handles bounds checking internally.
- This class is likely part of a larger tetromino system where blocks are instantiated, rotated, and moved based on player input or game logic.
```

This documentation provides a clear, comprehensive overview of the `LBlock` class, including its purpose, behavior, and usage patterns, while also highlighting implementation details and potential assumptions.

# JBlock

```markdown
# `JBlock` Class Documentation

## Overview

The `JBlock` class represents a "J" shaped tetromino in a tetris-like game. It initializes the block with four possible orientations, each defined by a set of cell positions. The block is constructed with an ID of `2` (standard J-block identifier) and is initially positioned at `(0, 3)` on the game grid, which typically corresponds to the top of the playfield.

This class is designed to be used within a tetris game engine where blocks can be rotated and moved. The block's orientation is managed internally, and the `Move` function is called to set the initial position.

## Parameters

None. The constructor is default and does not accept any parameters.

## Returns

None. The constructor initializes the block's state and does not return a value.

## Exceptions/Errors

No exceptions are explicitly thrown in the provided code. However, in a real-world implementation, potential errors may include:

- **Invalid Position**: If the block's initial position or any rotation causes it to go outside the game grid boundaries.
- **Memory Issues**: If the `Position` or `cells` array types are not properly defined or allocated.
- **Logic Errors**: If the `Move` function or rotation logic is not correctly implemented to handle edge cases.

These would typically be handled with exception handling or validation logic in the broader game engine.

## Examples

### Example 1: Creating and Initializing a JBlock

```cpp
JBlock jBlock;
// The block is now initialized with ID 2 and positioned at (0, 3)
// Four orientations are pre-defined in the cells array
```

### Example 2: Using JBlock in a Game Loop

```cpp
JBlock jBlock;
// Assume game grid is 10x20, and we want to place the block at the top
jBlock.Move(0, 3); // Sets initial position to (0, 3)

// In a game loop, you might rotate or move the block:
jBlock.Rotate(); // Rotates to next orientation
jBlock.Move(0, 3); // Moves to a new position if needed
```

## Notes

- **Orientation Management**: The `cells` array contains four orientations of the J-block, each stored as a `std::vector<Position>`. These orientations are standard for a J-tetromino in tetris:
  - Orientation 0: J shape pointing right
  - Orientation 1: J shape pointing down
  - Orientation 2: J shape pointing left
  - Orientation 3: J shape pointing up

- **Positioning**: The `Move(0, 3)` call positions the block at the top of the grid, which is a common starting position for new blocks in tetris games.

- **ID Assignment**: The block ID `2` is likely used for identification in a game state or collision detection system.

- **Extensibility**: This class can be extended to support additional features such as color, rotation speed, or collision detection.

- **Assumptions**: The `Position` class is assumed to be a simple structure with `x` and `y` coordinates. The `Move` function is assumed to adjust the block's position on the grid.

- **Game Logic Integration**: This class should be used in conjunction with a game engine that manages grid state, collision detection, and block rotation logic.
```

# IBlock

```markdown
# `IBlock` Class Documentation

## Overview

The `IBlock` class represents the "I" shaped tetromino in a classic Tetris game. It is a straight, four-cell block that can be oriented vertically or horizontally. The constructor initializes the block with its default vertical orientation (cells aligned in a column), and then moves it to a starting position on the game grid.

This block is commonly used in Tetris-style games and is characterized by its ability to be rotated into four distinct orientations: vertical, horizontal, and two diagonal variants.

## Parameters

None. The constructor does not accept any parameters.

## Returns

None. The constructor initializes the block's state and does not return a value.

## Exceptions/Errors

None. The constructor does not throw exceptions under normal operation. Any errors (e.g., invalid grid positions) would likely be handled by the game engine or higher-level logic, not within this constructor.

## Examples

### Example 1: Creating an IBlock and initializing it

```cpp
IBlock block;
// The block is initialized with cells in vertical orientation:
//   (1,0), (1,1), (1,2), (1,3)
// Then moved to position (-1, 3) for initial placement.
```

### Example 2: Using IBlock in a game loop

```cpp
IBlock currentBlock;
// Initialize and place block
currentBlock.Move(-1, 3); // Position at top of grid

// Later, when rotating or moving:
currentBlock.Rotate(); // Rotates to horizontal orientation
currentBlock.Move(0, 1); // Moves down one row
```

## Notes

- **Default Orientation**: The block is initialized in a vertical orientation, with cells arranged in a single column at position `(1, 0)` to `(1, 3)`.
- **Initial Position**: After initialization, the block is moved to `(-1, 3)`, which typically represents a position just above the game grid’s top edge, ready for user input or game logic to place it.
- **Rotation**: The `IBlock` class likely supports rotation (via a `Rotate()` method), which would cycle through four orientations:
  - Vertical (default)
  - Horizontal (left-to-right)
  - Vertical flipped (top-to-bottom)
  - Horizontal flipped (right-to-left)
- **Position Management**: The `Position` struct is used to represent grid coordinates. The block’s cells are stored in an array of 4 `Position` arrays, one for each orientation.
- **Game Logic Integration**: This block should be used in conjunction with a game grid and collision detection system to ensure valid placements and rotations.

This implementation assumes a grid-based game system where positions are discrete and rotations are discrete as well.
```

# OBlock

```markdown
# `OBlock` Class Documentation

## Overview

The `OBlock` class represents a special type of tetromino — specifically, the "O" block — commonly found in tetris-style games. This block is unique because it consists of a 2x2 square of cells, and it cannot be rotated. The constructor initializes the block with its fixed 2x2 cell positions and moves it to a starting position on the game grid.

## Parameters

None. The constructor is default and does not accept any parameters.

## Returns

None. The constructor initializes the block's state and does not return a value.

## Exceptions/Errors

- **None**. The constructor does not throw exceptions under normal circumstances. It assumes valid memory and grid space for initialization.

## Examples

### Example 1: Creating and Initializing an OBlock

```cpp
OBlock block;
// The block is now initialized with 4 cells forming a 2x2 square
// Positioned at (0,0), (0,1), (1,0), (1,1) and moved to (0,4)
// This is typically used to place the block at the top of the game grid.
```

### Example 2: Using OBlock in a Game Loop

```cpp
OBlock currentBlock;
// After initialization, you might use it to render or check for collisions
for (const auto& cell : currentBlock.cells) {
    renderCell(cell);
}
```

## Notes

- **Fixed Shape**: The OBlock always has a 2x2 square configuration. It cannot be rotated, which makes it unique among tetrominoes.
- **Initial Position**: The block is initialized with cells at positions `(0,0)`, `(0,1)`, `(1,0)`, and `(1,1)`, then moved to `(0, 4)` — likely indicating a starting position on the game grid (e.g., row 0, column 4).
- **Implementation Considerations**: The `Move(0, 4)` call suggests the block is being positioned for gameplay. The `Position` class likely represents grid coordinates (row, column). Ensure that the grid system supports such positioning and that the `Move` function correctly adjusts the block's offset.
- **Game Logic**: In a tetris game, the OBlock is typically the only block that cannot be rotated, so its `rotate()` method (if implemented) should be a no-op or throw an exception.
- **Memory**: Since the block is initialized with a fixed set of cells, no dynamic memory allocation is needed — it’s safe to use on the stack.
```

This documentation provides a clear, comprehensive understanding of the `OBlock` class, its behavior, and how to use it effectively in a tetris-style game.

# SBlock

```markdown
# `SBlock` Class Documentation

## Overview

The `SBlock` class represents an "S" shaped tetromino in a classic Tetris game. It is one of the seven standard tetromino shapes, characterized by two connected 2x2 blocks arranged in an "S" configuration. The class initializes the block with its four cells in a specific orientation and then rotates it to a predefined starting position (rotation index 3).

This class is typically used in a Tetris game engine to manage the shape, position, and rotation of the falling piece.

## Parameters

None. The constructor `SBlock()` is a default constructor with no parameters.

## Returns

None. The constructor initializes the block's state and does not return a value.

## Exceptions/Errors

None. The constructor does not throw exceptions under normal conditions. However, if the underlying `Position` class or game engine components have invalid state or memory issues, those may propagate as exceptions.

## Examples

### Example 1: Creating and Initializing an SBlock

```cpp
SBlock sBlock;
// The block is initialized with 4 cells in rotation 0, then rotated to rotation 3.
// The cells are now in the final S-shaped orientation for gameplay.
```

### Example 2: Using SBlock in a Game Loop

```cpp
SBlock currentBlock;
// ... game logic ...
currentBlock.Move(0, 3); // Ensure it starts in the correct rotation
// Later, you can rotate it using:
currentBlock.Rotate(); // Rotates to next orientation (e.g., 0 → 1 → 2 → 3 → 0)
```

## Notes

- **Initial State**: The block is initialized with four `Position` objects defining the cells in rotation 0. These positions are:
  - Rotation 0: `{(0,1), (0,2), (1,0), (1,1)}`
  - Rotation 1: `{(0,1), (1,1), (1,2), (2,2)}`
  - Rotation 2: `{(1,1), (1,2), (2,0), (2,1)}`
  - Rotation 3: `{(0,0), (1,0), (1,1), (2,1)}`

- **Rotation Behavior**: The `Move(0, 3)` call at the end of the constructor rotates the block to the third rotation state (index 3), which is typically the starting orientation for gameplay.

- **Implementation Assumptions**: This class assumes the existence of:
  - A `Position` class with `x` and `y` coordinates.
  - An array `cells[4]` to store the positions of the block’s cells.
  - A `Move` or `Rotate` method that modifies the block’s orientation or position.

- **Gameplay Use**: In a Tetris game, this block will be rendered and moved according to player input or game logic, and its rotation will be updated using `Rotate()` or similar methods.

- **Performance**: The constructor is lightweight and does not involve dynamic memory allocation or complex computations.

- **Thread Safety**: Not thread-safe. If used in a multi-threaded environment, external synchronization is required.

- **Extensibility**: The block’s shape is defined statically in the constructor. To support dynamic shapes or user-defined blocks, the implementation would need to be modified.

This class is part of a larger Tetris game system and should be used in conjunction with other tetromino classes (e.g., `IBlock`, `OBlock`, etc.) and game state management.
```

# TBlock

```markdown
# `TBlock` Class Documentation

## Overview

The `TBlock` class represents a "T-shaped" tetromino in a Tetris-like game. It initializes the block with a specific orientation and position, defined by four cells arranged in a T-shape. The block is initialized with a unique ID (`6`) and is immediately moved to a starting position (`x=0, y=3`) to prepare for gameplay.

This class is typically used in a tetromino-based game where blocks fall and rotate on a grid. The `TBlock` is one of the standard tetromino shapes, and its cells are stored in four possible orientations (`cells[0]` to `cells[3]`), allowing for rotation during gameplay.

## Parameters

None. The `TBlock` constructor has no parameters — it initializes the block with predefined geometry and position.

## Returns

None. The `TBlock` constructor initializes the object and does not return a value.

## Exceptions/Errors

None. The constructor does not throw any exceptions. It assumes the environment supports the required operations (e.g., `Position` class, `Move` method).

## Examples

### Example 1: Creating and Initializing a TBlock

```cpp
TBlock tBlock;
// The block is now initialized with ID 6 and positioned at (0, 3)
// Cells are set in four orientations for rotation
```

### Example 2: Using TBlock in a Game Loop

```cpp
TBlock tBlock;
// Assume a game grid or board is available
// Move the block to a new position if needed
tBlock.Move(0, 3); // Initial position
// Later, you might rotate or move it:
tBlock.Rotate(); // Rotates to next orientation (if supported)
```

## Notes

- **ID**: The block is assigned ID `6`, which is commonly used to identify the T-tetromino in Tetris implementations.
- **Cell Orientations**: The block stores four possible orientations in `cells[0]` to `cells[3]`. These are typically used for rotation logic.
- **Initial Position**: The block is immediately moved to `(0, 3)` after initialization — this is likely to position it at the top of the play area or to align it with game mechanics.
- **Position Class**: Assumes `Position(x, y)` is a struct or class with `x` and `y` coordinates.
- **Move Method**: The `Move(dx, dy)` method is assumed to adjust the block’s position by the given delta. It is called after initialization to set the starting position.
- **Rotation**: While not shown in the constructor, the block likely supports rotation via a `Rotate()` method that cycles through the four orientations stored in `cells[]`.

This implementation is suitable for a Tetris-style game where blocks are rotated and moved on a grid. Ensure that the `Position` and `Move` methods are properly implemented to avoid runtime errors.
```

# ZBlock

```markdown
# ZBlock

## Overview

The `ZBlock` class represents a "Z" shaped tetromino in a classic Tetris-style game. It is one of the seven standard tetromino shapes, identified by the ID `7`. The block is initialized with four possible orientations, each defined by a set of cell positions relative to the block's center. After initialization, the block is moved to position `(0, 3)` on the game grid, which typically corresponds to the top of the playfield.

This class is designed to be used in a game engine where tetrominoes are rendered and manipulated on a grid. It supports rotation and movement, and its internal state (position and orientation) is managed through methods like `Move()` and implicit rotation logic.

## Parameters

None. The `ZBlock` constructor does not accept any parameters. It initializes the block with predefined cell positions and sets its initial position.

## Returns

None. The constructor initializes the block's state and does not return a value.

## Exceptions/Errors

None. The constructor does not throw exceptions under normal operation. However, if the underlying game grid or position system has constraints that prevent valid placement (e.g., out-of-bounds positions), those would be handled by the game engine's collision or movement system, not by this constructor.

## Examples

### Example 1: Basic Initialization and Positioning

```cpp
ZBlock zBlock;
// After initialization, zBlock is positioned at (0, 3) and has its first orientation.
// The cells are set to:
//   {Position(0, 0), Position(0, 1), Position(1, 1), Position(1, 2)}
// This represents the "Z" shape pointing to the right.
```

### Example 2: Using ZBlock in a Game Loop

```cpp
ZBlock zBlock;
// Assume a game grid with positions (x, y) where x is column and y is row.
// Move the block down to start the game.
zBlock.Move(0, 3); // Set initial position at top of grid

// Later, when rotating or moving:
zBlock.Rotate(); // Rotates to next orientation
zBlock.Move(0, 0); // Move to bottom of grid for placement
```

## Notes

- **Orientation**: The `ZBlock` has four orientations, each stored in the `cells` array. These orientations correspond to the standard "Z" tetromino rotations in Tetris:
  - Orientation 0: Z shape pointing right
  - Orientation 1: Z shape pointing down
  - Orientation 2: Z shape pointing left
  - Orientation 3: Z shape pointing up

- **Positioning**: The `Move(0, 3)` call places the block at the top of the grid (row 3, column 0). This is typically used to initialize the block at the top of the playfield before it begins falling.

- **Implementation**: The `Position` class is assumed to represent a 2D coordinate (x, y) on the grid. The block's internal state includes its current orientation (via index into `cells`) and its position.

- **Game Integration**: This class should be used in conjunction with a game engine that handles grid collision detection, rotation logic, and rendering. The `Move()` method should be called by the game loop to update the block's position.

- **ID**: The ID `7` is used to identify this block type in the game’s block registry or state machine. This allows the game to handle different block types with specific behaviors.

- **Rotation**: Although not shown, the class likely includes a `Rotate()` method that cycles through the four orientations. The `cells` array should be updated accordingly during rotation.

- **Memory**: The `cells` array is likely a static or compile-time constant, meaning the block’s shape is fixed and cannot be altered after initialization.

- **Performance**: The block’s orientation and position are stored as simple data members, making this class lightweight and efficient for real-time game logic.
```