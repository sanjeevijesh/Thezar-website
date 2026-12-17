import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Utensils, Music, Activity, Flame, CheckCircle, AlertCircle, ChevronRight, Leaf, Trophy } from 'lucide-react';

const categoryData: Record<string, any> = {
  cooking: {
    title: 'Traditional Heritage Cooking • பாரம்பரிய நாட்டு சமையல்',
    slug: 'cooking',
    icon: Utensils,
    pilotDistrict: 'Tirunelveli',
    minAge: 14,
    maxAge: 75,
    overview:
      'Thezar Culinary Arts celebrates the authentic recipes, traditional mud pot wood-fire cooking (மண்பானை சமையல்), generational spice blends, and the rich gastronomic heritage of Tamil Nadu.',
    rounds: [
      {
        num: 'Round 1',
        name: 'Preliminary Regional Audition (முதற்கட்ட ஆடிஷன்)',
        desc: 'Contestants prepare their signature regional dish within a live workstation plating window. Expert Master Chefs score taste, aroma, and hygiene.',
      },
      {
        num: 'Round 2',
        name: 'District Semi-Final – Mystery Spice Box (அறுசுவை சவால்)',
        desc: 'Top qualifiers receive a curated box of traditional Tamil spices and millets and must conceive an authentic heritage recipe on the spot.',
      },
      {
        num: 'Round 3',
        name: 'District Championship Final (மாவட்ட இறுதிப்போட்டி)',
        desc: 'Top culinary masters compete in a live 3-course traditional feast demonstration before the Grand Master Chef Jury.',
      },
      {
        num: 'Round 4',
        name: 'State Grand Finale – Chennai (சென்னை பெருவிழா)',
        desc: '38 District Champions battle in Chennai for the Golden Ladle Trophy (தங்கக் கரண்டி) and ₹1 Crore Luxury Residential Villa.',
      },
    ],
    criteria: [
      { name: 'Taste & Flavor Harmony (சுவை & பக்குவம்)', max: 30, desc: 'Balance of salt, spices, sourness, aroma, and authentic regional Tamil flavor.' },
      { name: 'Traditional Authenticity (பாரம்பரியம்)', max: 20, desc: 'Fidelity to generational recipes, authentic ingredients, and traditional preparation.' },
      { name: 'Presentation & Plating (பரிமாறும் நேர்த்தி)', max: 20, desc: 'Visual arrangement on banana leaf / bronze plates, color contrast, and appetizing presentation.' },
      { name: 'Kitchen Hygiene & Station Safety (சுகாதாரம்)', max: 15, desc: 'Sanitary kitchen habits, apron and glove usage, and neat workstation handling.' },
      { name: 'Time Management (நேர மேலாண்மை)', max: 15, desc: 'Adherence to allotted cooking, prep, and plating timetable.' },
    ],
    rules: [
      'Contestants must source fresh, authentic, unadulterated ingredients.',
      'All commercial pre-cooked sauces or artificial flavor enhancers are strictly prohibited.',
      'Traditional stone-ground or mortar-pestle spice blending is encouraged.',
      'Judges submit scores independently; final score is calculated cryptographically.',
    ],
  },
  traditional: {
    title: 'Traditional Heritage Cooking • பாரம்பரிய நாட்டு சமையல்',
    slug: 'traditional',
    icon: Flame,
    pilotDistrict: 'Tirunelveli',
    minAge: 14,
    maxAge: 75,
    overview:
      'Ancient village delicacies, clay pot cooking (மண்பானை சமையல்), secret grandmother spice formulas, and heirloom Tamil recipes.',
    rounds: [
      { num: 'Round 1', name: 'Signature Heritage Dish', desc: 'Plating an ancestral recipe handed down across generations.' },
      { num: 'Round 2', name: 'Clay Pot Wood-Fire Challenge', desc: 'Cooking in traditional earthen vessels.' },
      { num: 'Round 3', name: 'District Final', desc: 'Full traditional village feast demonstration.' },
      { num: 'Round 4', name: 'Grand Finale (Chennai)', desc: 'State Championship battle for the Golden Ladle & Villa.' },
    ],
    criteria: [
      { name: 'Ancestral Taste & Authenticity', max: 35, desc: 'Real village flavor and texture fidelity.' },
      { name: 'Clay Pot Mastery', max: 25, desc: 'Heat management and earthy aroma infusion.' },
      { name: 'Banana Leaf Plating', max: 20, desc: 'Traditional service etiquette and arrangement.' },
      { name: 'Hygiene & Time', max: 20, desc: 'Cleanliness and execution pace.' },
    ],
    rules: [
      'Must utilize traditional spices without artificial food colors.',
      'Judges evaluate on authentic aroma, texture, and taste harmony.',
    ],
  },
  'chettinad-regional': {
    title: 'Chettinad & Regional Delicacies • செட்டிநாடு & கொங்கு ஸ்பெஷல்',
    slug: 'chettinad-regional',
    icon: Utensils,
    pilotDistrict: 'Sivaganga / Madurai / Coimbatore',
    minAge: 14,
    maxAge: 75,
    overview:
      'Celebrating fresh stone-ground spice blends, iconic Chettinad gravies, Kongu Nattu Kozhi, and coastal seafood masterpieces.',
    rounds: [
      { num: 'Round 1', name: 'Fresh Masala Grinding & Curry Challenge', desc: 'Live spice roasting and mortar grinding.' },
      { num: 'Round 2', name: 'Regional Signature Heats', desc: 'Kongu, Chettinad, or Madurai culinary mastery.' },
      { num: 'Round 3', name: 'District Final', desc: 'Multi-flavor regional banquet challenge.' },
      { num: 'Round 4', name: 'Grand Finale (Chennai)', desc: 'Chennai Grand Finale battle.' },
    ],
    criteria: [
      { name: 'Spice Blend Harmony & Aroma', max: 35, desc: 'Depth of freshly roasted whole spices.' },
      { name: 'Meat/Vegetable Texture & Doneness', max: 25, desc: 'Perfect tenderness and gravy consistency.' },
      { name: 'Authentic Flavor Balance', max: 20, desc: 'Heat, tanginess, and spice calibration.' },
      { name: 'Hygiene & Safety', max: 20, desc: 'Sanitary kitchen habits.' },
    ],
    rules: [
      'Commercial curry powders not allowed; all masalas must be ground on-site or demonstrated.',
    ],
  },
  'virundhu-biryani': {
    title: 'Grand Festive Feast & Biryani • அறுசுவை விருந்து & பிரியாணி',
    slug: 'virundhu-biryani',
    icon: Trophy,
    pilotDistrict: 'Dindigul / Chennai / Tiruchirappalli',
    minAge: 14,
    maxAge: 75,
    overview:
      'Legendary Seeraga Samba biryanis (Dindigul & Ambur traditions), banana leaf royal wedding virundhu, and multi-course feast curation.',
    rounds: [
      { num: 'Round 1', name: 'Dum Biryani & Rice Artistry', desc: 'Seeraga Samba aromatic rice cooking.' },
      { num: 'Round 2', name: 'Feast Side Accompaniments', desc: 'Brinjal curry (Ennai Kathirikkai), dalcha, raita.' },
      { num: 'Round 3', name: 'District Final', desc: 'Complete 7-item royal banquet demonstration.' },
      { num: 'Round 4', name: 'Grand Finale (Chennai)', desc: 'Chennai Grand Finale arena.' },
    ],
    criteria: [
      { name: 'Rice Grain Separation & Aroma', max: 35, desc: 'Dum perfection and meat tenderness.' },
      { name: 'Feast Side Accompaniment Balance', max: 25, desc: 'Sourness, richness, and digestion balance.' },
      { name: 'Traditional Banana Leaf Plating', max: 20, desc: 'Authentic Tamil banquet arrangement.' },
      { name: 'Time & Heat Control', max: 20, desc: 'Punctuality and fire management.' },
    ],
    rules: [
      'Only natural whole spices permitted.',
    ],
  },
  'millets-sweets': {
    title: 'Millets, Wellness & Traditional Sweets • சிறு தானியங்கள் & பலகாரங்கள்',
    slug: 'millets-sweets',
    icon: Leaf,
    pilotDistrict: 'Tirunelveli / Salem / Madurai',
    minAge: 14,
    maxAge: 75,
    overview:
      'Ancient Tamil millets (Kambu, Ragi, Thinai, Varagu) and time-honored sweets (Tirunelveli Halwa, Athirasam, Paniyaram).',
    rounds: [
      { num: 'Round 1', name: 'Nutritious Millet Culinary Creation', desc: 'Healthy traditional millet main course.' },
      { num: 'Round 2', name: 'Heritage Sweets & Desserts', desc: 'Pure ghee sweets and festive snacks.' },
      { num: 'Round 3', name: 'District Final', desc: 'Healthy millet banquet.' },
      { num: 'Round 4', name: 'Grand Finale (Chennai)', desc: 'Chennai State Championship.' },
    ],
    criteria: [
      { name: 'Nutritional Value & Innovation', max: 35, desc: 'Millet utilization and health benefits.' },
      { name: 'Sweetness & Texture Harmony', max: 25, desc: 'Ghee aroma and traditional melt-in-mouth texture.' },
      { name: 'Presentation & Craft', max: 20, desc: 'Neatness and artisanal look.' },
      { name: 'Hygiene & Cleanliness', max: 20, desc: 'Kitchen sanitation standards.' },
    ],
    rules: [
      'Pure country sugar, jaggery, or palm jaggery (Karupatti) encouraged.',
    ],
  },
  // Backward compatibility redirects for old slugs:
  dancing: {
    $redirect: 'chettinad-regional',
  },
  singing: {
    $redirect: 'virundhu-biryani',
  },
  'special-talents': {
    $redirect: 'millets-sweets',
  },
};

