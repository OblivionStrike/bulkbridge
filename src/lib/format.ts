const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const paise = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export const number = (n: number) => whole.format(n)

/** Rupees, showing paise only when there are any. */
export function rupees(n: number) {
  const rounded = Math.round(n * 100) / 100
  return `₹${Number.isInteger(rounded) ? whole.format(rounded) : paise.format(rounded)}`
}

/** Per-pack prices always show paise so columns line up. */
export const unitPrice = (n: number) => `₹${paise.format(n)}`

export const formatDate = (d: string | Date) => date.format(new Date(d))

export function addDays(from: Date, days: number) {
  const d = new Date(from)
  d.setDate(d.getDate() + days)
  return d
}

/** Digits only, without a leading 0 or +91. Other lengths are kept so validation can reject them. */
export function normaliseMobile(input: string) {
  const digits = input.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1)
  return digits
}
