/** Minutes since midnight. The market sets up at 7:00 and packs up at 14:00. */
export const OPENS = 7 * 60;
export const CLOSES = 14 * 60;

export const formatTime = (minute: number) =>
  `${Math.floor(minute / 60)}:${String(Math.floor(minute % 60)).padStart(2, "0")}`;
