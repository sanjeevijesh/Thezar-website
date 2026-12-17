import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Utensils, Flame, Leaf, Trophy, ChevronRight, CheckCircle2, Calendar } from 'lucide-react';

const categories = [
  {
    title: 'Traditional Heritage Cooking',
    tamilTitle: 'பாரம்பரிய நாட்டு சமையல்',
    slug: 'cooking',
    code: 'COOKING_TRADITIONAL',
    icon: Flame,
    minAge: 14,
    maxAge: 75,
    tag: 'Pilot: Tirunelveli Active • நெல்லை ஆடிஷன்',
    rounds: ['Preliminary Audition', 'Mystery Box Semi-Final', 'District Final', 'Chennai Grand Finale'],
    criteria: ['Taste & Flavor Harmony (30%)', 'Traditional Authenticity (20%)', 'Presentation & Plating (20%)', 'Hygiene (15%)', 'Time (15%)'],
    desc: 'Ancestral village recipes, clay pot wood-fire cooking (மண்பானை சமையல்), and secret grandmother spice blends.',
  },
  {
    title: 'Chettinad & Regional Delicacies',
    tamilTitle: 'செட்டிநாடு & கொங்கு ஸ்பெஷல்',
    slug: 'chettinad-regional',
    code: 'COOKING_CHETTINAD',
    icon: Utensils,
    minAge: 14,
    maxAge: 75,
    tag: 'Regional Pride • சுவை சரித்திரம்',
    rounds: ['District Regional Heats', 'Spice Mastery Round', 'District Final', 'Chennai Grand Finale'],
    criteria: ['Aroma & Masala Balance (30%)', 'Authentic Recipe Fidelity (25%)', 'Texture & Doneness (25%)', 'Hygiene (20%)'],
    desc: 'Stone-ground aromatic spice masalas, rich Chettinad curries, Kongu Nattu Kozhi, and coastal seafood masterpieces.',
  },
  {
    title: 'Grand Festive Feast & Biryani',
    tamilTitle: 'அறுசுவை விருந்து & பிரியாணி',
    slug: 'virundhu-biryani',
    code: 'COOKING_VIRUNDHU',
    icon: Trophy,
    minAge: 14,
    maxAge: 75,
    tag: 'Grand Feast • அறுசுவை மேடை',
    rounds: ['Biryani Audition', 'Banana Leaf Virundhu Semi-Final', 'District Final', 'Chennai Grand Finale'],
    criteria: ['Rice & Gravy Harmony (30%)', 'Aroma & Presentation (25%)', 'Traditional Virundhu Balance (25%)', 'Time Management (20%)'],
    desc: 'Banana leaf traditional wedding virundhu, royal Chola feasts, legendary Dindigul & Ambur Seeraga Samba biryani creations.',
  },
  {
    title: 'Millets, Wellness & Traditional Sweets',
    tamilTitle: 'சிறு தானியங்கள் & பலகாரங்கள்',
    slug: 'millets-sweets',
    code: 'COOKING_MILLETS',
    icon: Leaf,
    minAge: 14,
    maxAge: 75,
    tag: 'Health & Heritage • ஆரோக்கிய உணவு',
    rounds: ['Millet Recipe Audition', 'Traditional Sweets Showcase', 'District Final', 'Chennai Grand Finale'],
    criteria: ['Nutritional Value (30%)', 'Taste & Sweetness Balance (25%)', 'Traditional Technique (25%)', 'Hygiene & Cleanliness (20%)'],
    desc: 'Health-giving ancient grains (Kambu, Ragi, Thinai), traditional Tamil sweets (Nellai Halwa, Athirasam, Paniyaram), and nutritious snacks.',
  },
];

export default function CompetitionsPage() {
  return (
    <>
      <Navbar />

      <main className="flex-1 py-16 px-4 sm:px-6 lg:px-10 xl:px-14 w-full space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-thezar-gold bg-thezar-charcoal px-3 py-1 rounded-full border border-thezar-gold/30">
            மாநில சமையல் போட்டி பிரிவுகள் • CULINARY TRACKS
          </span>
          <h1 className="text-4xl font-extrabold text-thezar-navy">
            அறுசுவை சமையல் போட்டிகள் 2026
          </h1>
          <p className="text-sm text-gray-600">
            தமிழகத்தின் 38 மாவட்டங்களில் நடைபெறும் சமையல் போட்டிகளின் பிரிவுகள், விதிமுறைகள், மற்றும் நடுவர் மதிப்பீட்டு விவரங்கள்.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.slug}
                className="p-5 sm:p-8 bg-white rounded-2xl sm:rounded-3xl shadow-card-elevated border border-gray-100 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center text-thezar-navy shadow-gold-glow">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-thezar-gold bg-thezar-navy px-3 py-1 rounded-full">
                      {cat.tag}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold text-thezar-navy">{cat.title}</h2>
                    <span className="text-xs font-bold text-[#991B1B] block mt-0.5">{cat.tamilTitle}</span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{cat.desc}</p>

                  <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-gray-100">
                    <div>
                      <span className="text-gray-400 block">Age Eligibility:</span>
                      <span className="font-semibold text-thezar-navy">{cat.minAge} to {cat.maxAge} Years</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Registration Fee:</span>
                      <span className="font-semibold text-thezar-success">₹0.00 (Free)</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <span className="text-xs font-bold text-thezar-navy block">Rounds Progression:</span>
                    <ul className="text-xs text-gray-600 space-y-1">
                      {cat.rounds.map((r, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-thezar-gold flex-shrink-0" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <Link
                    href={`/competitions/${cat.slug}`}
                    className="text-xs font-bold text-thezar-navy hover:text-thezar-gold flex items-center gap-1"
                  >
                    Detailed Rules & Criteria <ChevronRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href="/contestant/register"
                    className="px-4 py-2 rounded-lg text-xs font-bold gold-gradient text-thezar-navy shadow-sm hover:brightness-105"
                  >
                    Enter Competition
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </>
  );
}

