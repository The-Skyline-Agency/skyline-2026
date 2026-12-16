import * as THREE from "three";

/**
 * The share of the test branch's space-cast.tsx that the stage reads. The
 * space journey itself (rocket, planets, UFO) is not on this site, so `j`
 * stays 0 and Nova only floats.
 */
export type JourneyState = {
  j: number;
  /** Nova's height in world units at z = 0 */
  K: number;
  /** Nova's centre and feet on screen, as fractions */
  novaFy: number;
  novaFeetFy: number;
  nova: THREE.Vector3;
  lite: boolean;
  /** Phone tilt, smoothed, -1 to 1 */
  tiltX: number;
  tiltY: number;
  /** Landing progress, and the landing spot on screen as fractions */
  p: number;
  spotFx: number;
  spotFy: number;
};

export const createJourneyState = (): JourneyState => ({ j: 0, K: 1, novaFy: 0.5, novaFeetFy: 0.7, nova: new THREE.Vector3(), lite: false, tiltX: 0, tiltY: 0, p: 0, spotFx: 0.5, spotFy: 2 });
