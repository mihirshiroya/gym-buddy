export async function reminder(hour: number | null) {
  const notifications = await import("expo-notifications");
  const id = "gym-buddy-daily";
  await notifications.cancelScheduledNotificationAsync(id);
  if (hour === null) return "Reminder off.";
  if (!Number.isInteger(hour) || hour < 8 || hour >= 21) throw Error();
  if (!(await notifications.requestPermissionsAsync()).granted)
    return "Notifications are disabled in device settings.";
  await notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title: "Gym Buddy", body: "Have a moment to check in?" },
    trigger: {
      type: notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute: 0,
    },
  });
  return "Daily reminder set for " + hour + ":00.";
}
