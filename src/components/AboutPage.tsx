import Photo from './Photo';

const highlights = [
  {
    title: 'Cab Booking',
    detail: 'Comfortable Rides',
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M5 20v-5l3-7h16l3 7v5M5 15h22M8 20h16M8 20v3h-3v-3m22 0v3h-3v-3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 17h2.5m7 0H22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    )
  },
  {
    title: 'Hotel Stays',
    detail: 'Stay with Comfort',
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 24V8m24 16V14H12a4 4 0 0 0-4 4v2M4 24h24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="7" y="10.5" width="7" height="5.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    )
  },
  {
    title: 'Holiday Packages',
    detail: 'Memorable Getaways',
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 22.5h24M7.5 22.5 13 10l4.2 6 3.2-4.4 4.1 10.9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="23.2" cy="8" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    )
  },
  {
    title: 'Customer Support',
    detail: 'Here to Help',
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M9 14a7 7 0 0 1 14 0v5a2.5 2.5 0 0 1-2.5 2.5H18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="6" y="14" width="4" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <rect x="22" y="14" width="4" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M18 21h-3a2 2 0 0 0 0 4h1.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
];

export default function AboutPage(){
  return (
    <div className="about-page">
      <section className="about-hero" aria-labelledby="about-title">
        <div className="about-hero-media" aria-hidden="true">
          <Photo name="hero" className="about-hero-photo" priority />
        </div>
        <div className="about-hero-overlay" />
        <div className="wrap about-hero-inner">
          <div className="about-hero-content">
            <p className="about-eyebrow">ABOUT HOLIDAYSYATRI</p>
            <h1 id="about-title">A Trusted Travel Partner, <span>For Every Journey</span></h1>
            <p>
              At HolidaysYatri.in, we make travelling easier, more comfortable and convenient. Whether you need a reliable cab, a comfortable hotel stay or a memorable holiday package, we help you plan your journey with ease. From everyday travel to exploring beautiful destinations, we are here to make every trip special.
            </p>
          </div>
        </div>
      </section>

      <section className="about-highlights" aria-label="HolidaysYatri highlights">
        <div className="wrap about-highlights-grid">
          {highlights.map(({title, detail, icon}, index) => (
            <article className="about-highlight" key={title} style={{animationDelay: `${index * 80}ms`}}>
              <span className="about-highlight-icon">{icon}</span>
              <div>
                <strong>{title}</strong>
                <span>{detail}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
