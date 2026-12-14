import Image from 'next/image';
import {ContactIcon} from './ContactIcons';
import QuoteLink from './QuoteLink';
import {destinations} from '@/lib/catalogue';

export default function Hero(){
  return <section className="journey-hero" aria-labelledby="hero-title">
    <Image src="/packages/37466126.webp" alt="Snow-capped peaks above the forests of Manali" fill priority sizes="100vw"/>
    <div className="wrap">
      <div className="journey-kicker">HolidaysYatri by V Cabs</div>
      <h1 id="hero-title">Your next journey<br/><em>starts here.</em></h1>
      <p>Find a mountain stay, a ride you can count on and a holiday that fits your budget.</p>
      <form action="/packages" className="journey-search">
        <label>Where would you like to go?
          <span className="search-pin"><ContactIcon name="pin"/></span>
          <select name="destination" defaultValue="">
            <option value="">All destinations</option>
            {destinations.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <button>Explore Packages <span aria-hidden="true">→</span></button>
      </form>
      <div className="journey-direct"><QuoteLink>Plan My Trip ↗</QuoteLink><a href="#booking"><span>Find a cab or hotel ↓</span><span className="mobile-cab">Find a Cab ↓</span></a></div>
    </div>
  </section>
}
