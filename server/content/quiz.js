export const quizPlan = { planId: 'quiz-consultation', name: '1:1 Consultation', price: 49 }

export default {
  slug: 'quiz', type: 'quiz', name: '2-Minute Quiz',
  seo: { title: '2-Minute Wellness Quiz | MyFitYoga', description: 'Take the MyFitYoga wellness assessment.' },
  content: {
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
