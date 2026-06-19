# Integration Tests Plan

## Overview

Integration tests verify that server and client components work together correctly in real-world scenarios. These tests simulate actual multiplayer game sessions with WebSocket communication, state synchronization, and multi-player interactions.

---

## Test Scope

### In Scope ✅
- WebSocket connection lifecycle (connect, disconnect, reconnect)
- Server-client message protocol
- Multi-player state synchronization
- Game physics with multiple players
- Real-time scoreboard updates
- Avatar changes across multiple players
- Player join/leave notifications
- Star collection and respawn
- Input validation on server
- Edge cases (simultaneous actions, network delays)

### Out of Scope ❌
- End-to-end browser automation
- Network failure simulation
- Load testing with 100+ players
- Frontend visual regression
- Authentication/authorization

---

## Test Phases

### Phase 1: Connection (13 tests) ✅ IMPLEMENTED
- Single player connection with unique ID
- Multiple player connections
- Late join seeing current state
- Disconnection and cleanup
- Error handling (unknown messages, malformed data)
- Initialization with all required fields

### Phase 2: Movement (12 tests) → IN PROGRESS
- Single player movement in all directions
- Diagonal movement with speed normalization
- Multiple players moving independently
- Input validation
- Boundary clamping
- Rapid input changes

### Phase 3: Scoring (8 tests)
- Star collision detection
- Multiple players racing for star
- Simultaneous collision handling
- Score synchronization

### Phase 4: State Sync (10 tests)
- Full state broadcast every tick
- Name changes propagation
- Avatar changes propagation
- Scoreboard sorting

### Phase 5: Real-Time Consistency (8 tests)
- Position convergence across clients
- Collision consistency
- Concurrent actions
- Message order preservation

### Phase 6: Error Handling (6 tests)
- Malformed JSON
- Missing fields
- Extreme values
- Memory cleanup

---

## Architecture

### Mock Components
- **MockGameServer**: Simulates full server logic (physics, collision, state)
- **MockGameClient**: Simulates WebSocket client with message queueing
- **Fixtures**: Pre-built 1/2/3-player game states for fast test setup

### File Structure
```
__tests__/
├── server.test.js           # Unit tests
├── client.test.js           # Unit tests
├── integration/
│   ├── connection.test.js   # Phase 1 ✅
│   ├── movement.test.js     # Phase 2 (next)
│   ├── scoring.test.js      # Phase 3
│   ├── sync.test.js         # Phase 4
│   ├── realtime.test.js     # Phase 5
│   ├── errors.test.js       # Phase 6
│   └── integration.test.js  # Full E2E scenarios
└── helpers/
    ├── mockServer.js        # ✅ Complete
    ├── mockClient.js        # ✅ Complete
    └── fixtures.js          # ✅ Complete
```

---

## Running Tests

```bash
# All tests
npm test

# Only integration tests
npm test integration

# Specific phase
npm test integration/connection.test.js

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

---

## Test Statistics

| Phase | Tests | Status | Key Coverage |
|-------|-------|--------|--------------|
| 1. Connection | 13 | ✅ Done | Join/leave, init, multi-player |
| 2. Movement | 12 | 🔄 Next | Physics, input, boundaries |
| 3. Scoring | 8 | ⏳ Planned | Collision, scoring, respawn |
| 4. State Sync | 10 | ⏳ Planned | Broadcast, updates, sorting |
| 5. Real-time | 8 | ⏳ Planned | Consistency, order |
| 6. Errors | 6 | ⏳ Planned | Validation, recovery |
| **Total** | **57** | | |

---

## Implementation Timeline

- **Completed**: Phase 1 + Mock infrastructure
- **Next**: Phase 2 movement tests (12 tests, ~30 min)
- **Following**: Phase 3 scoring + Phase 4 sync (parallel, ~1 hour)
- **Final**: Phase 5 + 6 (edge cases, ~45 min)

---

## Success Criteria

✅ 57+ integration tests passing
✅ All phases covered
✅ < 10 second suite execution time
✅ 100% pass rate, no flaky tests
✅ Deterministic results (same every run)

---

## Example: Connection Test

```javascript
test("should allow 3+ players to connect simultaneously", () => {
  const { server, players } = fixtures.createThreePlayerGame();

  expect(server.getPlayers().length).toBe(3);
  expect(players[0].connected).toBe(true);
  expect(players[1].connected).toBe(true);
  expect(players[2].connected).toBe(true);
});
```

---

## Next Steps

1. ✅ Create mock helpers (MockGameServer, MockGameClient, fixtures)
2. ✅ Implement Phase 1 connection tests (13 tests)
3. → Implement Phase 2 movement tests (12 tests)
4. Implement Phase 3 scoring tests (8 tests)
5. Implement Phase 4 state sync tests (10 tests)
6. Implement Phase 5 real-time consistency tests (8 tests)
7. Implement Phase 6 error handling tests (6 tests)
8. Run full suite and verify coverage
