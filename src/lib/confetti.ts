/**
 * confetti.ts – heart + petal burst for the celebration (Scene 7).
 * Uses canvas-confetti with custom shapes. Respects reduced motion.
 */
import confetti from 'canvas-confetti';

const HEART =
  'M16 28.5S3 20.7 3 11.6C3 7.4 6.2 4.5 9.9 4.5c2.6 0 4.7 1.4 6.1 3.5 1.4-2.1 3.5-3.5 6.1-3.5 3.7 0 6.9 2.9 6.9 7.1 0 9.1-13 16.9-13 16.9z';
const PETAL = 'M10 0C15 4 17 10 10 20C3 10 5 4 10 0z';

let shapes: confetti.Shape[] | null = null;
function getShapes() {
  if (!shapes) {
    shapes = [
      confetti.shapeFromPath({ path: HEART }),
      confetti.shapeFromPath({ path: PETAL }),
      'circle',
    ];
  }
  return shapes;
}

const COLORS = ['#f2576f', '#ff8fa3', '#ffb3c1', '#f7a65b', '#f2c14e', '#d94452', '#ffd6dc'];

export function celebrate(origin: { x: number; y: number }, reduced: boolean, colors: string[] = COLORS) {
  const [heart, petal, circle] = getShapes();
  const base: confetti.Options = {
    origin,
    colors,
    disableForReducedMotion: false,
    zIndex: 95,
  };

  if (reduced) {
    confetti({ ...base, particleCount: 24, spread: 70, startVelocity: 22, gravity: 0.6, ticks: 140, shapes: [heart], scalar: 1.4 });
    return;
  }

  // Main burst of hearts from the button
  confetti({ ...base, particleCount: 90, spread: 100, startVelocity: 42, scalar: 1.6, shapes: [heart], ticks: 260 });
  // Petals drifting slowly
  confetti({ ...base, particleCount: 70, spread: 150, startVelocity: 30, scalar: 1.2, gravity: 0.45, drift: 0.4, shapes: [petal, circle], ticks: 380 });

  // Two side cannons a beat later
  window.setTimeout(() => {
    confetti({ ...base, origin: { x: 0, y: 0.75 }, angle: 60, spread: 60, particleCount: 50, startVelocity: 55, scalar: 1.4, shapes: [heart, petal] });
    confetti({ ...base, origin: { x: 1, y: 0.75 }, angle: 120, spread: 60, particleCount: 50, startVelocity: 55, scalar: 1.4, shapes: [heart, petal] });
  }, 280);

  // Gentle shower from the top
  window.setTimeout(() => {
    confetti({ ...base, origin: { x: 0.5, y: -0.1 }, angle: 270, spread: 160, particleCount: 60, startVelocity: 12, gravity: 0.5, scalar: 1.3, shapes: [petal, heart], ticks: 420 });
  }, 650);
}
