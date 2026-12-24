import { connection } from 'next/server';
import Home from './PracticeHome';

export default async function Page() {
  // Render the requested exercise in the initial HTML, before hydration.
  await connection();
  return <Home />;
}
