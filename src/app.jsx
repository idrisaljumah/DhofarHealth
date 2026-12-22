import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

const VIDEO_URL = window.matchMedia('(max-width: 1023px)').matches ? 'assets/video-720.mp4' : 'assets/video-1080.mp4';
const LOGO_URL = 'assets/logo.webp';
const DARK = '#1D3045';

const NAV_LINKS = [
  { labelEn: 'Dhofar Health Services Innovation Platform', labelAr: 'منصة الابتكار للخدمات الصحية ظفار', url: 'https://ibtikar.dhofarhealth.om', active: true },
  { labelEn: 'Nursing Pulse Platform', labelAr: 'منصة نبض التمريض', url: 'https://nabd-al-tamreed.dhofarhealth.om' },
  { labelEn: 'Family Health Platform (coming soon)', labelAr: 'منصة صحة الاسرة (قريبا)', url: 'https://bushrawch.studio' },
  { labelEn: 'Salalah Healthy City Platform', labelAr: 'منصة مدينة صلالة الصحية', url: 'https://salalah-health-city.dhofarhealth.om' },
  { labelEn: 'Mental Health Platform', labelAr: 'منصة الصحة النفسية', url: 'https://mentaloman.dhofarhealth.om/' },
  { labelEn: 'Dhofar Health Research Platform', labelAr: 'منصة ظفار للأبحاث الصحية', url: 'https://research.dhofarhealth.om/' },
  { labelEn: 'Mahfodhat Majan', labelAr: 'محفوظات مجان', url: 'https://mahfodhatmajan.om' }
];

