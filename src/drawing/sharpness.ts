/**
 * Decides how finely the sky is drawn, as a part of full size from 0.3 to 1, so that motion stays smooth.
 * It lowers the size quickly when pictures come late, and raises it slowly when there is strength to spare.
 */
export class Sharpness {
  scale = 0.6;
  private usual = 20; // ms between pictures, smoothed
  private late = 0; // very late pictures in a row
  private count = 0;
  private patience = 0; // pictures to wait before trying a larger size again

  /** Tells it that `gap` seconds passed since the last picture. */
  update(gap: number): void {
    if (!(gap > 0)) return;
    // One very late picture counts for little; only a habit of lateness matters.
    this.usual = this.usual * 0.92 + Math.min(gap, 0.06) * 80;
    this.late = gap > 0.09 ? this.late + 1 : 0;
    if (this.late > 3) {
      this.lower(0.7);
      this.late = 0;
      this.usual = 20;
    }
    if (++this.count % 24 === 0) {
      if (this.usual > 27) this.lower(0.85);
      else if (this.usual < 18.5 && this.patience <= 0) this.scale = Math.min(1, this.scale * 1.12);
    }
    this.patience--;
  }

  private lower(by: number): void {
    this.scale = Math.max(0.3, this.scale * by);
    this.patience = 600;
  }
}
