export function playNotificationSound() {
  try {
    const audio = new Audio("/sounds/notif.mp3");
    audio.volume = 0.5;
    audio.play().catch(() => {});
  } catch (_) {}
}
