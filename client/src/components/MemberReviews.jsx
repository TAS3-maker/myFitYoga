import { useRef, useState } from 'react'

function ReviewCard({ review, readMore, close }) {
  const dialog = useRef(null)
  return (
    <article className="flex min-w-0 snap-start flex-col rounded-xl bg-section-muted p-5 shadow-sm">
      <p aria-label={`${review.rating} / 5`}><span aria-hidden="true" className="tracking-widest text-brand">{'★'.repeat(review.rating)}</span></p>
      <blockquote className="mt-3 line-clamp-3 text-base text-gray-600">{review.quote}</blockquote>
      <button type="button" onClick={() => dialog.current.showModal()} className="mt-2 self-start text-sm font-semibold">{readMore}</button>
      <footer className="mt-4 border-t border-stone-300 pt-4 text-sm">
        <p className="font-semibold">{review.name}</p>
        <p className="text-stone-600">{review.caption}</p>
      </footer>
      <dialog ref={dialog} aria-label={review.name} className="fixed inset-0 m-auto w-[90%] max-w-md rounded-xl p-6 backdrop:bg-black/50">
        <blockquote>{review.quote}</blockquote>
        <p className="my-4 font-semibold">{review.name} · {review.caption}</p>
        <button type="button" onClick={() => dialog.current.close()} className="rounded-full bg-brand px-5 py-2 text-white">{close}</button>
      </dialog>
    </article>
  )
}

export default function MemberReviews({ content }) {
  const track = useRef(null)
  const [active, setActive] = useState(0)

  function updatePage(event) {
    const row = event.currentTarget
    const step = row.children[1].offsetLeft - row.children[0].offsetLeft
    if (step) setActive(Math.round(row.scrollLeft / step))
  }

  return (
    <section aria-labelledby="reviews-title" className="bg-white px-4 py-8 text-stone-950">
      <h2 id="reviews-title" className="text-center font-montserrat text-2xl font-bold sm:text-3xl">{content.title}</h2>
      <p className="mt-2 text-center text-sm text-[#706f6f] sm:text-base">{content.subtitle}</p>
      <div ref={track} onScroll={updatePage} className="relative mx-auto mt-8 grid max-w-6xl snap-x snap-mandatory auto-cols-[100%] grid-flow-col gap-4 overflow-x-auto pb-1 [scrollbar-width:none] md:grid-flow-row md:grid-cols-3">
        {content.reviews.map(review => <ReviewCard key={review.name} review={review} readMore={content.readMore} close={content.close} />)}
      </div>
      <div className="mt-3 flex justify-center md:hidden">
        {content.reviews.map((review, index) => (
          <button key={review.name} type="button" aria-label={`Page ${index + 1}: ${review.name}`} aria-current={active === index || undefined}
            onClick={() => track.current.scrollTo({ left: track.current.children[index].offsetLeft })}
            className="grid size-8 place-items-center">
            <span className={`size-2 rounded-full ${active === index ? 'bg-brand' : 'bg-stone-300'}`} />
          </button>
        ))}
      </div>
    </section>
  )
}
