import { RotateNotice, Stage, useNeedsRotation } from '../ui/index.ts';
import { Home } from './Home.tsx';

export function App() {
  const needsRotation = useNeedsRotation();
  if (needsRotation) return <RotateNotice />;
  return (
    <Stage>
      <Home />
    </Stage>
  );
}
