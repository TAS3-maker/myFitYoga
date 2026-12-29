import { faArrowRight } from '@fortawesome/free-solid-svg-icons/faArrowRight'
import { faArrowRightLong } from '@fortawesome/free-solid-svg-icons/faArrowRightLong'
import { faBell } from '@fortawesome/free-solid-svg-icons/faBell'
import { faBellSlash } from '@fortawesome/free-solid-svg-icons/faBellSlash'
import { faBolt } from '@fortawesome/free-solid-svg-icons/faBolt'
import { faCalendarDays } from '@fortawesome/free-solid-svg-icons/faCalendarDays'
import { faCheck } from '@fortawesome/free-solid-svg-icons/faCheck'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons/faCircleCheck'
import { faCirclePlay } from '@fortawesome/free-solid-svg-icons/faCirclePlay'
import { faClock } from '@fortawesome/free-solid-svg-icons/faClock'
import { faHeart } from '@fortawesome/free-solid-svg-icons/faHeart'
import { faLeaf } from '@fortawesome/free-solid-svg-icons/faLeaf'
import { faLocationDot } from '@fortawesome/free-solid-svg-icons/faLocationDot'
import { faLock } from '@fortawesome/free-solid-svg-icons/faLock'
import { faPersonDress } from '@fortawesome/free-solid-svg-icons/faPersonDress'
import { faPhone } from '@fortawesome/free-solid-svg-icons/faPhone'
import { faStar } from '@fortawesome/free-solid-svg-icons/faStar'
import { faVideo } from '@fortawesome/free-solid-svg-icons/faVideo'
import { faXmark } from '@fortawesome/free-solid-svg-icons/faXmark'
import { faFacebookF } from '@fortawesome/free-brands-svg-icons/faFacebookF'
import { faInstagram } from '@fortawesome/free-brands-svg-icons/faInstagram'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons/faWhatsapp'

const icons = {
  alarm: faClock,
  arrow: faArrowRightLong, arrowRight: faArrowRight, bell: faBell, bellOff: faBellSlash, bolt: faBolt, calendar: faCalendarDays, tick: faCheck,
  check: faCircleCheck, play: faCirclePlay, heart: faHeart, leaf: faLeaf, pin: faLocationDot, lock: faLock,
  person: faPersonDress, phone: faPhone, star: faStar, video: faVideo, close: faXmark,
  facebook: faFacebookF, instagram: faInstagram, whatsapp: faWhatsapp,
}

export default function Icon({ name, className = '' }) {
  if (name === 'uterus') return (
    <svg aria-hidden="true" viewBox="0 0 84 52" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`inline-block h-[1em] w-auto shrink-0 ${className}`}>
      <path d="M10 24C3 19 1 12 6 7c6-6 16-2 25 4 7-5 15-5 22 0 9-6 19-10 25-4 5 5 3 12-4 17M19 23c2-7 7-11 12-12m22 0c5 1 10 5 12 12M31 11c-2 7-1 13 3 19 3 4 5 10 5 17h6c0-7 2-13 5-17 4-6 5-12 3-19M25 19c4 0 10 1 17 7 7-6 13-7 17-7M42 26v19" />
      <ellipse cx="14" cy="26" rx="7" ry="5" transform="rotate(-30 14 26)" />
      <ellipse cx="70" cy="26" rx="7" ry="5" transform="rotate(30 70 26)" />
    </svg>
  )
  if (name === 'growth') return (
    <svg aria-hidden="true" viewBox="0 0 46 48" fill="currentColor" className={`inline-block h-[1em] w-auto shrink-0 ${className}`}>
      <path d="M5 34h8v12H5zm12-7h8v19h-8zm12-9h8v28h-8z" />
      <path d="m5 27 11-11 7 4L37 6m-8 0h8v8" fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  )
  const icon = icons[name]
  if (!icon) return null
  const [width, height, , , path] = icon.icon
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} fill="currentColor" className={`inline-block h-[1em] w-auto shrink-0 ${className}`}>
      <path d={path} />
    </svg>
  )
}
