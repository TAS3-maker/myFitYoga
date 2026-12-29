export const states = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]
export const clean = value => typeof value === 'string' ? value.trim() : ''
export const formatClassTime = time => time.replace(/^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})\s*(AM|PM)$/i, '$1$3 - $2$3')
export function customerFields(input) {
  const name = clean(input?.name).replace(/\s+/g, ' ')
  const email = clean(input?.email).toLowerCase()
  const phone = clean(input?.phone).replace(/[\s()-]/g, '').replace(/^(?:\+91|91|0)(?=[6-9]\d{9}$)/, '')
  const state = clean(input?.state)
  if (name.length < 2 || name.length > 80 || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || !/^[6-9]\d{9}$/.test(phone) || !states.includes(state)) return null
  return { name, email, phone, state }
}

