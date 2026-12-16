import { F } from './cdn.js'
import { cards, femaleIcon, maleIcon } from './shared.js'

export default {
  slug: 'live-classes',
  type: 'live',
  name: 'Live Classes',
  seo: {
    title: 'Live Yoga Classes for Men & Women | MyFitYoga',
    description: "Join expert-led, interactive yoga classes designed for men's and women's specific wellness goals.",
  },
  content: {
    hero: {
      background: `${F}6b0fc6d5927691569c18fd1e/9eadc7df-3867-4c4f-89a7-ee7477700b7d-1.png`,
      badge: 'Live Yoga Classes',
      title: 'Experience the Energy of Live',
      titleAccent: 'Yoga Classes',
      description: "Join expert-led, interactive yoga classes designed for men's and women's specific wellness goals, in a live and supportive environment.",
      menButton: 'Men’s Live Classes',
      menIcon: maleIcon,
      womenButton: 'Women’s Live Classes',
      womenIcon: femaleIcon,
    },
    men: {
      background: `${F}6b0ffb136d2744341e7c1079/frame-2147224492.png`,
      icon: maleIcon,
      title: 'Men’s Live Classes',
      description: "Targeted, expert-led live yoga classes for men's wellness, performance and overall vitality.",
      cards: [
        { title: 'Premature Ejaculation', description: 'Build better control, improve confidence long-term sexual wellness.', image: cards.warrior, button: 'Live Classes', href: '/premature-ejaculation' },
        { title: 'Erectile Dysfunction', description: 'Support natural strength, blood flow and overall performance.', image: cards.bridge, button: 'Live Classes', href: '/erectile-dysfunction' },
        { title: 'Healthy Weight Management', description: 'Burn fat, build strength and stay active with a guided yoga routine.', image: cards.squat, button: 'Live Classes', href: 'https://www.myfityoga.com/healthy-weight-management' },
        { title: 'Low Stamina', description: 'Improve energy, endurance and physical performance naturally.', image: cards.balance, button: 'Live Classes', href: '/stamina-yoga' },
        { title: "Men's Fertility", description: 'Support reproductive wellness and overall hormonal balance.', image: cards.meditation, button: 'Live Classes', href: 'https://www.myfityoga.com/mens-fertility' },
      ],
    },
    women: {
      background: `${F}6b0ffb136afbbd33f332888b/frame-2147224493.png`,
      icon: femaleIcon,
      title: 'Women’s Live Classes',
      description: "Specialized yoga programmes for women's hormonal, reproductive and overall wellness.",
      cards: [
        { title: 'PCOS / PCOD-heading', description: 'Support hormonal balance, reduce symptoms & improve overall wellness.', image: cards.womanSeated, button: 'Live Classes', href: '' },
        { title: 'Prenatal Yoga for Pregnancy', description: 'Stay active, reduce discomfort and prepare for a healthy pregnancy.', image: cards.womanBoat, button: 'Live Classes', href: '' },
        { title: "Women's Weight Loss", description: 'Manage weight, boost metabolism and improve flexibility and strength.', image: cards.womanSquat, button: 'Live Classes', href: '' },
        { title: 'Menstrual Health & Period Pain', description: 'Reduce menstrual discomfort, balance hormones and improve overall well-being.', image: cards.womanCalm, button: 'Live Classes', href: '' },
        { title: 'Menopause Wellness', description: 'Ease symptoms, support hormonal balance and feel more energetic and calm.', image: cards.womanCobra, button: 'Live Classes', href: '' },
      ],
    },
  },
}
