import { A, F } from './cdn.js'
import { registrationOffer } from './condition.js'
import { cards, coursePath, femaleIcon, instagram, maleIcon, womensLivePath } from './shared.js'

const mountains = `${F}6b09689497aa287f935294cb/frame-2147224482-1.png`
const testimonial = path => ({ label: 'Success story video', video: `${F}${path}`, poster: '' })

export default {
  slug: 'landing-page-page-578951',
  type: 'home',
  name: 'Home',
  seo: {
    title: "MyFitYoga | Personalized Yoga for Men's & Women's Wellness",
    description: 'Expert-led, problem-focused yoga programs designed separately for men and women to help you feel stronger, healthier, and more confident — naturally.',
  },
  content: {
    offer: { ...registrationOffer },
    hero: {
      background: `${F}6b05213d2c68ebcf46ccffb2/8d610c7d9c66b6d6a5c33465b1a026deeed2660f.png`,
      eyebrow: 'Gender-Specific Yoga & Wellness',
      title: 'Personalized Yoga for',
      titleMen: "Men's",
      titleWomen: "Women's",
      titleEnd: 'Wellness',
      description: 'Expert-led, problem-focused yoga programs designed separately for men and women to help you feel stronger, healthier, and more confident — naturally.',
      men: {
        badge: "Men's Wellness",
        badgeIcon: maleIcon,
        title: ['Yoga for', "Men's", 'Wellness'],
        image: '/media/home-mens-yoga-lunge.webp',
        points: [
          { label: 'Better Stamina', icon: `${F}6b0532d5d40dd20617e28ad2/group-1597881038-1.png` },
          { label: 'Improved Performance', icon: `${F}6b0532d5d40dd20617e28ac8/group-1597881040-1.png` },
        ],
      },
      women: {
        badge: "Women's Wellness",
        badgeIcon: `${F}6b067c3d2c68ebcf46fa013a/group-1597881059-1.png`,
        title: ['Yoga for', "Women's", 'Wellness'],
        image: `${F}6b067c3dd40dd206170d9bfc/849714e4-6a3f-4361-9b90-75d865bd8ba3-1.png`,
        points: [
          { label: 'Healthy Weight', icon: `${F}6b0528e6306ac23751c809ae/group-1597881044.png` },
          { label: 'Hormonal Balance', icon: `${F}6b0528e62c68ebcf46cde65b/group-1597881060.png` },
        ],
      },
      features: [
        { lines: ['Gender-Specific', 'Expert Guidance'], icon: `${F}6b067f0da5ed2a404c0e2c94/gender-specific-expert-guidance-icon.svg` },
        { lines: ['Problem-Focused', 'Yoga Programs'], icon: `${F}6b067f0da5ed2a404c0e2c8c/problem-focused-yoga-programs-icon.svg` },
        { lines: ['100% Natural', '& Holistic Approach'], icon: `${F}6b067f0da5ed2a404c0e2ca2/100-natural-holistic-approach-icon.svg` },
        { lines: ['Experienced', 'Yoga Teachers from Rishikesh'], icon: `${F}6b067f0dd40dd206170e1319/experienced-yoga-teachers-from-rishikesh-icon.svg` },
      ],
    },
    programmes: [
      {
        background: mountains,
        badge: 'Live Classes',
        badgeIcon: 'video',
        title: 'Find the Right Yoga Programme for Your',
        titleAccent: 'Health Goals',
        description: "Every individual has different wellness needs. Explore guided live yoga programmes for men's and women's health, designed to fit your goals, comfort and lifestyle.",
        men: {
          icon: maleIcon,
          title: 'Men’s Live Classes',
          description: "Targeted yoga programmes for men's wellness, stamina and overall vitality.",
          button: 'Browse All Courses',
          href: '/live-classes',
          cards: [
            { title: 'Premature Ejaculation', description: 'Explore guided yoga, breathing and relaxation practices to develop better body awareness and support intimate wellness.', image: cards.warrior, button: 'Premature Ejaculation', href: '/premature-ejaculation' },
            { title: 'Erectile Dysfunction', description: 'Explore guided yoga, breathing and relaxation practices to manage stress, support overall health while addressing erection-related concerns', image: cards.meditation, button: 'Erectile Dysfunction', href: '/erectile-dysfunction' },
            { title: 'Healthy Weight Loss', description: 'Make movement a part of your daily routine with guided yoga sessions that support strength, flexibility and an active lifestyle', image: cards.squat, button: 'Healthy Weight Loss', href: '/healthy-weight-management' },
          ],
        },
        women: {
          icon: femaleIcon,
          title: 'Women’s Live Classes',
          description: "Specialized yoga programmes for women's hormonal, reproductive and overall wellness.",
          button: 'Browse All Courses',
          href: womensLivePath,
          cards: [
            { title: 'PCOS / PCOD-heading', description: 'Support hormonal health with guided yoga, breathing and mindful movement tailored to women with PCOS/PCOD.', image: cards.womanSeated, tags: [{ icon: 'leaf', label: 'Hormonal Balance' }, { icon: 'check', label: 'Better Cycles' }] },
            { title: 'Prenatal Yoga for Pregnancy', description: 'Enjoy a more mindful pregnancy journey with gentle yoga, calming breaths and movement tailored to your stage.', image: cards.womanBoat, tags: [{ icon: 'heart', label: 'Safe & Gentle' }, { icon: 'person', label: 'Pregnancy Support' }] },
            { title: "Women's Weight Loss", description: 'Move towards your fitness goals with guided yoga sessions that support an active lifestyle, improve flexibility and help build strength.', image: cards.womanSquat, tags: [{ icon: 'star', label: 'Healthy Weight' }, { icon: 'bolt', label: 'More Energy' }] },
          ],
        },
      },
      {
        background: mountains,
        badge: 'recorded Courses',
        badgeIcon: 'play',
        title: 'Your Yoga Practice,',
        titleAccent: 'Your Time, Your Pace.',
        description: "Can't join a live session? No worries! Access our guided yoga classes anytime, follow along from the comfort of your home and make wellness a part of your daily routine.",
        men: {
          icon: maleIcon,
          title: 'Men’s Recorded Courses',
          description: 'Expert-led, self-paced yoga courses for men’s wellness and overall vitality.',
          button: 'Browse All Courses',
          href: '/recorded-courses',
          cards: [
            { title: "Men's Wellness Course – Hindi", description: 'Apni health aur intimate wellness ko behtar samajhne ke liye seekhein yoga, breathing aur relaxation techniques, woh bhi apni bhasha mein.', image: cards.courseHindi, button: 'Men’s Recorded Courses', href: coursePath },
            { title: "Men's Wellness Course – English", description: "Learn practical yoga, breathing and relaxation techniques to support men's intimate wellness and build healthier daily habits.", image: cards.courseEnglish, button: 'Men’s Recorded Courses', href: coursePath },
          ],
        },
        women: {
          icon: femaleIcon,
          title: 'Women’s Recorded Courses',
          description: 'Specialized yoga courses for women’s hormonal health, fitness and overall wellness.',
          button: 'Browse All Courses',
          href: '/recorded-courses',
          cards: [
            { title: "Women's Weight Loss Yoga", description: 'Follow easy-to-access recorded yoga sessions anytime, from home, and work towards your fitness goals at your own pace.', image: cards.womanCalm, tags: [{ icon: 'play', label: 'Recorded Self-Paced' }] },
            { title: 'Yoga for PCOS / PCOD', description: 'Access recorded yoga and breathing sessions whenever it suits you, and make time for your PCOS/PCOD wellness routine.', image: cards.womanCobra, tags: [{ icon: 'play', label: 'Recorded Self-Paced' }] },
          ],
        },
      },
      {
        background: mountains,
        badge: '1:1 Consultation',
        badgeIcon: 'calendar',
        title: 'Every Concern Deserves the',
        titleAccent: "Right Guidance. Let's Find Yours.",
        description: "A simple conversation can bring clarity. Let's understand your needs and find the right yoga programme for you.",
        men: {
          icon: maleIcon,
          title: 'Men’s Consultation',
          description: 'Personalized guidance for men’s wellness and performance concerns.',
          button: 'Browse All Courses',
          href: '/consultation',
          cards: [
            { title: 'Premature Ejaculation (PE)', description: 'Get a private space to discuss your concerns and explore the right wellness approach.', image: cards.bridge, button: 'Book Consultation', href: '/premature-ejaculation#plans' },
            { title: 'Erectile Dysfunction (ED)', description: 'Talk through your concerns and get personalised guidance for your intimate wellness journey.', image: cards.bridge2, button: 'Book Consultation', href: '/erectile-dysfunction#plans' },
            { title: 'Weight Loss Consultation', description: 'Share your fitness goals and get guidance on a yoga routine that fits your lifestyle.', image: cards.balance, button: 'Book Consultation', href: '/consultation' },
          ],
        },
        women: {
          icon: femaleIcon,
          title: 'Women’s Consultation',
          description: 'Personalized guidance for women’s hormonal, fertility and overall wellness.',
          button: 'Browse All Courses',
          href: '/consultation',
          cards: [
            { title: 'PCOS / PCOD Consultation', description: 'Talk about your hormonal health concerns and find guidance that fits your wellness needs.', image: cards.womanSeated, tags: [{ icon: 'calendar', label: 'Book Consultation' }] },
            { title: "Women's Weight Loss", description: 'Share your fitness goals and discover a personalised approach to healthy weight management.', image: cards.womanBoat, tags: [{ icon: 'calendar', label: 'Book Consultation' }] },
            { title: 'Pregnancy Wellness', description: 'Discuss your pregnancy wellness needs and explore gentle, pregnancy - appropriate yoga guidance.', image: cards.womanSquat, tags: [{ icon: 'calendar', label: 'Book Consultation' }] },
          ],
        },
      },
    ],
    batches: {
      eyebrow: 'Regular Live Classes',
      title: 'Join our daily live yoga classes',
      live: 'Live',
      groups: [
        { title: 'Morning Batches', icon: 'sun', rows: [{ time: '6:00 AM', name: 'Morning Power Batch' }, { time: '7:30 AM', name: 'Sunrise Stamina Batch' }] },
        { title: 'Evening Batches', icon: 'sun', rows: [{ time: '7:00 PM', name: 'Evening Stamina Batch' }, { time: '8:00 PM', name: 'Evening Wind-Down Batch' }] },
      ],
    },
    why: {
      eyebrow: 'Why myfityoga',
      title: 'A premium wellness platform, built for real life',
      description: 'Not every person needs the same yoga plan. Book a consultation and receive a personalized roadmap based on your health goals.',
      cards: [
        { title: 'Expert Teachers', description: 'Certified professionals with years of experience.', icon: `${A}6a75ab4e9a9c7792eae139da.svg` },
        { title: 'Live Daily Classes', description: 'Attend sessions from anywhere in the world.', icon: `${A}6a75ab4e9994d35aa04fab1e.svg` },
        { title: 'Problem-Based Programs', description: 'Designed around real health goals.', icon: `${A}6a75ab5293d7c0d3c52df032.svg` },
        { title: 'Recorded Learning', description: 'Learn anytime with lifetime access.', icon: `${A}6a75ab5178cdd940a001cec2.svg` },
        { title: 'Personal Guidance', description: 'Private coaching available on demand.', icon: `${A}6a75ab4e9994d35aa04fab2b.svg` },
        { title: 'Flexible Timings', description: 'Morning and evening batches.', icon: `${A}6a75ab4e9994d35aa04fab15.svg` },
        { title: 'Affordable Pricing', description: 'Programs for every budget.', icon: `${A}6a75ab4e88808720198c4702.svg` },
        { title: 'Recorded Learning', description: 'Programs for every budget.\nCommunity Support', icon: `${A}6a75ab4e88808720198c46fc.svg` },
      ],
    },
    coaches: {
      eyebrow: 'Personal Coaching',
      title: 'Work one-on-one with expert teachers',
      description: 'Need personalized attention? Book private sessions with experienced teachers who specialize in different health conditions and yoga styles.',
      button: 'Meet All Teachers',
      href: '',
      cards: [
        { name: 'Mandeep Singh', rating: '4.9', role: 'Lead Yoga Instructor', bio: 'Lead Yoga Instructor specializing in Vinyasa, Ashtanga, Power Yoga, Meditation, Pranayama, with experience across 7 countries.', image: `${F}6afaab4ba30b968e3fbb8da7/1-7.png` },
        { name: 'Gurdeep Singh', rating: '5.0', role: 'Yoga Instructor', bio: 'Yoga Instructor with 8+ years of experience, 500-hour certification, and PG Diploma in Yoga. State & National Yoga Champion.', image: `${F}6afaab4bfdf6b54fd7620298/3-4.png` },
        { name: 'Aarti', rating: '4.9', role: 'Yoga Instructor', bio: 'Certified Yoga Instructor with 8 years of experience, 500-hour training, and PG Diploma in Yoga. State & National Yoga Champion.', image: `${F}6afaab4b77a01e46221e6b61/4-2.png` },
        { name: 'Sunil Kumar', rating: '4.9', role: 'Yoga & Pilates Instructor', bio: 'Yoga & Pilates Instructor with 14 years of experience, specializing in fitness, flexibility, strength, posture, and mobility.', image: `${F}6afaab4b77a01e46221e6b6b/2-5.png` },
      ],
    },
    stories: {
      eyebrow: 'Success Stories',
      title: 'Real people. Real transformations.',
      description: 'Thousands of students have improved their health through consistent yoga practice with myfityoga.',
      videos: [
        testimonial('6afc3cc13589612e6896410f/1d4a3ded0e6f48deabb5fd963656ce98.mov'),
        testimonial('6afc3cc177a01e46224cf3ab/774f33ffdae24d4bb0d64f4efba59fd0.mov'),
        testimonial('6afc3cc1fdf6b54fd7905e00/d864a620a8434a6886b80128eddc3e7c.mov'),
        testimonial('6afc3f877c3b573a62a30b62/dd88e7d28650499bbff582140ecbc8ed.mov'),
      ],
      stats: [
        { value: '10,000+', label: 'Happy Students', icon: `${A}6a75888178cdd940a0a30107.svg` },
        { value: '4.9★', label: 'Average Rating', icon: `${A}6a758b0df7e9b8f6d5493e44.svg` },
        { value: '95%', label: 'Completion Rate', icon: `${A}6a758b0d78cdd940a0a881ae.svg` },
        { value: '30+', label: 'Countries', icon: `${A}6a758b0d78cdd940a0a881b3.svg` },
      ],
      quoteIcon: `${A}6a75946b78cdd940a0bfa0ff.svg`,
      personIcon: `${A}6a75888178cdd940a0a30107.svg`,
      reviews: [
        { quote: '“The Weight Loss Program changed how I feel about my body. Morning classes fit perfectly into my routine.”', name: 'Priya · Delhi', result: 'Lost 8 kg in 4 months', rating: 5 },
        { quote: "“After years of desk work, I could barely bend. In 6 weeks of Back Pain Yoga, I'm pain-free.”", name: 'Rahul · Bangalore', result: 'Back Pain Recovery', rating: 5 },
        { quote: '“The PCOS specialist teacher understood exactly what I needed. My cycles are regular now.”', name: 'Anita · Mumbai', result: 'PCOS Improved', rating: 5 },
      ],
    },
    startToday: {
      eyebrow: 'Start Today',
      image: `${A}6a7978ae5a64f2b567ea795f.png`,
      title: 'Your health journey starts today.',
      description: "Whether you're looking to lose weight, reduce stress, recover from pain, or simply build a healthier lifestyle — YOGASATU has a program designed for you.",
      buttons: [
        { label: 'Take Quiz Now', href: '/quiz-female' },
        { label: 'Take the Men’s Quiz', href: '/quiz' },
      ],
      points: ['Beginner Friendly', 'Flexible Timings', 'Expert Teachers', 'WhatsApp Support'],
    },
    faq: {
      eyebrow: 'FAQ',
      title: 'Frequently asked questions',
      description: 'Everything you need to know before starting your yoga journey.',
      items: [
        { question: 'Are the live classes beginner friendly?', answer: 'Yes. Every regular live class is designed for beginners as well as intermediate practitioners. Teachers explain every posture step by step.' },
        { question: 'How long is each class?', answer: 'Every regular live class runs for 45 minutes.' },
        { question: 'How many live classes are available daily?', answer: 'We run 8 regular live classes daily, Monday to Saturday, across morning and evening batches.' },
        { question: 'Can I change my class timing?', answer: 'Yes. Members can attend any available batch according to their schedule.' },
        { question: 'What happens if I miss a live class?', answer: 'Depending on your membership plan, you may receive access to the class recording or join another available batch.' },
        { question: 'How are problem-specific programs different?', answer: 'They follow a structured curriculum designed for a particular health concern like weight loss, PCOS, back pain, thyroid, diabetes, stress or meditation.' },
        { question: 'Can I learn at my own pace with recorded courses?', answer: 'Yes. Every recorded course includes lifetime access on mobile, tablet, laptop and desktop.' },
        { question: 'Can I choose my personal coach?', answer: 'Absolutely. Browse teacher profiles and book based on specialization, language and availability.' },
        { question: 'What payment methods do you accept?', answer: 'UPI, Credit/Debit Card, Net Banking, Wallets and Razorpay. International students can pay in their local currency.' },
      ],
    },
    instagram,
  },
}
