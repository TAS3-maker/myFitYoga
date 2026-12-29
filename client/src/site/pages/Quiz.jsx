import { useEffect, useRef, useState } from 'react'
import Checkout from '../Checkout'
import { SiteHeader, SiteFooter } from '../Chrome'
import { useSite } from '../context'
import Icon from '../Icon'
import quiz, { femaleQuizPlan, quizPlan } from '../../../../server/content/quiz.js'
import { intro, timingMarried, timingUnmarried, erectionMarried, erectionUnmarried, staminaMarried, staminaUnmarried } from './quizQuestions'
import { womenBranch, womenIntro } from './womenQuizQuestions'

const branches = [[timingMarried, timingUnmarried], [erectionMarried, erectionUnmarried], [staminaMarried, staminaUnmarried]]
const action = 'shine inline-flex rounded-full bg-brand px-7 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand'

function Banner({ concern, image, logo, title }) {
  if (image) return <img src={image} alt={concern} width="624" height="351" className="block h-auto w-full" />

  return <div className="relative bg-linear-to-r from-[#ffd1e8] to-[#fff1f8] p-5 md:p-8">
    <img src={logo} alt="MyFitYoga" className="ml-auto w-20 rounded-full bg-white p-2" />
    <h2 className="max-w-lg font-inter text-3xl font-bold text-brand md:text-5xl">{concern || title || 'Take the 2-Minute Quiz'}</h2>
    {!concern && !title && <>
      <p className="mt-4 text-lg">Get clarity and find the right solution with yoga</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-brand/40 bg-white p-3 text-xs"><strong className="block text-2xl text-brand">650</strong> Men identified their concern was a myth</div>
        <div className="rounded-lg border border-green-700/40 bg-white p-3 text-xs"><strong className="block text-2xl text-green-700">430</strong> Men reported resolving their concern</div>
      </div>
    </>}
  </div>
}

