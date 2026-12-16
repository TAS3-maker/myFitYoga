export default function Faq({ content }) {
  return (
    <section aria-labelledby="faq-title" className="bg-section-muted px-4 py-8 text-black">
      <div className="mx-auto max-w-6xl">
        <h2 id="faq-title" className="text-center font-montserrat text-2xl font-extrabold sm:text-3xl">{content.title}</h2>
        <div className="space-y-2.5 p-2.5">
          {content.items.map(({ question, answer }) => (
            <details key={question} className="group rounded-[10px] border-[1.5px] border-[#909090]">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-[10px] p-[15px] font-montserrat text-[15px] leading-normal font-medium focus-visible:outline-2 focus-visible:outline-brand sm:text-base [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden="true" className="size-0 shrink-0 border-x-[5px] border-t-[6px] border-x-transparent group-open:rotate-180" />
              </summary>
              <p className="p-[15px] font-poppins text-xs leading-normal text-[#5d5d5d] sm:text-sm">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
