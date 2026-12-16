import AnnouncementBar from './components/AnnouncementBar'
import Header from './components/Header'
import Hero from './components/Hero'
import Explainer from './components/Explainer'
import Pricing from './components/Pricing'
import ClassTimings from './components/ClassTimings'
import Benefits from './components/Benefits'
import VideoTestimonials from './components/VideoTestimonials'
import InstagramVideos from './components/InstagramVideos'
import MemberReviews from './components/MemberReviews'
import Faq from './components/Faq'
import { announcement, benefits, classTimings, explainer, faq, headerActions, hero, instagramVideos, memberReviews, pricing, startWithoutRisk, videoTestimonials } from './data/landing'

function handleAction() {
  // Contact and enrollment flows will be connected in a later phase.
}

export default function App() {
  const path = window.location.pathname.replace(/\/$/, '')
  if (path !== '/premature-ejaculation') return <div>App</div>

  return (
    <div className="pb-12 font-open-sans">
      <AnnouncementBar {...announcement} />
      <Header actions={headerActions} onAction={handleAction} />
      <main>
        <Hero content={hero} onAction={handleAction} />
        <Explainer content={explainer} />
        <Pricing content={pricing} onAction={handleAction} />
        <Pricing content={startWithoutRisk} headingId="start-without-risk-title" onAction={handleAction} />
        <ClassTimings content={classTimings} onAction={handleAction} />
        <Benefits content={benefits} />
        <VideoTestimonials content={videoTestimonials} />
        <InstagramVideos content={instagramVideos} />
        <MemberReviews content={memberReviews} />
        <Faq content={faq} />
      </main>
      <aside aria-label="Trial offer" className="fixed inset-x-0 bottom-0 z-10 overflow-hidden bg-brand py-3 text-sm font-semibold text-white">
        <span className="sr-only">{hero.trialOffer}</span>
        <div aria-hidden="true" className="trial-ticker flex w-max whitespace-nowrap">
          {Array.from({ length: 16 }, (_, index) => (
            <span key={index} className="px-6">{hero.trialOffer}</span>
          ))}
        </div>
      </aside>
    </div>
  )
}