export default function Quiz({ content }) {
  const female = Boolean(content.quizTitle)
  const consultation = content.consultationPlan ?? (female ? femaleQuizPlan : quizPlan)
  const landing = female ? content : { ...quiz.content, ...content }
  const concernImages = { ...quiz.content.concernImages, ...content.concernImages }
  const { settings } = useSite()
  const dialog = useRef(null)
  const heading = useRef(null)
  const [open, setOpen] = useState(false)
  const [pay, setPay] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [error, setError] = useState(false)
  const openingQuestions = female ? womenIntro : intro
  const branch = female ? womenBranch(answers[0], answers[1]) : branches[answers[0]]?.[answers[1]] ?? []
  const questions = [...openingQuestions, ...branch]
  const prenatal = female && answers[0] === 2
  const totalQuestions = female && !branch.length ? womenIntro.length + womenBranch(0, 0).length : questions.length
  const questionCount = totalQuestions - Number(prenatal)
  const questionNumber = step + 1 - Number(prenatal && step >= 2)
  const question = questions[step]
  const concern = step >= 1 ? openingQuestions[0].options[answers[0]] : null
  const concernImage = !female && concern && concernImages[['timing', 'erection', 'stamina'][answers[0]]]
  const checkPrenatal = prenatal && (answers[2] !== 0 || answers[4] !== 0 || answers[6] !== 1)

  useEffect(() => {
    const modal = dialog.current
    if (open && !pay && !modal.open) modal.showModal()
    else if ((!open || pay) && modal.open) modal.close()
  }, [open, pay])
  useEffect(() => { if (open && !pay) heading.current?.focus() }, [step, open, pay])

  function select(index) {
    if (answers[step] === index) return
    setAnswers(previous => ({
      ...(step <= 1 ? Object.fromEntries(Object.entries(previous).filter(([key]) => Number(key) < step)) : previous),
      [step]: index,
    }))
    setError(false)
  }

  function next() {
    if (answers[step] === undefined) {
      setError(true)
      return
    }
    setStep(prenatal && step === 0 ? 2 : step + 1)
  }

  function back() {
    setError(false)
    setStep(prenatal && step === 2 ? 0 : step - 1)
  }

  return <div className="font-poppins">
    <SiteHeader offer={content.offer} landing={false} />
    <main className="quiz-landing px-5 py-12 font-inter md:pt-[90px] md:pb-20">
      <div className="mx-auto grid max-w-[1140px] items-center gap-8 md:grid-cols-2 md:gap-[60px]">
        <div>
          <h1 className="text-[34px] leading-[1.24] font-semibold text-ink lg:text-[50px]">
            {landing.titleStart} <em className="text-pink">{landing.titleAccent}</em> {landing.titleEnd}
          </h1>
          <p className="mt-6 text-xl font-semibold text-brand">{landing.subtitle}</p>
          <p className="mt-2.5 text-lg text-body md:text-xl">{landing.description}</p>
          {female ? <ul className="mt-5 grid grid-cols-2 gap-3 md:gap-4">
            {landing.highlights.map(({ icon, value, label }, index) => <li key={label}
              className={`flex flex-col justify-center rounded-[24px] border px-2 py-3 text-center md:rounded-[30px] md:px-4 md:py-4 ${index === 0
                ? 'border-[#e86e9e] bg-[#fff0f5] text-[#c80055]'
                : 'border-[#67aa46] bg-[#f7faeb] text-[#168600]'}`}>
              <div className="flex items-center justify-center gap-2 leading-none md:gap-4">
                <Icon name={icon} className="text-[29px] md:text-[38px]" />
                <strong className="text-3xl whitespace-nowrap md:text-[40px]">{value}</strong>
              </div>
              <p className="mx-auto mt-2 max-w-44 text-xs leading-snug font-medium text-ink md:text-sm">{label}</p>
            </li>)}
          </ul> : <div className="mt-5 grid grid-cols-2 gap-3 md:gap-5">
            <div className="rounded-[30px] border border-pink bg-white/35 px-4 py-4">
              <div className="flex items-center gap-3 font-bold text-pink"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#fbd4e5]"><Icon name="person" /></span><strong className="text-3xl md:text-5xl">650</strong></div>
              <p className="mt-4 text-xs leading-5 text-body">Men identified they were <strong className="text-brand">not suffering</strong> — it was just a myth</p>
            </div>
            <div className="rounded-[30px] border border-[#32c52c] bg-[#f3fcef] px-4 py-4">
              <div className="flex items-center gap-3 font-bold text-[#32c52c]"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#d7f4e4] text-green-700"><Icon name="check" /></span><strong className="text-3xl md:text-5xl">430</strong></div>
              <p className="mt-4 text-xs leading-5 text-body">Men cured their problem after this</p>
            </div>
          </div>}
          <button type="button" className="shine pill-shadow mt-7 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-5 font-bold text-white" onClick={() => setOpen(true)}>
            {step ? 'Continue Quiz' : landing.button} <Icon name="arrowRight" />
          </button>
        </div>
        <img src={landing.image} alt={landing.imageAlt} width={female ? 598 : 529} height={female ? 411 : 468} fetchPriority="high" className="w-full rounded-[30px]" />
      </div>
    </main>
    <SiteFooter />
    <dialog ref={dialog} aria-label="MyFitYoga wellness quiz" onCancel={event => { event.preventDefault(); setOpen(false) }}
      className="fixed inset-0 m-auto max-h-[94dvh] w-[min(95vw,720px)] overflow-y-auto rounded-[30px] border-4 border-brand bg-[#ffedf5] p-3 shadow-xl backdrop:bg-black/55 md:p-6">
      <button type="button" aria-label="Close quiz" className="sticky top-0 z-10 ml-auto flex size-9 items-center justify-center rounded-full bg-black text-xl text-white" onClick={() => setOpen(false)}>×</button>
      <div key={step} className="quiz-step overflow-hidden rounded-2xl bg-[#ffedf5] shadow-lg motion-safe:animate-[quiz-in_.22s_ease-out]">
        {question ? <>
          <Banner concern={concern} image={concernImage} logo={settings.logo} title={landing.quizTitle} />
          <div className="space-y-3 p-5">
            <div className="flex items-center gap-3 text-sm text-brand"><span>{questionNumber} of {questionCount}</span><progress aria-label="Quiz progress" value={questionNumber} max={questionCount} className="flex-1 accent-brand" /></div>
            <h3 ref={heading} tabIndex={-1} id="quiz-question" className="font-semibold text-slate-700">{female ? `Q${questionNumber}. ` : question.label && question.label + '. '}{question.prompt}</h3>
            {step === 0 ? <div role="radiogroup" aria-labelledby="quiz-question" className="grid gap-2">
              {question.options.map((option, i) => <label key={option} className="flex cursor-pointer gap-3 rounded-lg px-2 py-1 hover:bg-white/70"><input type="radio" name="quiz-answer" checked={answers[step] === i} onChange={() => select(i)} className="accent-brand" />{option}</label>)}
            </div> : <select aria-labelledby="quiz-question" aria-invalid={error} value={answers[step] ?? ''} onChange={event => select(Number(event.target.value))} className="w-full rounded-lg border border-brand/40 bg-white p-3">
              <option value="" disabled>Select an option</option>
              {question.options.map((option, i) => <option value={i} key={option}>{option}</option>)}
            </select>}
            {error && <p role="alert" className="text-sm text-red-700">Select an option to continue.</p>}
          </div>
          <div className="flex justify-between bg-white p-4">
            {step > 0 && <button type="button" className="px-3 text-brand" onClick={back}>← Back</button>}
            <button type="button" className={action + ' ml-auto'} onClick={next}>{step === questions.length - 1 ? 'See My Recommended Plan' : 'Next'} →</button>
          </div>
        </> : <div className="rounded-3xl bg-linear-to-br from-[#ffc2d5] via-[#ffe7ef] to-[#ffc2d5] px-6 py-12 text-center">
          <span aria-hidden="true" className="text-4xl">🧘</span>
          <h2 ref={heading} tabIndex={-1} className="my-6 text-2xl font-bold text-[#795d43]">
            {female ? landing.resultTitle : 'We Recommend You Starting With a 1:1 Consultation'}
          </h2>
          <p>{female
            ? (checkPrenatal ? landing.prenatalCheck : landing.recommendations[answers[0]])
            : 'Get a Personalised Consultation with a Men’s Wellness Specialist Today.'}</p>
          <p className="my-8 font-bold text-green-800">Special Offer: Get your consultation for just ₹{consultation.price}.</p>
          <button type="button" className={action} onClick={() => setPay(true)}>{female ? landing.resultButton : 'Click Here To Pay'}</button>
          <button type="button" className="mx-auto mt-4 block text-brand" onClick={back}>← Back</button>
        </div>}
      </div>
    </dialog>
    {pay && <Checkout plan={consultation} close={() => setPay(false)} />}
  </div>
}
