export const quizPlan = { planId: 'quiz-consultation', keyword: 'consultation', name: '1:1 Consultation', price: 49 }
export const femaleQuizPlan = { ...quizPlan, price: 48 }

export default {
  slug: 'quiz', type: 'quiz', name: '2-Minute Quiz',
  seo: { title: '2-Minute Wellness Quiz | MyFitYoga', description: 'Take the MyFitYoga wellness assessment.' },
  content: {
    consultationPlan: quizPlan,
    image: '/media/quiz/consultation.webp',
    concernImages: {
      timing: '/media/quiz/timing.webp',
      erection: '/media/quiz/erection.webp',
      stamina: '/media/quiz/stamina.webp',
    },
    imageAlt: 'A MyFitYoga consultant and student on a video call',
    titleStart: 'Kya aap apni',
    titleAccent: 'Bed Ki Performance',
    titleEnd: 'ko lekar unsure rehte hain?',
    subtitle: 'Take the 2-Minute Quiz',
    description: 'Get clarity and find right solution with yoga',
    button: 'Take the Quiz Now',
  },
}

export const femaleQuiz = {
  slug: 'quiz-female', type: 'quiz', name: 'Women’s Wellness Quiz',
  seo: { title: 'Women’s Wellness Quiz | MyFitYoga', description: 'Explore personalised yoga guidance for menstrual wellness, pregnancy, fitness and menopause.' },
  content: {
    consultationPlan: femaleQuizPlan,
    quizTitle: 'MyFitYoga – Women’s Wellness Quiz',
    image: '/media/quiz/women-wellness.webp',
    imageAlt: 'A woman seated on a yoga mat with her hands over her chest and abdomen',
    titleStart: 'Kya Aap Apni',
    titleAccent: 'Body Ke Changes',
    titleEnd: 'Ko Lekar Confused Hain?',
    subtitle: 'Take the 2-Minute Quiz',
    description: 'PCOS, period pain, weight changes ya hormonal health?',
    highlights: [
      { icon: 'uterus', value: '650', label: 'Women have already taken this quiz' },
      { icon: 'growth', value: '430', label: 'Women cured their problems with yoga' },
    ],
    button: 'Take Quiz Now',
    resultTitle: 'Start with a 1:1 Consultation',
    resultButton: 'Click Here To Pay',
    recommendations: [
      'Discuss your PCOS / PCOD concerns and wellness goals with a yoga instructor.',
      'Explore gentle movement and relaxation with guidance tailored to your menstrual wellness goals.',
      'Discuss gentle prenatal yoga with an instructor who can work within your healthcare provider’s advice.',
      'Explore a yoga routine that fits your activity level and healthy weight management goals.',
      'Discuss a yoga routine focused on the movement, strength and relaxation goals you chose.',
      'Start with a yoga consultation to choose a routine that fits your wellness goals.',
    ],
    prenatalCheck: 'Check with your healthcare provider before starting prenatal yoga. Share any activity restrictions with your instructor.',
  },
}
