import Expedition from '../components/Expedition';
import { registrationIsOpen } from '../lib/server/config';

// Admission depends on runtime server secrets, which are absent from a container build.
export const dynamic = 'force-dynamic';
export default function Home() { return <Expedition registrationOpen={registrationIsOpen()} />; }
