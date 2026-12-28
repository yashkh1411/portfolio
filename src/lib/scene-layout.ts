/** A narrow landscape panel needs a lateral composition, not the phone stack. */
export function isPortraitScene(width: number, height: number): boolean {
  return width < 700 && height > width * 1.08;
}
