export default function InstagramVideos({ content }) {
  return (
    <section aria-labelledby="instagram-title" className="bg-section-warm py-8 text-center text-stone-950">
      <div className="mx-auto max-w-[1170px]">
        <h2 id="instagram-title" className="font-montserrat text-2xl font-bold sm:text-3xl">{content.title}</h2>
        <p className="mt-2 text-sm text-[#706f6f] sm:text-base">{content.subtitle}</p>
        <div className="grid gap-5 px-4 py-[15px] md:grid-cols-2 lg:grid-cols-4 md:gap-[22px] md:p-5 min-[1025px]:grid-cols-4 min-[1025px]:gap-[26px]">
          {content.videos.map(video => (
            <video key={video.src} aria-label={video.label} poster={video.poster} controls playsInline preload="none"
              className="aspect-[9/16] w-full rounded-[20px] bg-[#eee] object-cover md:rounded-[22px] min-[1025px]:rounded-[26px]">
              <source src={video.src} type="video/mp4" />
              {content.fallback}
            </video>
          ))}
        </div>
        <a href={content.link.href} className="inline-flex min-h-11 items-center rounded-full bg-brand px-8 text-sm font-semibold text-white hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2">
          {content.link.label}
        </a>
      </div>
    </section>
  )
}