// Inline SVG Icons matching lucide-react
const ArrowRight = ({ size = 18, className = "", style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
);

const ArrowDown = ({ size = 18, className = "", style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M12 5v14" /><path d="m19 12-7 7-7-7" />
  </svg>
);

const ChevronUp = ({ size = 16, className = "", style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="m18 15-6-6-6 6" />
  </svg>
);

const Info = ({ size = 10, className = "", style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
  </svg>
);

const X = ({ size = 18, className = "", style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);

// Stagger wrapper component
const Stagger = ({ visible, delay = 0, className = "", children }) => (
  <div
    className={className}
    style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0px)' : 'translateY(24px)',
      transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
      transitionDelay: `${delay}ms`
    }}
  >
    {children}
  </div>
);

// Scroll position drives the video's current time
function useVideoScrub() {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let frameId;
    let current = 0;
    let lastTime = performance.now();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const renderLoop = (now) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const box = containerRef.current;
      const maxScroll = box ? box.offsetHeight - window.innerHeight : 0;
      const p = maxScroll <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(p);

      const video = videoRef.current;
      if (video && video.duration > 0) {
        const target = p * video.duration;
        current = reduced.matches ? target : current + (target - current) * (1 - Math.exp(-dt * 8));
        if (Math.abs(target - current) < 0.002) current = target;
        if (!video.seeking && Math.abs(video.currentTime - current) > 0.01) video.currentTime = current;
      }
      frameId = requestAnimationFrame(renderLoop);
    };

    frameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return { containerRef, videoRef, scrollProgress };
}

function App() {
  const { containerRef, videoRef, scrollProgress } = useVideoScrub();
  const [lang, setLang] = useState('ar');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMissionModalOpen, setIsMissionModalOpen] = useState(false);
  const [navMounted, setNavMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setNavMounted(true), 200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.body.style.overflow = (isMobileMenuOpen || isMissionModalOpen) ? 'hidden' : '';
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setIsMobileMenuOpen(false);
      setIsMissionModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileMenuOpen, isMissionModalOpen]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const p = scrollProgress;
  const isLight = p > 0.55;
  const currentColor = isLight ? '#FFFFFF' : DARK;

  let s1Opacity = p < 0.2 ? 1 : Math.max(0, 1 - (p - 0.2) / 0.08);

  let s2Opacity = 0;
  if (p >= 0.32 && p < 0.4) {
    s2Opacity = (p - 0.32) / 0.08;
  } else if (p >= 0.4 && p <= 0.55) {
    s2Opacity = 1;
  } else if (p > 0.55) {
    s2Opacity = Math.max(0, 1 - (p - 0.55) / 0.08);
  }

  let s3Opacity = 0;
  if (p >= 0.67 && p < 0.75) {
    s3Opacity = (p - 0.67) / 0.08;
  } else if (p >= 0.75) {
    s3Opacity = 1;
  }

  const s1Visible = s1Opacity > 0.3;
  const s2Visible = s2Opacity > 0.3;
  const s3Visible = s3Opacity > 0.3;

  return (
    <div
      ref={containerRef}
      className="relative h-[500vh] bg-[#1D3045]"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="sticky top-0 w-full h-screen overflow-hidden">
        {/* Background Video */}
        <video
          ref={videoRef}
          src={VIDEO_URL}
          muted
          playsInline
          preload="auto"
            poster="assets/poster.jpg"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* UI Overlay */}
        <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between">
          
          {/* Top Level Fixed Header Container */}
          <div className="absolute top-0 inset-x-0 z-50">
            {/* NAVBAR */}
            <nav
              className="pointer-events-auto px-6 sm:px-8 md:px-12 pt-6 sm:pt-8 pb-2 flex items-center justify-between transition-colors duration-500"
              style={{ color: currentColor }}
            >
              {/* Mobile Hamburger */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden flex flex-col justify-center items-start gap-[5px] w-8 h-8 focus:outline-none z-10"
                aria-label="Open Menu"
              >
                <span className="h-[2px] w-6 transition-colors duration-500" style={{ backgroundColor: currentColor }} />
                <span className="h-[2px] w-6 transition-colors duration-500" style={{ backgroundColor: currentColor }} />
                <span className="h-[2px] w-4 transition-colors duration-500" style={{ backgroundColor: currentColor }} />
              </button>

              {/* Desktop Menu */}
              <div className="hidden lg:flex flex-wrap items-center gap-x-6 gap-y-4 xl:gap-x-8 min-w-0 me-6">
                {NAV_LINKS.map((link, idx) => (
                  <a
                    key={link.labelEn}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative text-xs tracking-[0.12em] uppercase font-medium hover:opacity-70 whitespace-nowrap"
                    style={{
                      opacity: navMounted ? 1 : 0,
                      transform: navMounted ? 'translateY(0)' : 'translateY(-12px)',
                      transition: 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                      transitionDelay: `${idx * 70 + 100}ms`
                    }}
                  >
                    {lang === 'ar' ? link.labelAr : link.labelEn}
                    {link.active && (
                      <span
                        className="absolute -bottom-2 left-0 w-full h-[2px] transition-colors duration-500"
                        style={{ backgroundColor: currentColor }}
                      />
                    )}
                  </a>
                ))}
              </div>

              {/* Right Cluster */}
              <div
                className="flex shrink-0 items-center gap-5 sm:gap-6 z-10"
                style={{
                  opacity: navMounted ? 1 : 0,
                  transform: navMounted ? 'translateY(0)' : 'translateY(-12px)',
                  transition: 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                  transitionDelay: '450ms'
                }}
              >
                <button
                  onClick={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
                  className="text-xs tracking-[0.2em] font-medium border border-current px-2 py-1 uppercase rounded-sm hover:opacity-70 transition-opacity"
                >
                  {lang === 'en' ? 'العربية' : 'EN'}
                </button>

                {/* Mission Trigger */}
                <button
                  onClick={() => setIsMissionModalOpen(true)}
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none"
                >
                  <span className="text-xs tracking-[0.2em] uppercase font-medium">
                    {lang === 'ar' ? 'الرسالة' : 'MISSION'}
                  </span>
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center transition-colors duration-500 shadow-sm"
                    style={{ backgroundColor: currentColor }}
                  >
                    <Info size={10} style={{ color: isLight ? DARK : '#FFFFFF' }} />
                  </div>
                </button>

                <button
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="text-xs tracking-[0.2em] uppercase font-medium hover:opacity-70"
                >
                  {lang === 'ar' ? 'القائمة' : 'MENU'}
                </button>
              </div>
            </nav>

            {/* Main Centered Logo */}
            <div
              className="w-full flex justify-center pt-2 sm:pt-3 pointer-events-auto"
              style={{
                opacity: navMounted ? 1 : 0,
                transform: navMounted ? 'translateY(0)' : 'translateY(-10px)',
                transition: 'opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
                transitionDelay: '350ms'
              }}
            >
              <a href="#" className="inline-block group p-1">
                <img
                  src={LOGO_URL}
                  alt="Directorate General Of Health Services - Dhofar Governorate"
                  className={`h-12 sm:h-14 md:h-16 lg:h-[72px] w-auto object-contain transition duration-500 group-hover:scale-105 ${isLight ? 'brightness-0 invert' : ''}`}
                />
              </a>
            </div>
          </div>

          {/* SECTION 1 */}
          <div
            className="absolute inset-0 flex flex-col justify-center px-6 sm:px-8 md:px-20 lg:px-32 pointer-events-none"
            style={{
              opacity: s1Opacity,
              transition: 'opacity 0.1s ease-out',
              pointerEvents: s1Opacity > 0.05 ? 'auto' : 'none'
            }}
          >
            <div className="max-w-4xl text-left rtl:text-right">
              <Stagger visible={s1Visible} delay={0}>
                <h1
                  className="font-light uppercase leading-[1.2]"
                  style={{
                    fontSize: 'clamp(2rem, 5vw, 5rem)',
                    color: DARK
                  }}
                >
                  {lang === 'ar'
                    ? 'إلى القمة معاً لصحة تدوم وحياة تزدهر'
                    : 'Together to the top, for lasting health and a thriving life'}
                </h1>
              </Stagger>
              <Stagger visible={s1Visible} delay={150}>
                <p
                  className="mt-6 text-sm sm:text-base tracking-[0.2em] font-normal"
                  style={{ color: `${DARK}E6` }}
                >
                  {lang === 'ar' 
                    ? 'رؤيتنا: شراكة مجتمعية نحو نظام صحي رائد' 
                    : 'Our Vision: Community partnership towards a leading healthcare system'}
                </p>
              </Stagger>
            </div>

            <div className="absolute bottom-12 right-6 sm:right-8 md:right-12 rtl:right-auto rtl:left-6 sm:rtl:left-8 md:rtl:left-12">
              <Stagger visible={s1Visible} delay={300}>
                <button
                  onClick={() => window.scrollTo({ top: window.innerHeight * 1.8, behavior: 'smooth' })}
                  className="w-12 h-12 rounded-full flex items-center justify-center hover:opacity-70 transition-opacity"
                  style={{ border: `1px solid ${DARK}80` }}
                  aria-label="Scroll Next"
                >
                  <ArrowRight size={18} style={{ color: DARK }} className="rtl:rotate-180" />
                </button>
              </Stagger>
            </div>
          </div>

          {/* SECTION 2 */}
          <div
            className="absolute inset-0 flex items-center justify-center px-6 sm:px-8 pointer-events-none"
            style={{
              opacity: s2Opacity,
              transition: 'opacity 0.1s ease-out',
              pointerEvents: s2Opacity > 0.05 ? 'auto' : 'none'
            }}
          >
            <div className="max-w-[900px] text-center">
              <Stagger visible={s2Visible} delay={0}>
                <h2
                  className="font-extralight tracking-wide leading-[1.3] uppercase"
                  style={{
                    fontSize: 'clamp(1.5rem, 4.5vw, 4.5rem)',
                    color: DARK
                  }}
                >
                  {lang === 'ar' ? (
                    <>
                      نبني صحة مستدامة برؤية{' '}
                      <span style={{ color: `${DARK}CC` }}>ودقة</span>{' '}
                      <span style={{ color: `${DARK}80` }}>عبر مختلف الميادين</span>
                    </>
                  ) : (
                    <>
                      Shaping sustainable health with vision{' '}
                      <span style={{ color: `${DARK}CC` }}>and precision</span>{' '}
                      <span style={{ color: `${DARK}80` }}>across every frontier</span>
                    </>
                  )}
                </h2>
              </Stagger>
            </div>

            <div className="absolute bottom-16 right-6 sm:right-8 md:right-12 rtl:right-auto rtl:left-6 sm:rtl:left-8 md:rtl:left-12 flex flex-col items-center gap-4">
              <Stagger visible={s2Visible} delay={200}>
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ border: `1px solid ${DARK}66` }}
                >
                  <ArrowDown size={18} style={{ color: DARK }} />
                </div>
              </Stagger>

              <Stagger visible={s2Visible} delay={350} className="mt-4 flex flex-col items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: DARK }} />
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: `${DARK}66` }} />
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: `${DARK}66` }} />
              </Stagger>

              <Stagger visible={s2Visible} delay={500} className="mt-2">
                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ border: `1px solid ${DARK}4D` }}
                  aria-label="Back to Top"
                >
                  <ChevronUp size={16} style={{ color: `${DARK}CC` }} />
                </button>
              </Stagger>
            </div>
          </div>

          {/* SECTION 3 */}
          <div
            className="absolute inset-0 flex items-center justify-end px-6 sm:px-8 md:px-20 lg:px-32 pointer-events-none"
            style={{
              opacity: s3Opacity,
              transition: 'opacity 0.1s ease-out',
              pointerEvents: s3Opacity > 0.05 ? 'auto' : 'none'
            }}
          >
            <div className="max-w-2xl text-left rtl:text-right">
              <Stagger visible={s3Visible} delay={0}>
                <p className="text-white/60 text-lg tracking-wide mb-4">Dhofar Health | صحية ظفار</p>
              </Stagger>

              <Stagger visible={s3Visible} delay={150}>
                <h2
                  className="font-light text-white leading-[1.2] uppercase tracking-wide mb-8"
                  style={{ fontSize: 'clamp(2rem, 4vw, 4rem)' }}
                >
                  {lang === 'ar' ? (
                    <>
                     طموحٌ ينمو بلا حدود،
                      <br />
                      ومستقبلٌ نصنعه معاً
                    </>
                  ) : (
                    <>
                      Boundless ambition,
                      <br />
                      shaping the future together.
                    </>
                  )}
                </h2>
              </Stagger>

              <Stagger visible={s3Visible} delay={300}>
                <div className="flex items-center gap-4">
                  <span className="text-sm tracking-[0.3em] text-white/80 uppercase">
                    {lang === 'ar' ? 'تواصل معنا' : 'Contact us'}
                  </span>
                  <a
                    href="https://www.moh.gov.om/ar/%D8%A7%D9%84%D9%85%D8%B3%D8%AA%D8%B4%D9%81%D9%8A%D8%A7%D8%AA-%D9%88%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A7%D8%AA/%D8%A7%D9%84%D8%AE%D8%AF%D9%85%D8%A7%D8%AA-%D8%A7%D9%84%D8%B5%D8%AD%D9%8A%D8%A9-%D8%A8%D8%A7%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A7%D8%AA/%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%B8%D9%81%D8%A7%D8%B1/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white flex items-center justify-center hover:scale-110 transition-transform duration-300"
                    aria-label="Contact CTA"
                  >
                    <ArrowRight size={16} className="text-gray-800 rtl:rotate-180" />
                  </a>
                </div>
              </Stagger>
            </div>
          </div>
        </div>
      </div>

      {/* MISSION MODAL */}
      <div
        className={`fixed inset-0 z-[120] flex items-center justify-center px-4 sm:px-6 transition-all duration-300 ${
          isMissionModalOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          onClick={() => setIsMissionModalOpen(false)}
        />

        {/* Modal Card */}
        <div
          className={`relative bg-[#1D3045] border border-white/20 text-white rounded-2xl shadow-2xl p-6 sm:p-10 max-w-2xl w-full mx-auto transition-transform duration-300 ${
            isMissionModalOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
          }`}
        >
          {/* Close Button */}
          <button
            onClick={() => setIsMissionModalOpen(false)}
            className="absolute top-4 right-4 rtl:right-auto rtl:left-4 w-9 h-9 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X size={18} className="text-white" />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Info size={16} className="text-white" />
            </div>
            <h3 className="text-xl sm:text-2xl font-light tracking-wide uppercase">
              {lang === 'ar' ? 'الرسالة' : 'Mission'}
            </h3>
          </div>

          <div className="space-y-6">
            {/* Arabic Version */}
            <div className="p-4 sm:p-5 rounded-xl bg-white/[0.04] border border-white/10 text-right" dir="rtl">
              <span className="text-[11px] tracking-widest text-white/50 uppercase font-semibold block mb-2">العربية</span>
              <p className="text-base sm:text-lg leading-relaxed font-light text-white/95">
                "توفير خدمات صحية عالية الجودة بجميع مستوياتها تعزز صحة الفرد والمجتمع في كافة ربوع المحافظة، وبشراكة فاعلة مع الجهات ذات العلاقة وصولاً الى التغطية الصحية الشاملة"
              </p>
            </div>

            {/* English Version */}
            <div className="p-4 sm:p-5 rounded-xl bg-white/[0.04] border border-white/10 text-left" dir="ltr">
              <span className="text-[11px] tracking-widest text-white/50 uppercase font-semibold block mb-2">English</span>
              <p className="text-sm sm:text-base leading-relaxed font-light text-white/90">
                “Providing high-quality healthcare services at all levels to enhance the health of individuals and communities in all parts of the governorate through effective partnerships with relevant stakeholders, aiming to achieve universal health coverage.”
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE MENU OVERLAY */}
      <div
        className={`fixed inset-0 z-[100] overflow-y-auto bg-[#1D3045] flex flex-col justify-between transition-all duration-500 ${
          isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
        style={{ transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)' }}
      >
        <div className="flex justify-between items-center px-6 sm:px-8 pt-8 sm:pt-12">
          <img src={LOGO_URL} alt="Directorate General of Health Services - Dhofar Governorate" className="h-12 w-auto object-contain brightness-0 invert" />
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center hover:border-white transition-colors"
            aria-label="Close Menu"
          >
            <X size={18} className="text-white" />
          </button>
        </div>

        <div
          className={`flex flex-col justify-center px-8 sm:px-12 py-3 transition-transform duration-500 ${
            isMobileMenuOpen ? 'translate-y-0' : '-translate-y-8'
          }`}
        >
          {NAV_LINKS.map((link, i) => (
            <a
              key={link.labelEn}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`text-2xl sm:text-3xl font-light tracking-wide uppercase py-3 transition-colors ${
                link.active ? 'text-white' : 'text-white/60 hover:text-white'
              }`}
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              {lang === 'ar' ? link.labelAr : link.labelEn}
            </a>
          ))}
        </div>

        <div className="flex justify-between items-center px-8 sm:px-12 pb-10">
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              setIsMissionModalOpen(true);
            }}
            className="text-xs tracking-[0.2em] uppercase text-white/80 hover:text-white flex items-center gap-1.5"
          >
            <span>{lang === 'ar' ? 'الرسالة' : 'MISSION'}</span>
            <Info size={11} className="text-white/80" />
          </button>
          
          <a
            href="https://www.moh.gov.om/ar/%D8%A7%D9%84%D9%85%D8%B3%D8%AA%D8%B4%D9%81%D9%8A%D8%A7%D8%AA-%D9%88%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A7%D8%AA/%D8%A7%D9%84%D8%AE%D8%AF%D9%85%D8%A7%D8%AA-%D8%A7%D9%84%D8%B5%D8%AD%D9%8A%D8%A9-%D8%A8%D8%A7%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A7%D8%AA/%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%B8%D9%81%D8%A7%D8%B1/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs tracking-[0.2em] uppercase text-white/60 hover:text-white"
          >
            {lang === 'ar' ? 'اتصل بنا' : 'CONTACT'}
          </a>
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
