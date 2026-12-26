export async function reminder(hour: number | null) {
  return hour === null
    ? "Reminders are off."
    : "Reminders require the native app.";
}
