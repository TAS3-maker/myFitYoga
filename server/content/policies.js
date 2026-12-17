import thankYou from './thank-you.js'

const { callLabel, emailLabel, email, copyright, policies } = thankYou.content
const shared = { callLabel, joinLabel: 'Join Now', emailLabel, email, copyright, policies }

export const privacy = {
  slug: 'privacy-policy', type: 'policy', name: 'Privacy Policy',
  seo: { title: 'Privacy Policy | MyFitYoga', description: 'How MyFitYoga handles personal information and privacy requests.' },
  content: {
    ...shared,
    title: 'Your Privacy Matters',
    intro: 'At MyFitYoga, we respect your privacy. We collect basic details (such as name, email, and phone number) only to provide you with updates, class schedules, or services related to our yoga programs.',
    points: [
      'We do not share or sell your personal data to third parties.',
      'Information shared via forms, email, WhatsApp, or phone is used only to respond to your queries, confirm bookings, or deliver our services.',
      'Any details you share with us are handled with confidentiality and used solely for the purpose of guiding you through our programs.',
    ],
    sections: [
      { title: 'Third-Party Disclaimer', text: 'We are not responsible for any third-party platforms, tools, or content used to deliver our services, including but not limited to video-calling apps, payment gateways, or links used for live sessions.' },
      { title: 'Website Usage', text: 'We may use general, non-identifying browsing data (such as page visits or device type) to improve website performance and user experience. No personally identifiable information is shared externally through this process.' },
      { title: 'Data Security', text: 'We take reasonable measures to protect the information you share with us. However, no method of electronic storage or transmission is 100% secure, and we cannot guarantee absolute security.' },
      { title: 'Your Rights', text: 'You may reach out to us at any time to request access to, correction of, or deletion of your personal information from our records.' },
      { title: 'Policy Changes', text: 'This policy may be updated periodically without prior notice. We recommend checking this page occasionally for the latest version.' },
    ],
    contactTitle: 'Contact Us', contact: 'For any questions regarding this privacy policy, please contact us at:', afterEmail: '', closing: '',
    note: "Note: This is a general-purpose privacy policy template and not a substitute for legal advice. Since MyFitYoga collects details in a wellness/health context, we'd recommend having this reviewed by a lawyer familiar with India's Digital Personal Data Protection (DPDP) Act, 2023, to ensure full compliance — especially around handling of any sensitive personal information.",
  },
}

export const refund = {
  slug: 'refund-policy', type: 'policy', name: 'Refund Policy',
  seo: { title: 'Refund Policy | MyFitYoga', description: 'Refund and cancellation terms for MyFitYoga programs and live classes.' },
  content: {
    ...shared,
    title: 'No Refund Policy',
    intro: 'All payments made for MyFitYoga programs and live classes are non-refundable. By registering and completing your payment, you acknowledge and agree to the following:',
    points: [
      'Once payment is successfully processed, no refund will be issued — regardless of attendance, personal circumstances, or scheduling conflicts.',
      'Fees paid to reserve your seat are non-transferable and cannot be adjusted or carried forward to future programs or batches.',
      'This policy is in place due to limited seat availability, program logistics, and the preparation of instructor time and resources in advance.',
      'We encourage you to review the program details, schedule, and instructor information carefully, and ensure you are fully able to commit before completing your payment.',
    ],
    sections: [
      { title: 'Cancellations or Missed Classes', text: 'We understand that circumstances can change. However, missed sessions, late joining, or early exit from the program do not qualify for a refund or partial refund.' },
      { title: 'Technical Issues', text: 'MyFitYoga is not responsible for refund requests arising from personal technical issues (such as internet connectivity, device compatibility, or third-party platform disruptions) during live sessions.' },
    ],
    contactTitle: 'Questions Before You Enroll', contact: 'If you have any questions about the program, schedule, or format before registering, please reach out to us at', afterEmail: '. Our team is happy to help you decide if the program is right for you before you commit.', closing: 'We appreciate your understanding and cooperation.',
    note: 'Note: This is a general no-refund policy template. We\'d still recommend having it reviewed by a lawyer to make sure it aligns with Indian consumer protection law and e-commerce/payment gateway requirements (Razorpay, PayU, etc. often ask for a visible refund policy at checkout, even if the answer is "non-refundable").',
  },
}
