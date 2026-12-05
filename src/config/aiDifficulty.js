const PROFILES = Object.freeze({
  easy: Object.freeze({
    label: 'Новичок',
    speedFactor: 0.65,
    deadZoneFactor: 1.9,
    prediction: 0,
    reactionSeconds: 0.16,
    aimError: 42,
  }),
  normal: Object.freeze({
    label: 'Стандарт',
    speedFactor: 1,
    deadZoneFactor: 1,
    prediction: 0.45,
    reactionSeconds: 0.08,
    aimError: 18,
  }),
  hard: Object.freeze({
    label: 'Эксперт',
    speedFactor: 1.28,
    deadZoneFactor: 0.45,
    prediction: 1,
    reactionSeconds: 0.035,
    aimError: 6,
  }),
});

export function difficultyProfile(difficulty) {
  return Object.hasOwn(PROFILES, difficulty) ? PROFILES[difficulty] : PROFILES.normal;
}
