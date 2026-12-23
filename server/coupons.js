import { Setting } from './models.js'
import { findProblem } from './validate.js'

export const defaultCoupons = [{ code: 'FLAT400', discount: 400, enabled: true }]
export const couponCodePattern = /^[A-Z0-9-]{1,32}$/

export async function getCoupons() {
  const saved = await Setting.findOne({ key: 'coupons' }).lean()
  return saved?.value ?? defaultCoupons
}

export function couponProblem(coupons) {
  const problem = findProblem(defaultCoupons, coupons, 'Coupons')
  if (problem) return problem
  const codes = new Set()
  for (const { code, discount } of coupons) {
    if (!couponCodePattern.test(code) || codes.has(code)) return 'Enter unique coupon codes using 1–32 uppercase letters, digits or hyphens.'
    if (!Number.isInteger(discount) || discount < 1 || !Number.isSafeInteger(discount * 100))
      return 'Enter a positive discount in whole rupees.'
    codes.add(code)
  }
  return null
}
