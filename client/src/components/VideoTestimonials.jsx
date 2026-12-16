export default function VideoTestimonials({ content }) {
  return (
    <section aria-labelledby="video-testimonials-title" className="bg-white px-4 py-8 text-center text-stone-950">
      <h2 id="video-testimonials-title" className="font-montserrat text-2xl font-bold sm:text-3xl">{content.title}</h2>
      <p className="mt-2 text-sm text-[#706f6f] sm:text-base">{content.subtitle}</p>
      <div className="mx-auto mt-5 flex max-w-6xl flex-wrap justify-center gap-5">
        {content.videos.map(video => (
          <video key={video.src} aria-label={video.label} src={video.src} poster={video.poster}
            controls playsInline preload="metadata"
            className="aspect-square w-[370px] rounded-[10px] bg-black object-contain max-[769px]:h-[304px] max-[769px]:w-[85%]" />
        ))}
      </div>
    </section>
  )
}
