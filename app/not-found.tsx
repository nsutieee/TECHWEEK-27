import Brand from '../components/Brand';

export default function NotFound() {
  return <main className="not-found-page section-wrap">
    <Brand href="/" preload />
    <div className="not-found-content">
      <h1>A little off course.</h1>
      <p>This destination doesn’t exist. The TechWeek expedition is still waiting for you.</p>
      <a className="button button-gold" href="/">Return to TechWeek</a>
      <a className="inline-link" href="/#missions">Explore the missions</a>
    </div>
    <p className="not-found-code">404 / Destination not found</p>
  </main>;
}
