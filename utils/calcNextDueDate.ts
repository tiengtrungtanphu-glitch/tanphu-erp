
export function calcNextDueDate(startDate: Date, sessions: number, schedule: "246" | "357") {
  const days = {
    "246": [1, 3, 5], // Thứ 2, Thứ 4, Thứ 6
    "357": [2, 4, 6], // Thứ 3, Thứ 5, Thứ 7
  };

  const scheduleDays = days[schedule];
  let count = 0;
  let current = new Date(startDate);

  // Vòng lặp tìm ngày học tiếp theo cho đến khi đủ số buổi
  while (count < sessions) {
    current.setDate(current.getDate() + 1);
    const day = current.getDay(); // 0: CN, 1: T2...
    if (scheduleDays.includes(day)) {
      count++;
    }
  }

  return current;
}
