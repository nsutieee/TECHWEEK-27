'use client';

import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import Image from 'next/image';
import { ArrowUpRight, ArrowRight, ArrowDown, ArrowUp, Play, Pause, Plus, X, Compass, Planet as PlanetIcon } from '@phosphor-icons/react';
import ExpeditionGallery from './ExpeditionGallery';
import { expeditionPhotos } from '../lib/public-assets';
import FlightPlanList from './FlightPlanList';
import Brand from './Brand';
import LiveLaunch from './LiveLaunch';
import { approvedHacknsutUrl, approvedLaunchAt } from '../lib/public-config';

type PlanetKind = 'moon' | 'neptune' | 'mars';
type Mission = { name: string; type: string; text: string };
type World = {
  name: string;
  subtitle: string;
  planet: PlanetKind;
  field: string;
  description: string;
  missions: Mission[];
};
type ModalState =
  | { type: 'boarding' | 'briefing' | 'saved' | 'hacknsut' | 'launch' }
  | { type: 'mission'; mission: Mission }
  | null;

const worlds: World[] = [
  { name: 'IGNITION', subtitle: 'Every great journey starts with a spark.', planet: 'moon', field: 'DISCOVER & CONNECT', description: 'Find your people. Trade perspectives. Begin a week of asking bigger questions.', missions: [{ name: 'First Contact', type: 'Opening experience', text: 'Meet the expedition, discover the worlds ahead, and connect with fellow explorers.' }, { name: 'New Perspectives', type: 'Talks & conversations', text: 'Ideas from people building what comes next. Speaker announcements are on their way.' }] },
  { name: 'NOVA', subtitle: 'Follow your curiosity into the unknown.', planet: 'neptune', field: 'EXPLORE & EXPERIMENT', description: 'Step out of the familiar. Get hands-on with new tools, test your instincts, and make something unexpected.', missions: [{ name: 'The Discovery Lab', type: 'Hands-on workshops', text: 'Learn through making. Workshop topics and participation details will be announced.' }, { name: 'Beyond the Brief', type: 'Technical challenges', text: 'Put your problem-solving instincts to work. Challenge formats and rules are coming soon.' }] },
  { name: 'APOGEE', subtitle: 'Leave your mark on a new world.', planet: 'mars', field: 'BUILD & BREAK THROUGH', description: 'Bring bold ideas down to earth. Build with your crew and show us what the future could look like.', missions: [{ name: 'HackNSUT', type: 'Flagship hackathon', text: 'Mission Control awaits. A dedicated experience for crews ready to turn an ambitious idea into a working prototype.' }, { name: 'The Final Frontier', type: 'Showcase & closing', text: 'Share what you made, celebrate your crew, and take the next step beyond the expedition.' }] },
];
const firstWorld: World = worlds[0] ?? (() => { throw new Error('Expedition requires at least one destination.'); })();
const faqs: ReadonlyArray<readonly [question: string, answer: string]> = [
  ['What is TechWeek ’27?', 'TechWeek is the flagship event of IEEE NSUT. The 2027 Space Odyssey concept brings learning, technical challenges, and community together as an interstellar expedition.'],
  ['When and where does the expedition begin?', 'TechWeek ’27 is being planned for 2027 at NSUT, New Delhi. Exact dates, venues, and the final programme will be announced here.'],
  ['Do I need a crew to participate?', 'You can explore TechWeek on your own. Team requirements will depend on the event, and crew sizes will be published with each registration.'],
  ['How is HackNSUT connected to TechWeek?', 'HackNSUT: Mission Control is our grand hackathon. It will have its own dedicated website and registration experience, connected to the wider TechWeek expedition.'],
  ['Are registrations open?', 'Not yet. This is the expedition preview. Registration links, eligibility, fees if applicable, and final event rules will be published once confirmed.'],
];

