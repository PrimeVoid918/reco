import type { Vector2D } from "../objects/Physics";

export class TrigHelper {
  static rotatePoint(p: Vector2D, angle: number): Vector2D {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x: p.x * cos - p.y * sin,
      y: p.x * sin + p.y * cos,
    };
  }

  
}
