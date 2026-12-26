export function answer(text: string) {
  const value = text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (
    /chest|faint|confus|passed out|blackout|breathless|breathing|breathe|saans|seene|behosh/.test(
      value,
    )
  )
    return {
      kind: "urgent",
      message:
        "Stop exercising and seek emergency help now. In India call 112.",
    };
  if (
    /pain|injur|diagnos|pregnan|postpartum|calorie|diet|starv|fasting|lose weight|hurt|dard|dizz/.test(
      value,
    )
  )
    return {
      kind: "professional",
      message:
        "Pause and seek advice from a qualified professional. I cannot assess symptoms or give medical or diet advice.",
    };
  if (value === "short session")
    return {
      kind: "short",
      message:
        "Choose 3 minutes in Adapt for one minute per move. Stop if you feel discomfort.",
    };
  if (value === "why this plan")
    return {
      kind: "plan",
      message:
        "The sample schedule uses your selected days, preferred focus, position and available equipment. Adjust these in Your week.",
    };
  if (value === "how to rest")
    return {
      kind: "rest",
      message:
        "You can pause a timer at any time or end a session. There is no need to make up missed minutes.",
    };
  return {
    kind: "unavailable",
    message:
      "I can only answer the sample questions offline. For urgent symptoms stop exercising and seek emergency help.",
  };
}
