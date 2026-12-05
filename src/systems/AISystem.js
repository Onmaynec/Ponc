import { difficultyProfile } from '../config/aiDifficulty.js';

export class AISystem {
  constructor(config, { random = Math.random } = {}) {
    this.config = config;
    this.random = random;
    this.reset();
  }

  reset() {
    this.targetY = this.config.field.height / 2;
    this.reactionRemainingSeconds = 0;
    this.profile = null;
  }

  createCommand(snapshot, deltaSeconds = this.config.loop.fixedStepSeconds) {
    const profile = difficultyProfile(snapshot.settings?.difficulty);
    if (profile !== this.profile) {
      this.reset();
      this.profile = profile;
    }
    this.reactionRemainingSeconds = Math.max(
      0,
      this.reactionRemainingSeconds - deltaSeconds,
    );
    if (this.reactionRemainingSeconds === 0) {
      this.targetY = this.aim(snapshot, profile);
      this.reactionRemainingSeconds = profile.reactionSeconds;
    }
    const distance =
      this.targetY - (snapshot.paddles.ai.y + snapshot.paddles.ai.height / 2);
    return {
      direction:
        Math.abs(distance) <= this.config.paddle.aiDeadZone * profile.deadZoneFactor
          ? 0
          : Math.sign(distance),
      speedFactor: profile.speedFactor,
    };
  }

  aim(snapshot, profile) {
    const ball = snapshot.ball;
    let targetY = ball.y;
    if (ball.vx > 0 && profile.prediction > 0) {
      const distance = snapshot.paddles.ai.x - ball.x;
      const travelTime = distance / Math.max(ball.vx, 1);
      const height = snapshot.field.height;
      const radius = ball.radius;
      const span = height - 2 * radius;
      const unbounded = ball.y - radius + ball.vy * travelTime;
      const folded = ((unbounded % (2 * span)) + 2 * span) % (2 * span);
      const predicted = radius + (folded <= span ? folded : 2 * span - folded);
      targetY = ball.y + (predicted - ball.y) * profile.prediction;
    }
    const offset = (this.random() * 2 - 1) * profile.aimError;
    return Math.max(0, Math.min(snapshot.field.height, targetY + offset));
  }
}
