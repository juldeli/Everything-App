// Where the health facts in our own apps come from (22 December 2026, rows 2.8 and 5.4 of tests/launch.md).
//
// One fixed list: who publishes the page, its title as it stands there, and its address. Every one was opened and read on
// 22 December 2026 (PubMed's asks for a robot check, so that summary was read at Europe PMC), and every health line in the apps
// was written from what is on it, in our own shorter words. A page on the kit names only the id (its own list, "ui-sources",
// holds what to show), so no address stands in an app: a tap in Sources sends the id up, and our own page opens what is written
// here and nothing else (AppFrame.tsx, 'open').
//
// `node scripts/check-catalog.mjs` fails when a page names an id, a title or a publisher that is not here, or when one here is
// named by no page. `python3 tests/health.py --links` asks every address whether it is still there (it needs the internet).
export type Source = { by: string; title: string; url: string };

export const SOURCES: Readonly<Record<string, Source>> = {
  // periods
  'nhs-periods': { by: 'NHS', title: 'Periods', url: 'https://www.nhs.uk/conditions/periods/' },
  'nhs-irregular-periods': { by: 'NHS', title: 'Irregular periods', url: 'https://www.nhs.uk/symptoms/irregular-periods/' },
  'nhs-cycle': { by: 'NHS', title: 'Periods and fertility in the menstrual cycle', url: 'https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/' },
  'nhs-period-pain': { by: 'NHS', title: 'Period pain', url: 'https://www.nhs.uk/symptoms/period-pain/' },
  'nhs-pms': { by: 'NHS', title: 'PMS (premenstrual syndrome)', url: 'https://www.nhs.uk/conditions/pre-menstrual-syndrome/' },
  'nhs-period-problems': { by: 'NHS', title: 'Period problems', url: 'https://www.nhs.uk/conditions/periods/period-problems/' },
  'nhs-missed-periods': { by: 'NHS', title: 'Missed or late periods', url: 'https://www.nhs.uk/symptoms/missed-or-late-periods/' },
  'nhs-headaches': { by: 'NHS', title: 'Headaches', url: 'https://www.nhs.uk/symptoms/headaches/' },
  'nhs-bloating': { by: 'NHS', title: 'Bloating', url: 'https://www.nhs.uk/symptoms/bloating/' },
  'nhs-back-pain': { by: 'NHS', title: 'Back pain', url: 'https://www.nhs.uk/conditions/back-pain/' },
  'nhs-breast-pain': { by: 'NHS', title: 'Breast pain', url: 'https://www.nhs.uk/symptoms/breast-pain/' },
  // weight
  'nhs-bmi': { by: 'NHS', title: 'Calculate your body mass index (BMI)', url: 'https://www.nhs.uk/health-assessment-tools/calculate-your-body-mass-index/' },
  'nhs-overweight': { by: 'NHS', title: 'Overweight and obesity in adults', url: 'https://www.nhs.uk/conditions/overweight-and-obesity/' },
  'nhs-waist': { by: 'NHS', title: 'Calculate your waist to height ratio', url: 'https://www.nhs.uk/health-assessment-tools/calculate-your-waist-to-height-ratio' },
  'bhf-waist': { by: 'British Heart Foundation', title: 'Why your waist size matters', url: 'https://www.bhf.org.uk/informationsupport/heart-matters-magazine/medical/measuring-your-waist' },
  'nhs-malnutrition': { by: 'NHS', title: 'Malnutrition', url: 'https://www.nhs.uk/conditions/malnutrition/' },
  // calories (and nhs-overweight, nhs-malnutrition, above)
  'mifflin': { by: 'American Journal of Clinical Nutrition, 1990', title: 'A new predictive equation for resting energy expenditure in healthy individuals', url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/' },
  'mhcc-calories': { by: 'Mt. Hood Community College', title: 'Assessing Caloric Balance', url: 'https://mhcc.pressbooks.pub/hpe295ed2/chapter/assessing-caloric-balance/' },
  'hall-kilo': { by: 'International Journal of Obesity', title: 'What is the required energy deficit per unit weight loss?', url: 'https://www.nature.com/articles/0803720' },
  'harvard-calories': { by: 'Harvard Health Publishing', title: 'Calorie counting made easy', url: 'https://www.harvardhealth.org/healthy-aging-and-longevity/calorie-counting-made-easy' },
  'phe-energy': { by: 'Public Health England', title: 'Government Dietary Recommendations', url: 'https://assets.publishing.service.gov.uk/media/5a749fece5274a44083b82d8/government_dietary_recommendations.pdf' },
  'umn-balance': { by: 'University of Minnesota', title: 'Balancing Food Choices', url: 'https://open.lib.umn.edu/sleepeatandexercise/chapter/balancing-food-choices/' },
  'nhs-gain': { by: 'NHS', title: 'Healthy ways to gain weight', url: 'https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/healthy-ways-to-gain-weight/' },
  'compendium': { by: 'Compendium of Physical Activities', title: '2024 Adult Compendium', url: 'https://pacompendium.com/' },
  // fasting
  'nccih-fasting': { by: 'NCCIH, part of the US National Institutes of Health', title: '“Detoxes” and “Cleanses”: What You Need To Know', url: 'https://www.nccih.nih.gov/health/detoxes-and-cleanses-what-you-need-to-know' },
  'hd-fasting': { by: 'healthdirect, Australia’s public health service', title: 'Intermittent fasting', url: 'https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/intermittent-fasting' },
  'mgb-fasting': { by: 'Mass General Brigham', title: 'Intermittent Fasting Benefits, Risks, and How it Works', url: 'https://www.massgeneralbrigham.org/en/health-wellness/pros-and-cons-of-intermittent-fasting' },
  'nhs-drinks': { by: 'NHS', title: 'Water, drinks and hydration', url: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/' },
  'beat-helpline': { by: 'Beat, the eating disorder charity', title: 'I need support now', url: 'https://www.beateatingdisorders.org.uk/get-information-and-support/get-help-for-myself/support-now/' },
  // water (and nhs-drinks, above)
  'bda-fluid': { by: 'British Dietetic Association', title: 'Fluid (water and drinks) and hydration', url: 'https://www.bda.uk.com/resource/fluid-water-drinks.html' },
  'efsa-caffeine': { by: 'European Food Safety Authority', title: 'Caffeine', url: 'https://www.efsa.europa.eu/en/topics/topic/caffeine' },
  'nhs-pregnancy-foods': { by: 'NHS', title: 'Foods to avoid in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/' },
  'nhs-sugar': { by: 'NHS', title: 'Sugar: the facts', url: 'https://www.nhs.uk/live-well/eat-well/food-types/how-does-sugar-in-our-diet-affect-our-health/' },
  // sleep
  'nhs-insomnia': { by: 'NHS', title: 'Insomnia', url: 'https://www.nhs.uk/conditions/insomnia/' },
  'nhs-sleep-better': { by: 'NHS Every Mind Matters', title: 'Fall asleep faster and sleep better', url: 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/' },
  'sleep-charity-room': { by: 'The Sleep Charity', title: 'Sleep Environment', url: 'https://thesleepcharity.org.uk/adults/sleep-environment/' },
  // quit
  'nhs-quit-smoking': { by: 'NHS Better Health', title: 'Quit smoking', url: 'https://www.nhs.uk/better-health/quit-smoking/' },
  'nhs-quit-benefits': { by: 'NHS Better Health', title: 'Benefits of quitting smoking', url: 'https://www.nhs.uk/better-health/quit-smoking/why-quit-smoking/benefits-of-quitting-smoking/' },
  'nhs-nicotine': { by: 'NHS Better Health', title: 'Managing nicotine withdrawal symptoms', url: 'https://www.nhs.uk/better-health/quit-smoking/staying-smoke-free/managing-nicotine-withdrawal-symptoms/' },
  'acuk-break': { by: 'Alcohol Change UK', title: 'What happens to your body when you take a break from alcohol?', url: 'https://alcoholchange.org.uk/alcohol-facts/fact-sheets/what-happens-to-your-body-when-you-take-a-break-from-alcohol' },
  'nhs-alcohol-support': { by: 'NHS', title: 'Alcohol support', url: 'https://www.nhs.uk/live-well/alcohol-advice/alcohol-support/' },
  'rcpsych-cannabis': { by: 'Royal College of Psychiatrists', title: 'Cannabis and mental health', url: 'https://www.rcpsych.ac.uk/patients-and-carers/mental-illnesses-and-mental-health-problems/cannabis-and-mental-health' },
  // skincare
  'nhs-acne': { by: 'NHS', title: 'Acne', url: 'https://www.nhs.uk/conditions/acne/' },
  'nhs-sunscreen': { by: 'NHS', title: 'Sunscreen and sun safety', url: 'https://www.nhs.uk/live-well/seasonal-health/sunscreen-and-sun-safety/' },
  'nhs-moles': { by: 'NHS', title: 'Moles', url: 'https://www.nhs.uk/conditions/moles/' },
  'nhs-anaphylaxis': { by: 'NHS', title: 'Anaphylaxis', url: 'https://www.nhs.uk/conditions/anaphylaxis/' },
  'bumps-retinoids': { by: 'UK Teratology Information Service', title: 'Retinoid gels and creams', url: 'https://www.medicinesinpregnancy.org/leaflets-a-z/isotretinoin-gel/' },
  'aad-retinol': { by: 'American Academy of Dermatology', title: 'Retinoid or retinol?', url: 'https://www.aad.org/public/everyday-care/skin-care-secrets/anti-aging/retinoid-retinol' },
  'aad-patch': { by: 'American Academy of Dermatology', title: 'How to test skin care products', url: 'https://www.aad.org/public/everyday-care/skin-care-secrets/prevent-skin-problems/test-skin-care-products' },
  'aad-dry': { by: 'American Academy of Dermatology', title: 'Tips for relieving dry skin', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/dry/dermatologists-tips-relieve-dry-skin' },
  'dermnet-aha': { by: 'DermNet', title: 'Alpha hydroxy acid facial treatments', url: 'https://dermnetnz.org/topics/alpha-hydroxy-acid-facial-treatments' },
  'fda-aha': { by: 'US Food and Drug Administration', title: 'Alpha Hydroxy Acids', url: 'https://www.fda.gov/cosmetics/cosmetic-ingredients/alpha-hydroxy-acids' },
  'dermnet-salicylic': { by: 'DermNet', title: 'Salicylic acid', url: 'https://dermnetnz.org/topics/salicylic-acid' },
  'dermnet-benzoyl': { by: 'DermNet', title: 'Benzoyl peroxide', url: 'https://dermnetnz.org/topics/benzoyl-peroxide' },
  'dermnet-azelaic': { by: 'DermNet', title: 'Azelaic acid', url: 'https://dermnetnz.org/topics/azelaic-acid' },
  'dermnet-niacinamide': { by: 'DermNet', title: 'Nicotinamide', url: 'https://dermnetnz.org/topics/nicotinamide' },
  'dermnet-vitamin-c': { by: 'DermNet', title: 'Vitamin C cream', url: 'https://dermnetnz.org/topics/topical-vitamin-c' },
  'dermnet-melasma': { by: 'DermNet', title: 'Melasma', url: 'https://dermnetnz.org/topics/melasma' },
  'dermnet-moisturisers': { by: 'DermNet', title: 'Emollients and moisturisers', url: 'https://dermnetnz.org/topics/emollients-and-moisturisers' },
  'dermnet-fragrance': { by: 'DermNet', title: 'Fragrance allergy', url: 'https://dermnetnz.org/topics/fragrance-allergy' },
  // baby
  'nhs-fever': { by: 'NHS', title: 'High temperature (fever) in children', url: 'https://www.nhs.uk/symptoms/fever-in-children/' },
  'nhs-urgent-baby': { by: 'NHS', title: 'When to get urgent medical help for babies and children under 5', url: 'https://www.nhs.uk/baby/health/when-to-get-urgent-medical-help-for-babies-and-children-under-5/' },
  'nhs-nappy': { by: 'NHS', title: 'How to change your baby’s nappy', url: 'https://www.nhs.uk/baby/caring-for-a-newborn/how-to-change-your-babys-nappy/' },
  'nhs-jaundice': { by: 'NHS', title: 'Jaundice in babies', url: 'https://www.nhs.uk/conditions/jaundice-in-babies/' },
  'nhs-baby-allergies': { by: 'NHS', title: 'Food allergies in babies and young children', url: 'https://www.nhs.uk/baby/weaning-and-feeding/food-allergies-in-babies-and-young-children/' },
  'nhs-baby-weight': { by: 'NHS', title: 'Your baby’s weight and height', url: 'https://www.nhs.uk/baby/babys-development/height-weight-and-reviews/baby-height-and-weight/' },
  'who-growth': { by: 'World Health Organization', title: 'Child growth standards', url: 'https://www.who.int/tools/child-growth-standards/standards' },
  'rcpch-growth': { by: 'Royal College of Paediatrics and Child Health', title: 'UK-WHO growth charts, 0 to 4 years', url: 'https://www.rcpch.ac.uk/resources/uk-who-growth-charts-0-4-years' },
  'nhs-teething': { by: 'NHS', title: 'Baby teething symptoms', url: 'https://www.nhs.uk/baby/babys-development/teething/baby-teething-symptoms/' },
  'whittington-firsts': { by: 'Whittington Health NHS Trust', title: 'Early Development', url: 'https://www.whittington.nhs.uk/default.asp?c=46649' },
  'schn-firsts': { by: 'Sydney Children’s Hospitals Network', title: 'Milestones', url: 'https://www.schn.health.nsw.gov.au/kids-health-hub/growth-and-development/babies/milestones' },
  // pregnancy (and nhs-pregnancy-foods, above)
  'nhs-pregnancy-weeks': { by: 'NHS Best Start in Life', title: 'Week-by-week guide to pregnancy', url: 'https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/' },
  'nhs-pregnancy-due': { by: 'NHS', title: 'Pregnancy due date calculator', url: 'https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/' },
  'nhs-pregnancy-care': { by: 'NHS', title: 'Antenatal (pregnancy) care and appointments', url: 'https://www.nhs.uk/pregnancy/your-pregnancy-care/your-antenatal-care-and-appointments/' },
  'nhs-pregnancy-scans': { by: 'NHS', title: 'Ultrasound scans in pregnancy', url: 'https://www.nhs.uk/pregnancy/your-pregnancy-care/ultrasound-scans/' },
  'nhs-pregnancy-vitamins': { by: 'NHS', title: 'Pregnancy vitamins and supplements', url: 'https://www.nhs.uk/pregnancy/keeping-well/pregnancy-vitamins-and-supplements/' },
  'nhs-pregnancy-alcohol': { by: 'NHS', title: 'Drinking alcohol while pregnant', url: 'https://www.nhs.uk/pregnancy/keeping-well/drinking-alcohol-while-pregnant/' },
  'nhs-pregnancy-exercise': { by: 'NHS', title: 'Exercise in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/exercise/' },
  'nhs-pregnancy-sleep': { by: 'NHS', title: 'Tiredness and sleep problems', url: 'https://www.nhs.uk/pregnancy/common-symptoms/tiredness/' },
  'nhs-pregnancy-sickness': { by: 'NHS', title: 'Vomiting and morning sickness', url: 'https://www.nhs.uk/pregnancy/common-symptoms/vomiting-and-morning-sickness/' },
  'nhs-pregnancy-severe-sickness': { by: 'NHS', title: 'Severe vomiting in pregnancy', url: 'https://www.nhs.uk/pregnancy/complications/severe-vomiting/' },
  'nhs-pregnancy-vaccines': { by: 'NHS', title: 'Vaccinations in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/vaccinations/' },
  'nhs-gestational-diabetes': { by: 'NHS', title: 'Gestational diabetes', url: 'https://www.nhs.uk/conditions/gestational-diabetes/' },
  'nhs-movements': { by: 'NHS', title: 'Your baby’s movements', url: 'https://www.nhs.uk/pregnancy/keeping-well/your-babys-movements/' },
  'nhs-labour': { by: 'NHS', title: 'Signs that labour has begun', url: 'https://www.nhs.uk/pregnancy/labour-and-birth/signs-that-labour-has-begun/' },
  'nhs-bleeding': { by: 'NHS', title: 'Vaginal bleeding in pregnancy', url: 'https://www.nhs.uk/pregnancy/common-symptoms/vaginal-bleeding/' },
  'nhs-pregnancy-stomach': { by: 'NHS', title: 'Stomach pain in pregnancy', url: 'https://www.nhs.uk/pregnancy/common-symptoms/stomach-pain/' },
  'nhs-pre-eclampsia': { by: 'NHS', title: 'Pre-eclampsia', url: 'https://www.nhs.uk/conditions/pre-eclampsia/' },
  'nhs-pregnancy-bp': { by: 'NHS', title: 'High blood pressure (hypertension) and pregnancy', url: 'https://www.nhs.uk/pregnancy/existing-health-conditions/high-blood-pressure/' },
  'nhs-pregnancy-itching': { by: 'NHS', title: 'Itching in pregnancy', url: 'https://www.nhs.uk/pregnancy/complications/itching-and-intrahepatic-cholestasis/' },
  'nhs-pregnancy-mental': { by: 'NHS', title: 'Mental health in pregnancy', url: 'https://www.nhs.uk/pregnancy/mental-health-in-pregnancy-and-after-the-birth/mental-health/' },
  'nhs-hospital-bag': { by: 'NHS Best Start in Life', title: 'Hospital bag checklist', url: 'https://www.nhs.uk/best-start-in-life/pregnancy/preparing-for-labour-and-birth/hospital-bag-checklist/' },
  'nhs-induction': { by: 'NHS', title: 'Inducing labour', url: 'https://www.nhs.uk/pregnancy/labour-and-birth/inducing-labour/' },
  'nhs-after-birth': { by: 'NHS', title: 'What happens straight after the birth?', url: 'https://www.nhs.uk/pregnancy/labour-and-birth/what-happens-straight-after/' },
  'gov-maternity': { by: 'GOV.UK', title: 'Pregnant employees’ rights', url: 'https://www.gov.uk/working-when-pregnant-your-rights' },
  // Baby, on a phone from the United States or Canada (read on 30 December 2026)
  'aap-fever': { by: 'American Academy of Pediatrics (AAP)', title: 'Fever: When to Call the Pediatrician', url: 'https://www.healthychildren.org/English/health-issues/conditions/fever/Pages/When-to-Call-the-Pediatrician.aspx' },
  'aap-solids': { by: 'American Academy of Pediatrics (AAP)', title: 'When Can Babies Start Solid Foods? Readiness & Feeding Tips', url: 'https://www.healthychildren.org/English/ages-stages/baby/feeding-nutrition/Pages/Starting-Solid-Foods.aspx' },
  // pregnancy, on a phone from the United States or Canada (read on 30 December 2026)
  'acog-blood-pressure': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'Preeclampsia and High Blood Pressure During Pregnancy', url: 'https://www.acog.org/womens-health/faqs/preeclampsia-and-high-blood-pressure-during-pregnancy' },
  'acog-labor': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'How to Tell When Labor Begins', url: 'https://www.acog.org/womens-health/faqs/how-to-tell-when-labor-begins' },
  'acog-preterm': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'Preterm Labor and Birth', url: 'https://www.acog.org/womens-health/faqs/preterm-labor-and-birth' },
  'acog-term': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'Definition of Term Pregnancy', url: 'https://www.acog.org/clinical/guidance/committee-opinion/2013/11/definition-of-term-pregnancy/' },
  'acog-eating': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'Healthy Eating During Pregnancy', url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy' },
  'acog-coffee': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'How much coffee can I drink while I’m pregnant?', url: 'https://www.acog.org/womens-health/experts-and-stories/ask-acog/how-much-coffee-can-i-drink-while-pregnant' },
  'acog-ultrasound': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'Ultrasound Exams', url: 'https://www.acog.org/womens-health/faqs/ultrasound-exams' },
  'acog-tests': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'Routine Tests During Pregnancy', url: 'https://www.acog.org/womens-health/faqs/routine-tests-during-pregnancy' },
  'acog-diabetes': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'Gestational Diabetes', url: 'https://www.acog.org/womens-health/faqs/gestational-diabetes' },
  'acog-rh': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'The Rh Factor: How It Can Affect Your Pregnancy', url: 'https://www.acog.org/womens-health/faqs/the-rh-factor-how-it-can-affect-your-pregnancy' },
  'acog-tdap': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'The Tdap Vaccine and Pregnancy', url: 'https://www.acog.org/womens-health/faqs/the-tdap-vaccine-and-pregnancy' },
  'acog-rsv': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'The RSV Vaccine and Pregnancy', url: 'https://www.acog.org/womens-health/faqs/the-rsv-vaccine-and-pregnancy' },
  'acog-flu': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'The Flu Vaccine and Pregnancy', url: 'https://www.acog.org/womens-health/faqs/the-flu-vaccine-and-pregnancy' },
  'acog-movements': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'Special Tests for Monitoring Fetal Well-Being', url: 'https://www.acog.org/womens-health/faqs/special-tests-for-monitoring-fetal-well-being' },
  'acog-sickness': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'Morning Sickness: Nausea and Vomiting of Pregnancy', url: 'https://www.acog.org/womens-health/faqs/morning-sickness-nausea-and-vomiting-of-pregnancy' },
  'acog-sleep': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'Can I sleep on my back when I’m pregnant?', url: 'https://www.acog.org/womens-health/experts-and-stories/ask-acog/can-i-sleep-on-my-back-when-im-pregnant' },
  'acog-past-due': { by: 'American College of Obstetricians and Gynecologists (ACOG)', title: 'When Pregnancy Goes Past Your Due Date', url: 'https://www.acog.org/womens-health/faqs/when-pregnancy-goes-past-your-due-date' },
  // workouts
  'one-rep-max': { by: 'Wikipedia', title: 'One-repetition maximum', url: 'https://en.wikipedia.org/wiki/One-repetition_maximum' },
  'reynolds-1rm': { by: 'Journal of Strength and Conditioning Research, 2006', title: 'Prediction of one repetition maximum strength', url: 'https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf' },
  'nhs-activity': { by: 'NHS', title: 'Physical activity guidelines for adults aged 19 to 64', url: 'https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/' },
};

/** The source an app asks to have opened, or null for anything that is not on the list. */
export const sourceOf = (id: unknown): Source | null => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(SOURCES, id) ? SOURCES[id] : null);
