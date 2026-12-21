import { LazyVideo } from './media'

export default function Reels({ content, headingClass, textClass, buttonClass, className }) {
  return (
    <section aria-labelledby="instagram-title" className={`defer-render pt-5 pb-5 text-center ${className}`}>
      <div className="mx-auto max-w-[1170px]">
        <h2 id="instagram-title" className={headingClass}>{content.title}</h2>
        <p className={textClass}>{content.subtitle}</p>
        <div className="grid gap-5 px-4 pt-6 pb-4 md:grid-cols-4 md:gap-[26px] md:px-[30px] md:pt-[50px] md:pb-9">
          {content.videos.map(video => (
            <LazyVideo key={video.video} {...video} className="aspect-[9/16] w-full rounded-[20px] bg-[#eee] object-cover md:rounded-[26px]" />
          ))}
        </div>
        <a href={content.link.href} target="_blank" rel="noopener" className={`shine inline-flex items-center justify-center rounded-full bg-brand px-8 py-3 font-semibold text-white md:px-[37px] ${buttonClass}`}>
          {content.link.label}
        </a>
      </div>
    </section>
  )
}
