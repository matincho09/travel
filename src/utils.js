// 고유 id 만들기 (항목 구분용)
export function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

// 오늘 날짜를 YYYY-MM-DD 형식으로
export function todayString() {
  return new Date().toLocaleDateString('en-CA')
}

// 날짜(YYYY-MM-DD)에 n일 더하기
export function addDays(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00`)
  d.setDate(d.getDate() + n)
  return d.toLocaleDateString('en-CA')
}

// 금액을 "12,000원" 형식으로
export function formatWon(value) {
  return `${(Number(value) || 0).toLocaleString('ko-KR')}원`
}

// 하루 일정의 경비 합계
export function sumCost(items) {
  return items.reduce((sum, item) => sum + (Number(item.cost) || 0), 0)
}
