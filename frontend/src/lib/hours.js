/**
 * Genuine Asia/Kolkata (IST) open/closed status calculator.
 * Never claims open without evaluating the real local clock in Asia/Kolkata.
 */
export function getShopOpenStatus(openHour = 7, closeHour = 20, now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  })

  const parts = formatter.formatToParts(now)
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0)
  const totalMinutes = hour * 60 + minute
  const openMinutes = openHour * 60
  const closeMinutes = closeHour * 60

  const isOpen = totalMinutes >= openMinutes && totalMinutes < closeMinutes
  const displayTime = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(now)

  const fmtHour = (h) => {
    const suffix = h >= 12 ? 'PM' : 'AM'
    const h12 = h % 12 === 0 ? 12 : h % 12
    return `${h12}:00 ${suffix}`
  }

  return {
    isOpen,
    displayTime,
    label: isOpen ? 'Open Now' : 'Closed Now',
    detail: isOpen
      ? `Closes at ${fmtHour(closeHour)} IST`
      : `Opens at ${fmtHour(openHour)} IST`,
  }
}
