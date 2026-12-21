const question = (prompt, options) => ({ prompt, options })

export const womenIntro = [
  question("Aap kis health ya fitness concern ke liye yoga guidance chahti hain?", ["PCOS / PCOD", "Irregular Periods / Period Pain", "Pregnancy / Prenatal Yoga", "Weight Loss", "Menopause Wellness", "Hormonal Wellness / Not Sure"]),
  question("Aap currently married hain?", ["Haan, married hoon", "Nahi, unmarried hoon", "Prefer not to say"]),
]

const pcos = [
  question("Kya aapko PCOS / PCOD diagnose hua hai?", ["Haan, PCOS diagnose hua hai", "Haan, PCOD diagnose hua hai", "Symptoms hain, but diagnosis nahi hua", "Sure nahi hoon"]),
  question("Aapko periods se related kya difficulty hoti hai?", ["Periods irregular hain", "Periods miss ho jaate hain", "Periods ke time zyada pain hota hai", "Periods mostly regular hain", "Other concerns"]),
  question("Kya aapko PCOS / PCOD se related koi aur symptoms experience hote hain?", ["Weight gain", "Acne / Skin problems", "Excess facial hair", "Hair fall", "Multiple symptoms", "None of these"]),
  question("Aapko ye concerns kab se hain?", ["Less than 6 months", "6 months – 1 year", "More than 1 year", "Not sure"]),
  question("Kya ye concerns aapke daily routine ya confidence ko affect karte hain?", ["Bilkul nahi", "Thoda", "Kaafi", "Bahut zyada"]),
  question("Aap sabse zyada kya improve karna chahti hain?", ["Better menstrual health", "Weight management", "Hormonal wellness", "Overall fitness and flexibility", "Better energy and confidence"]),
]

const pcosMarried = pcos.map((item, index) => index === 4
  ? { ...item, prompt: "Kya aapka PCOS / PCOD aapke daily routine ya confidence ko affect karta hai?" }
  : item)

const periods = [
  question("Aapko periods ke time sabse zyada kya problem hoti hai?", ["Severe period cramps", "Irregular periods", "Heavy bleeding", "Bloating and discomfort", "Mood changes", "Multiple symptoms"]),
  question("Ye problems kitni baar experience hoti hain?", ["Every month", "Most months", "Occasionally", "Rarely"]),
  question("Aapka menstrual cycle generally kaisa rehta hai?", ["Regular", "Irregular", "Kabhi regular, kabhi irregular", "Not sure"]),
  question("Period pain ya discomfort aapki daily activities ko kitna affect karta hai?", ["Bilkul nahi", "Thoda", "Kaafi", "Bahut zyada"]),
  question("Kya aapne kabhi period-related concerns ke liye doctor se consult kiya hai?", ["Haan", "Nahi", "Currently consulting", "Prefer not to say"]),
  question("Aap sabse zyada kya improve karna chahti hain?", ["Reduce menstrual discomfort", "Better cycle awareness", "Improve flexibility and relaxation", "Better energy and overall wellness"]),
]

const prenatal = [
  question("Are you currently pregnant?", ["Yes", "Planning pregnancy", "Not sure", "Prefer not to say"]),
  question("If pregnant, which stage of pregnancy are you in?", ["First trimester (1–3 months)", "Second trimester (4–6 months)", "Third trimester (7–9 months)", "Not applicable"]),
  question("Have you discussed starting yoga or physical activity with your healthcare provider?", ["Yes, and I have approval", "Yes, but I have been advised to modify activities", "Not yet", "Not sure"]),
  question("What would you mainly like support with during pregnancy?", ["Gentle movement and flexibility", "Breathing and relaxation", "Managing everyday discomfort", "Staying physically active", "Preparing for childbirth"]),
  question("Have you been advised to avoid or restrict physical activity during pregnancy?", ["Yes", "No", "Not sure", "Prefer to discuss privately"]),
  question("What type of yoga guidance are you looking for?", ["Gentle prenatal yoga", "Breathing and relaxation", "Pregnancy-specific stretching", "Complete prenatal wellness routine"]),
]

const weight = [
  question("Aapka main fitness goal kya hai?", ["Overall weight loss", "Belly fat management", "Improve body strength", "Improve flexibility", "Overall fitness"]),
  question("Aapne recently apne weight mein kya change notice kiya hai?", ["Weight gradually increase hua hai", "Weight same bana hua hai", "Weight reduce karne mein difficulty ho rahi hai", "Recently weight change hua hai", "Not sure"]),
  question("Aap currently kitni physical activity karti hain?", ["Regular exercise", "Occasionally exercise", "Walking only", "Currently no physical activity"]),
  question("Aapki daily routine kaisi hai?", ["Mostly sitting / desk work", "Active throughout the day", "Household activities", "Mixed routine"]),
  question("Kya aapki sleep aur energy generally theek rehti hai?", ["Yes, both are good", "Sleep is irregular", "Energy low rehti hai", "Both need improvement"]),
  question("Aap kis type ka fitness improvement chahti hain?", ["Sustainable weight management", "Better flexibility", "Improve strength and stamina", "Better energy and fitness", "Complete body wellness"]),
]

const menopause = [
  question("Kya aap menopause ke kis stage mein hain?", ["Perimenopause (menstrual cycle mein changes)", "Menopause (periods 12 months se nahi aaye)", "Postmenopause", "Not sure"]),
  question("Aapko inmein se kaun se changes experience hote hain?", ["Hot flashes or night sweats", "Sleep disturbances", "Mood changes", "Joint pain or stiffness", "Weight changes", "Multiple symptoms"]),
  question("Ye symptoms aapki daily life ko kitna affect karte hain?", ["Bilkul nahi", "Thoda", "Kaafi", "Bahut zyada"]),
  question("Aapki sleep aur energy levels kaise hain?", ["Dono achhe hain", "Sleep irregular hai", "Energy low rehti hai", "Dono affect ho rahe hain"]),
  question("Kya aapne menopause-related concerns ke liye doctor se consult kiya hai?", ["Haan", "Nahi", "Currently consulting", "Prefer not to say"]),
  question("Aap sabse zyada kya improve karna chahti hain?", ["Better sleep and relaxation", "Manage everyday discomfort", "Improve strength and flexibility", "Better energy and mood", "Overall wellness"]),
]

const hormonal = [
  question('Aapko abhi kis cheez mein sabse zyada support chahiye?', ['Cycle awareness', 'Sleep and relaxation', 'Better energy', 'General fitness', 'Not sure']),
  question('Aapki current activity level kya hai?', ['Regular exercise', 'Occasional exercise', 'Walking only', 'Currently inactive']),
  question('Kya aapne pehle yoga try kiya hai?', ['Regularly practice karti hoon', 'Kabhi kabhi', 'Nahi, main beginner hoon']),
  question('Aap kitni baar yoga practice karna chahti hain?', ['Once a week', 'Two or three times a week', 'Most days', 'Not sure']),
  question('Aapko kis tarah ki guidance pasand hai?', ['Gentle movement', 'Breathing and relaxation', 'Strength and flexibility', 'Help choosing a routine']),
  question('Aapka main wellness goal kya hai?', ['Better energy', 'Better sleep', 'Build a consistent routine', 'Overall wellness']),
]

export function womenBranch(concern, relationship) {
  const questions = [relationship === 0 ? pcosMarried : pcos, periods, prenatal, weight, menopause, hormonal]
  return questions[concern] ?? []
}
