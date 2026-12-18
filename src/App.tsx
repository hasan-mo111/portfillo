import PortfolioPage from './page';
import { MotionConfig } from 'motion/react';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioPage />
    </MotionConfig>
  );
}
