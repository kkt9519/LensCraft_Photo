import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Aperture, Award, Compass, Heart } from 'lucide-react';
import { STOCK_MEDIA } from '../assets/stockMedia';

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-ivory border-b border-beige-200/80 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-xs uppercase tracking-[0.25em] text-beige-500 font-medium">
              About LensCraft Studio
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-charcoal-900 leading-[1.08]">
              Quiet Storytelling Through Natural Light.
            </h1>
            <p className="text-base text-charcoal-700 leading-relaxed">
              LensCraft is a minimalist fine-art photography studio and private portfolio archive crafted for timeless visual storytelling. Rather than chasing fleeting trends, we focus on authentic human connection, architectural balance, and honest light.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition"
              >
                <span>Explore Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-beige-300 text-charcoal-900 text-sm font-medium hover:bg-beige-50 transition"
              >
                <span>Book a Session</span>
              </Link>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border border-beige-200 shadow-soft bg-beige-50">
              <img
                src={STOCK_MEDIA.aboutPortrait.url}
                alt={STOCK_MEDIA.aboutPortrait.alt}
                className="w-full h-[460px] object-cover"
              />
              <div className="p-4 bg-white border-t border-beige-200 text-xs text-charcoal-700/75">
                Editorial stock portrait — easily replaceable with personal photographer imagery.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy, Mission & Vision */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl border border-beige-200 bg-white shadow-card">
            <Aperture className="w-6 h-6 text-beige-500 mb-4" />
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900 mb-3">
              Photography Philosophy
            </h2>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              Every frame begins with patience and observation. We preserve subtle glances, natural movement, and true-to-life tonal warmth so photographs age with grace.
            </p>
          </div>

          <div className="p-8 rounded-2xl border border-beige-200 bg-white shadow-card">
            <Compass className="w-6 h-6 text-beige-500 mb-4" />
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900 mb-3">
              Creative Approach
            </h2>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              From pre-shoot moodboarding and location scouting to calibrated color grading and private archival delivery, every stage is calm, deliberate, and client-focused.
            </p>
          </div>

          <div className="p-8 rounded-2xl border border-beige-200 bg-white shadow-card">
            <Heart className="w-6 h-6 text-beige-500 mb-4" />
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900 mb-3">
              Mission &amp; Vision
            </h2>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              Our mission is to pair studio-grade photography services with a secure, clutter-free digital archive where photographers and clients manage their work effortlessly.
            </p>
          </div>
        </div>
      </section>

      {/* Experience Section (Clearly marked Demo Studio Profile) */}
      <section className="bg-ivory border-t border-beige-200/80 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <img
              src={STOCK_MEDIA.studioDetail.url}
              alt={STOCK_MEDIA.studioDetail.alt}
              className="w-full h-80 object-cover rounded-2xl border border-beige-200"
            />
          </div>
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-beige-200/70 text-charcoal-800 text-[11px] font-medium uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" />
              <span>Demo Studio Profile — Sample Highlights</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal-900">
              Studio Capabilities &amp; Sample Experience
            </h2>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              Note: The metrics and studio highlights below represent illustrative demo content designed for the LensCraft portfolio showcase and can be customized with your real studio credentials in production.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 pt-2">
              <div className="p-5 rounded-xl bg-white border border-beige-200">
                <p className="font-serif text-3xl font-semibold text-charcoal-900">7+</p>
                <p className="text-xs uppercase tracking-wider text-charcoal-700/75 mt-1">
                  Core Specialties
                </p>
              </div>
              <div className="p-5 rounded-xl bg-white border border-beige-200">
                <p className="font-serif text-3xl font-semibold text-charcoal-900">Demo</p>
                <p className="text-xs uppercase tracking-wider text-charcoal-700/75 mt-1">
                  Sample Studio Archive
                </p>
              </div>
              <div className="p-5 rounded-xl bg-white border border-beige-200 col-span-2 sm:col-span-1">
                <p className="font-serif text-3xl font-semibold text-charcoal-900">100%</p>
                <p className="text-xs uppercase tracking-wider text-charcoal-700/75 mt-1">
                  Private Client Vaults
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
