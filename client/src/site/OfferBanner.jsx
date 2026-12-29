export default function OfferBanner({ offer }) {
  if (!offer?.enabled) return null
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
