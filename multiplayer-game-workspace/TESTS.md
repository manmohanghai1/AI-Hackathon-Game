# Unit Tests

## Setup

Install test dependencies:
```bash
npm install --save-dev jest @babel/preset-env babel-jest
```

## Running Tests

```bash
npm test              # Run all tests once
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate coverage report
```

## Test Suites

### Server Tests (`__tests__/server.test.js`)
- **Physics & Collision**: Movement, bounds, collision detection
- **Star Collection**: Collision detection, scoring
- **Serialization**: Player data formatting
- **Input Validation**: Name and avatar validation
- **Random Spawning**: Food and player spawn bounds, color/avatar distribution
- **Game Constants**: Valid parameter ranges

### Client Tests (`__tests__/client.test.js`)
- **Input Handling**: Keyboard input (WASD, arrows), diagonal movement, key release
- **State Management**: Player initialization, state updates, avatar changes, sorting
- **Message Protocol**: Input, set-name, set-avatar, init message format
- **Avatar Selection**: Validation, button state
- **Canvas Rendering**: Label positioning, dimensions
- **Scoreboard**: Score display, "you" indicator

## Coverage

Target coverage: 80%+ of game logic
- Physics calculations (movement, collision)
- Input handling and validation
- State synchronization
- Message protocol

## Example Test Run

```
PASS  __tests__/server.test.js
  Game Server - Physics & Collision
    clamp function
      ✓ should clamp value between min and max (2 ms)
    Player Movement
      ✓ should move player right when input.right is true
      ✓ should move player diagonally with normalized speed
      ✓ should confine player to arena bounds
    ... (more tests)

PASS  __tests__/client.test.js
  Game Client - Input & State
    Keyboard Input Handling
      ✓ should set up/down movement on W/ArrowUp
    ... (more tests)

Test Suites: 2 passed, 2 total
Tests:       48 passed, 48 total
```

## Adding New Tests

1. Create test files in `__tests__/` directory
2. Use `.test.js` file extension
3. Follow Jest conventions:
   ```javascript
   describe('Feature', () => {
     test('should do something', () => {
       // test code
     });
   });
   ```

## Test Utilities

Common patterns used:
- `expect(value).toBe(expected)` - Strict equality
- `expect(value).toEqual(expected)` - Deep equality
- `expect(value).toBeCloseTo(expected, precision)` - Floating point comparison
- `expect(value).toBeGreaterThan(threshold)` - Range checks
- `expect(array).toContain(element)` - Array membership
