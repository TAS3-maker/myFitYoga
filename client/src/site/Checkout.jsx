import { useEffect, useRef, useState } from 'react'
import Loading from '../Loading'
import { formatClassTime, states } from '../../../server/payment-validation.js'
import { rememberMetaPurchase, trackMeta } from './meta-pixel'

let loading
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve()
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const failed = () => { clearTimeout(timer); script.remove(); reject(new Error('Checkout could not load. Please retry.')) }
    const timer = setTimeout(failed, 15000)
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => { clearTimeout(timer); if (window.Razorpay) resolve(); else failed() }
    script.onerror = failed
    document.head.appendChild(script)
  }).catch(error => { loading = undefined; throw error })
  return loading
}
async function post(path, body) {
  const response = await fetch('/api/checkout/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(25000),
  })
  if (response.status === 204) return {}
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'Please retry.')
  return data
}
export default function Checkout({ plan: fixedPlan, batches: fixedBatches, close, groups, payLabel }) {
  const standalone = Boolean(groups)
  const [keyword, setKeyword] = useState('')
  const group = groups?.find(item => item.choices.some(choice => choice.keyword === keyword))
  const selection = group?.choices.find(choice => choice.keyword === keyword)
  const plan = standalone ? selection?.plan : fixedPlan
  const batches = standalone ? selection?.batches : fixedBatches
  const couponEligible = standalone ? selection?.couponEligible : Boolean(batches && Number.isSafeInteger(plan.months) && plan.months > 0)
  const dialog = useRef(null)
  const form = useRef(null)
  const draft = useRef({})
  const lock = useRef(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [complete, setComplete] = useState(false)
  const [pending, setPending] = useState(false)
  const [canCheck, setCanCheck] = useState(false)
  const [checkingPayment, setCheckingPayment] = useState(false)
  const [coupon, setCoupon] = useState(null)
  const [applyingCoupon, setApplyingCoupon] = useState(false)
  const baseAmount = plan ? Math.round(plan.price * 100) : 0
  const payable = coupon?.amount ?? baseAmount
  const slug = standalone ? selection?.page ?? group?.page : window.location.pathname.replace(/^\/|\/$/g, '')
  const storageKey = plan ? 'checkout:' + slug + ':' + plan.planId : null
  useEffect(() => {
    if (!groups) return
    const linkedKeyword = new URLSearchParams(window.location.search).get('plan')
    let requested = linkedKeyword
    try {
      requested ??= sessionStorage.getItem('checkout:selected-plan')
    } catch { /* optional browser storage */ }
    if (groups.some(group => group.choices.some(choice => choice.keyword === requested))) setKeyword(requested)
  }, [groups])
  useEffect(() => {
    if (dialog.current && !dialog.current.open) {
      dialog.current.showModal()
      trackMeta('InitiateCheckout')
    }
    draft.current = {}
    if (!storageKey) return
    try { draft.current = JSON.parse(sessionStorage.getItem(storageKey)) || {} } catch { /* optional browser storage */ }
    setCanCheck(Boolean(draft.current.intent))
    for (const [key, value] of Object.entries(draft.current.customer || {})) {
      if (form.current.elements[key]) form.current.elements[key].value = value
    }
    if (form.current.elements.classTime) form.current.elements.classTime.value = draft.current.classTime ?? ''
    if (form.current.elements.couponCode) form.current.elements.couponCode.value = draft.current.couponCode ?? ''
    if (draft.current.payment || draft.current.awaitingCapture) {
      setPending(true)
      setMessage('Check the existing payment before paying again.')
    }
  }, [storageKey])
  function selectPlan(event) {
    const selected = event.target.value
    setKeyword(selected)
    try { sessionStorage.setItem('checkout:selected-plan', selected) } catch { /* optional browser storage */ }
    setCoupon(null)
    setMessage('')
    setErrors({})
    setCanCheck(false)
  }
  function save(value) {
    draft.current = value
    try { sessionStorage.setItem(storageKey, JSON.stringify(value)) } catch { /* retain in memory */ }
  }
  function release() { lock.current = false; setBusy(false) }
  async function applyCoupon() {
    if (lock.current) return
    const { couponCode, classTime } = form.current.elements
    const code = couponCode.value.trim().toUpperCase()
    if (!code) { setMessage('Enter a coupon code.'); couponCode.focus(); return }
    if (!classTime.value) { setMessage('Select a class time before applying a coupon.'); classTime.focus(); return }
    lock.current = true
    setApplyingCoupon(true)
    setBusy(true)
    setCoupon(null)
    setMessage('')
    try {
      const quote = await post('quote', { page: slug, planId: plan.planId, classTime: classTime.value, couponCode: code })
      if (quote.baseAmount !== baseAmount) throw new Error('The CMS price has changed. Refresh the page before paying.')
      setCoupon(quote)
      setMessage(`Coupon applied. You save ₹${((quote.baseAmount - quote.amount) / 100).toLocaleString('en-IN')}.`)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setApplyingCoupon(false)
      release()
    }
  }
  function finishPayment(paymentId) {
    if (paymentId) rememberMetaPurchase(paymentId, draft.current.intent)
    setComplete(true)
    setMessage('Payment confirmed.')
    save({})
    release()
    if (paymentId) {
      window.location.assign('/thank-you?' + new URLSearchParams({ payment_id: paymentId }))
    }
  }
  async function verify(value) {
    try {
      const result = await post('verify', { intent: value.intent, ...value.payment })
      if (result.status === 'PAID') {
        finishPayment(result.payment_id)
      } else if (result.status === 'FAILED') {
        save({ ...value, payment: undefined })
        setPending(false); setMessage('Payment failed. Your details are saved and you can retry.')
      } else { setPending(true); setMessage('Payment confirmation is pending. Check again before making another payment.') }
    } catch { setPending(true); setMessage('Confirmation is unavailable. Keep your reference ' + value.payment.razorpay_payment_id + ' and check again.') }
    finally { release() }
  }
  async function checkPayment() {
    const value = draft.current
    if (lock.current || complete || !value.intent) return
    lock.current = true
    setBusy(true)
    setCheckingPayment(true)
    setMessage('')
    try {
      const result = await post('status', { intent: value.intent })
      if (result.status === 'PAID') {
        finishPayment(result.payment_id)
      } else if (result.status === 'AUTHORIZED') {
        save({ ...value, awaitingCapture: true })
        setPending(true)
        setMessage('Razorpay authorised this payment. It is waiting to be captured. Check again before paying.')
      } else if (result.status === 'FAILED') {
        save({ ...value, payment: undefined, awaitingCapture: undefined })
        setPending(false)
        setMessage('Razorpay reports that this payment failed. If your account was debited, check the transaction in Razorpay before paying again.')
      } else {
        setMessage('Razorpay has not confirmed a payment for this order yet. If you were debited, check again before paying.')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setCheckingPayment(false)
      release()
    }
  }
  async function submit(event) {
    event.preventDefault()
    if (lock.current || complete || pending || !plan) return
    if (draft.current.payment) { lock.current = true; setBusy(true); return verify(draft.current) }
    const fields = Object.fromEntries(new FormData(form.current))
    const { classTime = 'Self-paced', couponCode = '', ...customer } = fields
    if (couponCode.trim() && !coupon) {
      setMessage('Apply the coupon or clear the code before paying.')
      form.current.elements.couponCode.focus()
      return
    }
    customer.name = customer.name.trim()
    customer.email = customer.email.trim().toLowerCase()
    customer.phone = customer.phone.replace(/[\s()-]/g, '').replace(/^(?:\+91|91|0)(?=[6-9]\d{9}$)/, '')
    const invalid = {}
    if (customer.name.length < 2) invalid.name = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) invalid.email = 'Enter a valid email address.'
    if (!/^[6-9]\d{9}$/.test(customer.phone)) invalid.phone = 'Enter a valid 10-digit Indian WhatsApp number.'
    if (!states.includes(customer.state)) invalid.state = 'Select your state.'
    if (batches && !batches.some(batch => batch.time === classTime)) invalid.classTime = 'Select an available class time.'
    setErrors(invalid)
    if (Object.keys(invalid).length) return form.current.elements[Object.keys(invalid)[0]].focus()
    lock.current = true; setBusy(true); setMessage('')
    const previous = draft.current
    const intent = previous.intent && previous.price === plan.price && previous.classTime === classTime &&
      previous.couponCode === coupon?.code && (previous.amount ?? baseAmount) === payable &&
      JSON.stringify(previous.customer) === JSON.stringify(customer) ? previous.intent : crypto.randomUUID()
    const value = { customer, classTime, intent, price: plan.price, amount: payable, couponCode: coupon?.code }
    save(value)
    try {
      if (standalone) trackMeta('InitiateCheckout')
      await loadCheckout()
      const order = await post('orders', { page: slug, planId: plan.planId, customer, classTime, intent,
        couponCode: coupon?.code, expectedAmount: payable })
      setCanCheck(true)
      if (order.status === 'PAID') return finishPayment(order.payment_id)
      if (order.amount !== payable) throw new Error('The payable amount changed. Review it before paying.')
      const showForm = () => { if (dialog.current && !dialog.current.open) dialog.current.showModal() }
      const checkout = new window.Razorpay({
        key: order.key, order_id: order.order_id, currency: order.currency, amount: order.amount,
        name: 'My Fit Yoga', description: order.description,
        notes: order.notes,
        prefill: { name: customer.name, email: customer.email, contact: '+91' + customer.phone },
        modal: { ondismiss: () => {
          showForm(); release()
          void post('dismiss', { intent }).catch(() => {})
          setMessage('Checkout closed. Your details are saved for this session.')
        } },
        handler: payment => { showForm(); save({ ...value, payment }); void verify(draft.current) },
      })
      checkout.on('payment.failed', () => setMessage('Payment failed. You can retry with your saved details.'))
      dialog.current?.close()
      try { checkout.open() } catch (error) { showForm(); throw error }
    } catch (error) { setMessage(error.message || 'Checkout is unavailable. Please retry.'); release() }
  }
  const fields = [
    ['name', 'Full name', 'text', 'name', 80], ['email', 'Email address', 'email', 'email', 120],
    ['phone', 'WhatsApp number', 'tel', 'tel-national', 18], ...(batches ? [['classTime', 'Preferred class time', batches.map(batch => batch.time)]] : []),
    ['state', 'State', states],
  ]
  const checkoutForm = (
    <form ref={form} onSubmit={submit} noValidate>
      <fieldset disabled={busy || complete || pending} className={`grid min-w-0 gap-3 p-5 ${standalone ? 'md:grid-cols-2 md:gap-5 md:p-8' : ''}`}>
        {standalone && <label className="grid min-w-0 gap-1 text-sm font-medium md:col-span-2">
          Plan
          <select required value={keyword} onChange={selectPlan} className="w-full min-w-0 rounded-lg border p-3">
            <option value="">Select a plan</option>
            {groups.map(({ page, name, choices }) => <optgroup key={page || name} label={name}>
              {choices.map(({ plan, keyword, page: choicePage }) => <option key={choicePage + ':' + keyword} value={keyword}>{plan.name} · ₹{plan.price.toLocaleString('en-IN')}</option>)}
            </optgroup>)}
          </select>
        </label>}
        {fields.map(([key, label, type, autoComplete, maxLength]) =>
        <label key={key} className="grid min-w-0 gap-1 text-sm font-medium">{label}
          {Array.isArray(type) ? <select name={key} required aria-invalid={!!errors[key]} className="w-full min-w-0 rounded-lg border p-3">
            <option value="">Select {label.toLowerCase()}</option>
            {type.map(option => <option key={option} value={option}>{key === 'classTime' ? formatClassTime(option) : option}</option>)}
          </select>
            : <input name={key} type={type} required autoComplete={autoComplete} maxLength={maxLength} aria-invalid={!!errors[key]} className="w-full min-w-0 rounded-lg border p-3" />}
          {errors[key] && <span role="alert" className="text-red-700">{errors[key]}</span>}
        </label>)}
        {couponEligible && <div className="flex items-end gap-2 md:col-span-full">
          <label className="grid min-w-0 grow gap-1 text-sm font-medium">Coupon code
            <input name="couponCode" autoComplete="off" maxLength={32} onChange={() => { setCoupon(null); setMessage('') }}
              className="w-full min-w-0 rounded-lg border p-3 uppercase" />
          </label>
          <button type="button" onClick={applyCoupon} className="rounded-lg border border-brand px-3 py-3 text-sm font-semibold text-brand">
            {applyingCoupon ? 'Applying…' : 'Apply'}
          </button>
        </div>}
      </fieldset>
      <footer className={`grid gap-2 border-t bg-white p-4 ${standalone ? 'md:px-8 md:py-5' : 'sticky bottom-0'}`}><p role="status">{message}</p>
        <div className="flex items-center justify-between gap-2">
          <strong>{plan && `₹${(payable / 100).toLocaleString('en-IN')}`}</strong>
          {!complete && !pending && <button type="submit" disabled={busy || !plan} className="shine rounded-xl bg-brand px-5 py-3 text-white disabled:opacity-60">
            {busy && !checkingPayment && !applyingCoupon ? <Loading>Preparing checkout…</Loading> : payLabel ?? 'Proceed to Pay'}
          </button>}
        </div>
        {!complete && canCheck && <button type="button" onClick={checkPayment} disabled={busy}
          className="justify-self-end rounded-lg px-2 py-2 text-sm font-semibold text-brand disabled:opacity-60">
          {checkingPayment || (busy && pending) ? <Loading>Checking payment…</Loading> : 'Check payment status'}
        </button>}
      </footer>
    </form>
  )
  if (standalone) return checkoutForm
  return <dialog ref={dialog} aria-labelledby="checkout-title" onCancel={event => { event.preventDefault(); if (!busy) close() }}
    className="fixed inset-0 m-auto max-h-[92dvh] w-[min(94vw,430px)] overflow-auto rounded-2xl bg-white text-left shadow-xl backdrop:bg-black/50">
    <header className="flex items-center justify-between bg-brand px-5 py-4 text-white"><div><p>My Fit Yoga</p><h2 id="checkout-title" className="text-xl font-semibold">{plan.name}</h2></div>
      <button type="button" disabled={busy} aria-label="Close checkout" onClick={close}>Close</button></header>
    {checkoutForm}
  </dialog>
}