function Arrow({ diagonal = false }: { diagonal?: boolean }) { return diagonal ? <ArrowUpRight size={20} aria-hidden="true" /> : <ArrowRight size={20} aria-hidden="true" />; }
function Emblem({ className = '' }: { className?: string }) { return <Compass className={className} size={38} weight="light" aria-hidden="true" />; }
function Planet({ kind = 'neptune', className = '' }: { kind?: PlanetKind; className?: string }) { return <div className={`planet planet-${kind} ${className}`} aria-hidden="true"><div className="planet-surface" /><div className="planet-shade" /></div>; }

function LaunchTimer({ active }: { active: boolean }) {
  const [seconds, setSeconds] = useState(86400);
  const [running, setRunning] = useState(false);
  const deadline = useRef(0);
  useEffect(() => {
    if (!active) setRunning(false);
  }, [active]);
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) setRunning(false);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [running]);
  const time = [Math.floor(seconds / 3600), Math.floor(seconds % 3600 / 60), seconds % 60];
  return <div className="launch-demo"><p className="supporting-label">Simulation / T−{seconds === 0 ? 'ZERO' : 'COUNTDOWN'}</p><div className="timer">{time.map((value, i) => <div key={i}><b>{String(value).padStart(2, '0')}</b><span>{['Hours', 'Minutes', 'Seconds'][i]}</span></div>)}</div><p>{seconds === 0 ? 'Liftoff. Your mission begins.' : 'A preview of the 24-hour HackNSUT launch sequence. This is not the live event countdown.'}</p><div className="modal-actions"><button className="button button-gold" onClick={() => { if (!running) deadline.current = Date.now() + seconds * 1000; setRunning(!running); }} disabled={seconds === 0}>{running ? 'Pause sequence' : seconds === 86400 ? 'Initiate sequence' : 'Resume sequence'}<Arrow /></button><button className="text-button" onClick={() => { setRunning(false); setSeconds(86400); }}>Reset</button></div></div>;
}

