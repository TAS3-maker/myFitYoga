import { faArrowRight } from '@fortawesome/free-solid-svg-icons/faArrowRight'
import { faArrowRightLong } from '@fortawesome/free-solid-svg-icons/faArrowRightLong'
import { faBolt } from '@fortawesome/free-solid-svg-icons/faBolt'
import { faCalendarDays } from '@fortawesome/free-solid-svg-icons/faCalendarDays'
import { faCheck } from '@fortawesome/free-solid-svg-icons/faCheck'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons/faCircleCheck'
import { faCirclePlay } from '@fortawesome/free-solid-svg-icons/faCirclePlay'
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
  arrow: faArrowRightLong, arrowRight: faArrowRight, bolt: faBolt, calendar: faCalendarDays, tick: faCheck,
  check: faCircleCheck, play: faCirclePlay, heart: faHeart, leaf: faLeaf, pin: faLocationDot, lock: faLock,
  person: faPersonDress, phone: faPhone, star: faStar, video: faVideo, close: faXmark,
  facebook: faFacebookF, instagram: faInstagram, whatsapp: faWhatsapp,
}

export default function Icon({ name, className = '' }) {
  const icon = icons[name]
  if (!icon) return null
  const [width, height, , , path] = icon.icon
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} fill="currentColor" className={`inline-block h-[1em] w-auto shrink-0 ${className}`}>
      <path d={path} />
    </svg>
  )
}
