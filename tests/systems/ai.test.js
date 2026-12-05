import assert from 'node:assert/strict';
import test from 'node:test';
import { difficultyProfile } from '../../src/config/aiDifficulty.js';
import { GameCore } from '../../src/core/GameCore.js';
import { AISystem } from '../../src/systems/AISystem.js';
import { PhysicsSystem } from '../../src/systems/PhysicsSystem.js';

test('difficulty profiles are distinct, with a safe default', () => {
  const easy = difficultyProfile('easy');
  const normal = difficultyProfile('normal');
  const hard = difficultyProfile('hard');
  assert.equal(difficultyProfile('unknown'), normal);
  assert.equal(difficultyProfile('medium'), normal);
  for (const key of ['reactionSeconds', 'aimError', 'deadZoneFactor']) {
    assert.ok(easy[key] > normal[key] && normal[key] > hard[key]);
  }
  assert.ok(
    easy.speedFactor < normal.speedFactor && normal.speedFactor < hard.speedFactor,
  );
});

test('AI holds its target until reaction interval elapses, then updates', () => {
  const core = new GameCore();
  const ai = new AISystem(core.config, { random: () => 0.5 });
  const snapshot = core.getSnapshot();
  snapshot.settings.difficulty = 'easy';
  snapshot.ball.y = 0;
  assert.equal(ai.createCommand(snapshot, 0).direction, -1);
  snapshot.ball.y = 400;
  assert.equal(ai.createCommand(snapshot, 0.08).direction, -1);
  assert.equal(ai.createCommand(snapshot, 0.09).direction, 1);
  ai.reset();
  snapshot.ball.y = 0;
  assert.equal(ai.createCommand(snapshot, 0).direction, -1);
});

test('aim error is bounded and generated paddle commands respect field bounds', () => {
  const core = new GameCore();
  const ai = new AISystem(core.config, { random: () => 1 });
  const snapshot = core.getSnapshot();
  snapshot.settings.difficulty = 'easy';
  snapshot.ball.y = 380;
  ai.createCommand(snapshot, 0);
  assert.equal(ai.targetY, 400);
  const physics = new PhysicsSystem(core.config);
  for (const direction of [-1, 1]) {
    const paddle = { y: 160, height: 80 };
    for (let i = 0; i < 400; i += 1) {
      physics.updateAI(paddle, { direction, speedFactor: 1.28 }, 1 / 120);
    }
    assert.equal(paddle.y, direction < 0 ? 0 : 320);
  }
});