export default function Expedition({ registrationOpen = false }: { registrationOpen?: boolean }) {
  const hacknsutUrl = approvedHacknsutUrl();
  const launchAt = approvedLaunchAt();
  const [day, setDay] = useState(0);
  const [menu, setMenu] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [motionPaused, setMotionPaused] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const radar = useRef<HTMLDivElement>(null);
  const pendingDestination = useRef<string | null>(null);
  const world = worlds[day] ?? firstWorld;
  useEffect(() => {
    try {
      const raw = localStorage.getItem('techweek-flight-plan');
      if (!raw) return;
      let stored: unknown;
      try { stored = JSON.parse(raw); } catch { return; }
      if (!Array.isArray(stored)) return;
      const knownMissions = new Set(worlds.flatMap(item => item.missions.map(mission => mission.name)));
      setSaved([...new Set(stored.filter((name: unknown): name is string => typeof name === 'string' && knownMissions.has(name)))]);
    } catch { setStorageAvailable(false); }
  }, []);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (modal && !element.open) element.showModal();
    if (!modal && element.open) element.close();
  }, [modal]);
  useEffect(() => {
    if (menu) document.querySelector<HTMLAnchorElement>('#main-navigation a')?.focus();
  }, [menu]);
  useEffect(() => {
    const element = radar.current;
    if (!element) return;
    let visible = false;
    const sync = () => { element.dataset.active = String(visible && !document.hidden); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; sync(); });
    observer.observe(element);
    document.addEventListener('visibilitychange', sync);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, []);
  function navigateToMissions() {
    pendingDestination.current = 'missions';
    setModal(null);
  }
  function handleDialogClose() {
    setModal(null);
    const id = pendingDestination.current;
    pendingDestination.current = null;
    if (id) {
      const destination = document.getElementById(id);
      destination?.focus({ preventScroll: true });
      destination?.scrollIntoView({ block: 'start' });
    }
  }
  function toggleSave(name: string) {
    const next = saved.includes(name) ? saved.filter(n => n !== name) : [...saved, name];
    setSaved(next);
    try { localStorage.setItem('techweek-flight-plan', JSON.stringify(next)); } catch { setStorageAvailable(false); }
  }
  function closeMenu(event: MouseEvent<HTMLAnchorElement>) {
    setMenu(false);
    const destination = document.getElementById(event.currentTarget.hash.slice(1));
    destination?.focus({ preventScroll: true });
  }
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header" onKeyDown={event => { if (menu && event.key === 'Escape') { setMenu(false); menuButton.current?.focus(); } }}>
      <div className="header-inner"><Brand preload />
        <nav id="main-navigation" className={menu ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <a href="#expedition" onClick={closeMenu}>The expedition</a><a href="#missions" onClick={closeMenu}>Missions</a><a href="#gallery" onClick={closeMenu}>The archive</a><a href="#hacknsut" onClick={closeMenu}>HackNSUT <ArrowUpRight size={13} aria-hidden="true" /></a><a href="#faq" onClick={closeMenu}>FAQs</a>
        </nav>
        <button className="nav-boarding" onClick={() => setModal({ type: 'boarding' })}>Get on board <Arrow diagonal /></button>
        <button ref={menuButton} className="menu-toggle" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-controls="main-navigation" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <>Close <X size={18} /></> : <>Menu <Plus size={18} /></>}</button>
      </div>
    </header>
    <main id="main" tabIndex={-1}>
      <section className="hero" aria-labelledby="hero-title">
        <Image className="hero-scene" src="/artwork/galactic-expedition.png" alt="" fill sizes="100vw" preload />
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-content section-wrap">
          <h1 id="hero-title">TechWeek<span className="hero-year">&#39;27</span></h1><p className="hero-theme">Space Odyssey</p>
          <p className="hero-description">An interstellar expedition for the curious, the creators, and the crews.</p>
          <div className="hero-actions"><a className="button button-gold" href="#expedition">Explore the expedition <Arrow diagonal /></a><button className="watch-link" onClick={() => setModal({ type: 'briefing' })}><Play size={17} weight="fill" aria-hidden="true" /> Mission briefing</button></div>
        </div>
        <div className="scene-caption" aria-hidden="true"><span>Destination: beyond the ordinary</span><span>Earth departure / NSUT</span></div>
        <div className="hero-bottom section-wrap"><a className="scroll-cue" href="#expedition"><ArrowDown size={20} aria-hidden="true" /> Begin your journey</a><div className="launch-status"><span>Launch window <b>2027</b></span><span>Dates arriving soon</span></div><span className="hero-location">IEEE NSUT / New Delhi, India</span></div>
      </section>

      <section className="intro section-wrap" id="expedition" tabIndex={-1} aria-labelledby="intro-heading">
        <div className="intro-grid"><div><h2 id="intro-heading">Big ideas.<br />Uncharted territory.</h2><p className="intro-note">Welcome to IEEE NSUT’s flagship event.</p></div><div className="intro-copy"><p>A different planet every day. A new possibility at every turn.</p><p>TechWeek brings curious minds together to learn, compete, create, and see how far an idea can go. This year, we’re taking that spirit into a whole new orbit.</p><a className="inline-link" href="#missions">Find your next mission <Arrow diagonal /></a></div></div>
        <div className="expedition-principles"><div><Compass size={26} weight="light" aria-hidden="true" /><p>Explore something new.<small>Talks, workshops and discoveries.</small></p></div><div><PlanetIcon size={26} weight="light" aria-hidden="true" /><p>Find your people.<small>One expedition. Your kind of crew.</small></p></div><div><ArrowUpRight size={26} weight="light" aria-hidden="true" /><p>Take the next leap.<small>Ideas that become something real.</small></p></div></div>
      </section>

      <section className="missions-section" id="missions" tabIndex={-1} aria-labelledby="missions-heading"><div className="section-wrap">
        <div className="section-heading"><div><h2 id="missions-heading">Choose your<br />next world.</h2><p>Follow your curiosity. We’ll bring the possibilities.</p></div><button className="flight-plan-link text-button" onClick={() => setModal({ type: 'saved' })}>My flight plan ({saved.length}) <Arrow diagonal /></button></div>
        <div className="route-tabs" role="tablist" aria-label="Expedition destinations">{worlds.map((w, i) => <button key={w.name} id={`day-tab-${i}`} role="tab" aria-label={`DAY ${String(i + 1).padStart(2, '0')} ${w.name}`} aria-selected={day === i} aria-controls="destination-panel" tabIndex={day === i ? 0 : -1} onKeyDown={e => { if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) { e.preventDefault(); const next = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : (day + (e.key === 'ArrowRight' ? 1 : 2)) % 3; setDay(next); document.getElementById(`day-tab-${next}`)?.focus(); } }} onClick={() => setDay(i)}><span className="route-node">{String(i + 1).padStart(2, '0')}</span><span><small>Day {String(i + 1).padStart(2, '0')}</small>{w.name}</span><Arrow diagonal /></button>)}</div>
        <div className={`destination-panel world-${world.planet}`} id="destination-panel" role="tabpanel" aria-labelledby={`day-tab-${day}`}>
          <div className="world-visual"><div className="world-orbit" /><Planet kind={world.planet} /><span className="world-coordinate">Destination {String(day + 1).padStart(2, '0')} / {world.name.toLowerCase()}</span></div>
          <div className="world-details"><h3>{world.subtitle}</h3><p>{world.description}</p><div className="mission-list">{world.missions.map(m => <button key={m.name} onClick={() => setModal({ type: 'mission', mission: m })}><span><small>{m.type}</small>{m.name}</span><Arrow diagonal /></button>)}</div></div>
        </div><p className="programme-note">An expedition preview. Final programme and dates will be announced.</p>
      </div></section>

      <section className="hack-section section-wrap" id="hacknsut" tabIndex={-1} aria-labelledby="hack-heading">
        <div className="hack-content"><div><h2 id="hack-heading">HackNSUT<span className="hack-subtitle">Mission Control.</span></h2><p className="hack-duration">One crew. One mission. Your next big idea.</p><p>Our grand hackathon gets a universe of its own.<br />Assemble your crew and build something that matters.</p><div className="hack-actions"><button className="button button-gold" onClick={() => setModal({ type: 'hacknsut' })}>Enter Mission Control <Arrow diagonal /></button><button className="text-button" onClick={() => setModal({ type: 'launch' })}>Preview launch sequence <Play size={15} aria-hidden="true" /></button></div></div>
          <div className="radar-wrap" data-paused={motionPaused}><div ref={radar} className="radar" data-active="false" aria-hidden="true"><div className="radar-ring ring-a"/><div className="radar-ring ring-b"/><div className="radar-ring ring-c"/><div className="radar-axis axis-h"/><div className="radar-axis axis-v"/><div className="radar-sweep"/><Image src="/android-chrome-512x512.png" width={76} height={76} alt="" /><span className="radar-point point-a"/><span className="radar-point point-b"/><span className="radar-label">Mission Control / HNS-27</span></div><button className="motion-toggle text-button" onClick={() => setMotionPaused(value => !value)} aria-pressed={motionPaused}>{motionPaused ? 'Resume ambient motion' : 'Pause ambient motion'}{motionPaused ? <Play size={13} /> : <Pause size={13} />}</button></div>
        </div>
      </section>

      <ExpeditionGallery photos={expeditionPhotos} />

      <section className="faq-section section-wrap" id="faq" tabIndex={-1} aria-labelledby="faq-heading"><div><h2 id="faq-heading">Before<br />you lift off.</h2><p>A few things worth knowing before the journey.</p></div><div className="faq-list">{faqs.map(([q, a]) => <details key={q}><summary>{q}<Plus className="faq-plus" size={18} aria-hidden="true" /></summary><p>{q === 'Are registrations open?' && registrationOpen ? 'Registration is open for the published events. Visit the registration page for eligibility and event rules.' : a}</p></details>)}</div></section>

      <section className="final-call"><div className="section-wrap"><h2>Your next world<br />is waiting.</h2><p>TechWeek &rsquo;27. Bring your curiosity.</p><button className="button button-gold" onClick={() => setModal({ type: 'boarding' })}>Join the expedition <Arrow diagonal /></button></div><div className="final-horizon" aria-hidden="true" /></section>
    </main>
    <footer className="site-footer section-wrap"><div className="footer-top"><Brand /><p>Made on Earth.<br />For minds that wander beyond.</p><a className="back-top" href="#">Back to the top <ArrowUp size={17} aria-hidden="true" /></a></div><div className="footer-bottom"><span>Copyright 2027 IEEE NSUT</span><a href="/privacy">Privacy</a><a href="/register">Registration</a><span>NSUT, New Delhi, India</span><a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">Planet textures: Solar System Scope (CC BY 4.0)</a></div></footer>

    <dialog ref={dialog} className="mission-dialog" aria-label={modal?.type === 'mission' ? modal.mission.name : 'TechWeek mission briefing'} onCancel={() => setModal(null)} onClick={e => { if (e.target === dialog.current) setModal(null); }} onClose={handleDialogClose}><div className="modal-inner"><button className="modal-close" aria-label="Close dialog" onClick={() => setModal(null)}><X size={22} /></button><Emblem className="modal-emblem" />
      {modal?.type === 'boarding' && <>{registrationOpen ? <><h2>Choose your next mission.</h2><p>Registration is open for the published events. Read the eligibility and participation rules before reserving your place.</p><a className="button button-gold" href="/register">Choose an event <Arrow /></a></> : <><h2>Boarding opens soon</h2><p>TechWeek ’27 is preparing for launch. Dates, the final programme, and registration details are on their way.</p><p>Until then, explore the concept missions and save your favourites to your flight plan.</p><button className="button button-gold" onClick={navigateToMissions}>Explore missions <Arrow /></button><a className="inline-link" href="/register">Registration details</a></>}</>}
      {modal?.type === 'briefing' && <><h2>Mission briefing</h2><p>Your destination is TechWeek ’27, the flagship event of IEEE NSUT. Your mission: explore new ideas, connect with your crew, and create something worth bringing back to Earth.</p><ol className="briefing-list"><li>Discover a different planetary theme each day.</li><li>Explore talks, workshops, and technical challenges.</li><li>Build with your crew at HackNSUT: Mission Control.</li></ol><p className="small-note">The itinerary is a concept preview. Final events and dates will be announced.</p><button className="button button-gold" onClick={navigateToMissions}>View the flight plan <Arrow /></button></>}
      {modal?.type === 'hacknsut' && <><h2>HackNSUT: Mission Control</h2>{hacknsutUrl ? <><p>Your crew’s hackathon journey continues on the dedicated HackNSUT website. Visit Mission Control for its tracks, rules and registration.</p><a className="button button-gold" href={hacknsutUrl} rel="noreferrer">Continue to HackNSUT <Arrow diagonal /></a></> : <><p>Our grand hackathon is getting a dedicated website. The Mission Control portal, tracks, crew sizes, and registration details will be revealed there.</p><p>This destination will connect you to that site when it launches.</p></>}<button className="button button-gold" onClick={() => setModal({ type: 'launch' })}>Try the launch simulator <Arrow /></button></>}
      {modal?.type === 'launch' && <><h2>Launch simulator</h2>{launchAt && <LiveLaunch timestamp={launchAt} />}<LaunchTimer active={modal?.type === 'launch'} /></>}
      {modal?.type === 'mission' && <><h2>{modal.mission.name}</h2><p className="supporting-label">{modal.mission.type}</p><p>{modal.mission.text}</p><p className="small-note">Date, venue, eligibility, and registration will be announced. Saving a mission is not a registration.</p><button className="button button-gold" onClick={() => toggleSave(modal.mission.name)}>{saved.includes(modal.mission.name) ? 'Remove from flight plan' : 'Save to my flight plan'}<Arrow /></button><p className="small-note" role="status">{saved.includes(modal.mission.name) ? storageAvailable ? 'Saved on this device.' : 'Saved for this visit. Device storage is unavailable.' : 'Keep your favourite missions together.'}</p></>}
      {modal?.type === 'saved' && <><h2>Your flight plan</h2><FlightPlanList missions={saved} onRemove={toggleSave} /><p className="small-note">Stored on this device when available. This is a personal shortlist, not an event registration.</p><button className="button button-gold" onClick={navigateToMissions}>Discover missions <Arrow /></button></>}
    </div></dialog>
  </>;
}
