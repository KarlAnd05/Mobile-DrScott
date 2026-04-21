const HOME_REMINDERS = [
  "You are worthy, exactly as you are.",
  "Believe in yourself. You're stronger than you think.",
  "You don't need to prove your value to anyone.",
  "You matter more than you realize.",
  "Be proud of how far you've come.",
  "Walk away from what hurts you.",
  "Healing is not linear. Be patient with yourself.",
  "You're doing the best you can.",
  "Every day is a fresh start.",
  "Small steps still move you forward.",
  "Speak to yourself with kindness.",
  "Treat yourself like someone you love.",
  "You deserve the same compassion you give others.",
  "Rest is not weakness. It's necessary.",
  "Take care of your mind and your heart."
];

const PUSH_REMINDERS = [
  "You are worthy.",
  "Believe in yourself.",
  "You matter.",
  "Be proud of yourself today.",
  "Walk away from what hurts.",
  "Be patient with yourself.",
  "You're doing your best.",
  "Fresh start today.",
  "Small steps matter.",
  "Be kind to yourself.",
  "Treat yourself with love.",
  "You deserve compassion.",
  "Rest is okay.",
  "Take care of yourself.",
  "You've got through hard days before.",
  "Protect your peace today."
];

const pickRandomReminder = (reminders) => {
  if (!Array.isArray(reminders) || reminders.length === 0) {
    return "";
  }

  return reminders[Math.floor(Math.random() * reminders.length)];
};

export {
  HOME_REMINDERS,
  PUSH_REMINDERS,
  pickRandomReminder
};
