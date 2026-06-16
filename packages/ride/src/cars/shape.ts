/** Dimensions in metres. The garage builds its 3D model from these. */
export interface CarShape {
  length: number;
  width: number;
  /** Height of the bonnet line and of the roof above the ground. */
  belt: number;
  roof: number;
  wheel: number;
  clearance: number;
  /** Cabin outline along the car, 0 = front bumper, 1 = rear bumper. */
  windscreen: [base: number, top: number];
  rear: [top: number, base: number];
  open?: boolean;
}