export default async function CategoryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let category = categoryData[slug];

  if (!category) {
    category = categoryData.cooking;
  } else if (category.$redirect) {
    category = categoryData[category.$redirect];
  }

  const Icon = category.icon;

  return (
    <>
      <Navbar />

      <main className="flex-1 py-16 px-4 sm:px-6 lg:px-10 xl:px-14 w-full space-y-12">
        {/* Banner */}
        <div className="p-8 sm:p-12 rounded-3xl bg-thezar-navy text-white shadow-card-elevated space-y-6 relative overflow-hidden">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl gold-gradient flex items-center justify-center text-thezar-navy shadow-gold-glow">
              <Icon className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-thezar-gold">Category Specification</span>
              <h1 className="text-3xl sm:text-4xl font-extrabold">{category.title}</h1>
            </div>
          </div>

          <p className="text-gray-300 text-sm sm:text-base leading-relaxed max-w-3xl">
            {category.overview}
          </p>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs border-t border-gray-800">
            <div>
              <span className="text-gray-400 block">Eligibility:</span>
              <span className="font-semibold text-thezar-gold">{category.minAge} to {category.maxAge} Years</span>
            </div>
            <div>
              <span className="text-gray-400 block">Registration Fee:</span>
              <span className="font-semibold text-thezar-success">Free (₹0.00)</span>
            </div>
            {category.pilotDistrict && (
              <div>
                <span className="text-gray-400 block">Current Pilot:</span>
                <span className="font-semibold text-white">{category.pilotDistrict} District</span>
              </div>
            )}
            <div className="w-full sm:w-auto sm:ml-auto pt-2 sm:pt-0">
              <Link
                href="/contestant/register"
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-xs font-bold gold-gradient text-thezar-navy shadow-gold-glow inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" /> Register Now
              </Link>
            </div>
          </div>
        </div>

        {/* Rounds Progression */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-thezar-navy">Competition Rounds</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {category.rounds.map((round: any, idx: number) => (
              <div key={idx} className="p-6 bg-white rounded-xl shadow-card-elevated border border-gray-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-thezar-gold bg-thezar-charcoal px-2.5 py-0.5 rounded">
                    {round.num}
                  </span>
                </div>
                <h3 className="font-bold text-thezar-navy text-lg">{round.name}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{round.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scoring Criteria */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-thezar-navy">Official Scoring Criteria (Total: 100 Points)</h2>
          <div className="p-6 bg-white rounded-xl shadow-card-elevated border border-gray-100 divide-y divide-gray-100">
            {category.criteria.map((c: any, idx: number) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="font-bold text-thezar-navy text-sm">{c.name}</h4>
                  <p className="text-xs text-gray-500">{c.desc}</p>
                </div>
                <span className="text-sm font-extrabold text-thezar-navy bg-amber-50 px-3 py-1 rounded-md text-thezar-gold border border-thezar-gold/30">
                  {c.max} Pts
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Rules */}
        <div className="p-6 rounded-2xl bg-thezar-cream border border-gray-200 space-y-4">
          <h3 className="text-lg font-bold text-thezar-navy flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-thezar-gold" />
            Mandatory Rules
          </h3>
          <ul className="text-xs text-gray-700 space-y-2">
            {category.rules.map((rule: string, i: number) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-thezar-gold flex-shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </main>

      <Footer />
    </>
  );
}

