import Icon from './Icon'

function Lotus() {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="hidden h-9 w-14 shrink-0 text-[#ef8bce] lg:block">
      <path d="M30 33C18 24 19 14 30 3c11 11 12 21 0 30ZM30 33C17 32 10 25 12 10c12 2 18 10 18 23ZM30 33c13-1 20-8 18-23-12 2-18 10-18 23ZM30 33C17 35 7 30 2 21c5-2 9-2 13-1m15 13c13 2 23-3 28-12-5-2-9-2-13-1" />
    </svg>
  )
}

function LandingOffer({ offer }) {
  const coupon = text => {
    const match = text.match(/^(.*?Coupon Code:\s*)(\S+)(.*)$/i)
    return match ? <>{match[1]}<strong className="text-[#bf2c66]">{match[2]}</strong>{match[3]}</> : text
  }
  return (
    <aside aria-label="Special offer" className="mx-auto mt-3 mb-2 w-[calc(100%-1.5rem)] max-w-[1160px] rounded-2xl border border-[#f2deea] bg-linear-to-r from-[#fce5e9] via-[#eae2ff] to-[#fce5e9] px-3 py-1 font-poppins text-sm font-bold text-[#101c55] shadow-[0_3px_7px_#b25b9b40] md:w-[calc(100%-3rem)]">
      <div className="mx-auto flex max-w-[1250px] flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center md:flex-nowrap md:justify-between">
        <Lotus />
        {offer.left && <span className="inline-flex items-center gap-2"><Icon name="calendar" className="text-lg text-[#bf2c66]" />{offer.left}</span>}
        {offer.left && <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-[#a097bd] md:block" />}
        <span className="rounded-full bg-white px-4 py-1 text-[#286c26] shadow-[0_2px_8px_#5b39704d]">
          <span className="md:hidden">{coupon(offer.mobile || offer.middle)}</span>
          <span className="hidden md:inline">{coupon(offer.middle)}</span>
        </span>
        {offer.right && <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-[#a097bd] md:block" />}
        <span className="hidden items-center gap-2 md:inline-flex"><Icon name="alarm" className="text-lg text-[#bf2c66]" />{offer.right.replace(/^⚠️?\s*/u, '')}</span>
        {offer.mobileNote && <span className="inline-flex items-center gap-2 md:hidden"><Icon name="alarm" className="text-[#bf2c66]" />{offer.mobileNote.replace(/^⚠️?\s*/u, '')}</span>}
        <Lotus />
      </div>
    </aside>
  )
}

export default function OfferBanner({ offer, landing = false }) {
  if (!offer?.enabled) return null
  if (landing) return <LandingOffer offer={offer} />
  const singleLead = offer.left && !offer.right
  return (
    <aside aria-label="Special offer" className="bg-brand text-white">
      <div className="mx-auto hidden min-h-[60px] max-w-[1250px] items-center justify-between gap-4 px-[30px] text-xl font-bold md:flex">
        {offer.left && <span className={singleLead ? 'flex-1 whitespace-nowrap' : 'whitespace-nowrap'}>{offer.left}</span>}
        <span className="rounded-[20px] bg-white px-[25px] py-2.5 text-center font-[Arial] text-lg leading-[1.15] whitespace-nowrap text-[#55b81c] only:mx-auto">{offer.middle}</span>
        {offer.right && <span className="font-montserrat lg:whitespace-nowrap">{offer.right}</span>}
        {singleLead && <span aria-hidden="true" className="flex-1" />}
      </div>
      <div className={`px-5 py-1 md:hidden ${singleLead ? 'flex flex-wrap items-center justify-center gap-x-3 gap-y-1' : ''}`}>
        {singleLead && <span className="text-sm font-bold">{offer.left}</span>}
        <p className={`rounded-[20px] bg-white py-[5px] text-center font-[Arial] text-base leading-[1.3] font-bold text-[#078447] ${singleLead ? 'px-3' : ''}`}>{offer.mobile}<span className="block font-open text-xs leading-[1.75] text-black">{offer.mobileNote}</span></p>
      </div>
    </aside>
  )
}
