type FlightPlanListProps = {
  missions: readonly string[];
  onRemove: (name: string) => void;
};

export default function FlightPlanList({ missions, onRemove }: FlightPlanListProps) {
  if (!missions.length) {
    return <p>Your flight plan is clear. Explore a destination and save the missions that spark your curiosity.</p>;
  }

  return <ul className="saved-list">{missions.map(name => <li key={name}>
    <span dir="auto">{name}</span>
    <button className="text-button" onClick={() => onRemove(name)} aria-label={`Remove ${name}`}>Remove ×</button>
  </li>)}</ul>;
}
