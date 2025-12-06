import type { RigidBody2D } from "../objects/Physics";
import type { Circle } from "../objects/Shapes";

interface EnvironmentProps {
  width: number;
  height: number;

  setObejctToBeBound?: (object: any) => void;
}

export class Environment implements EnvironmentProps {
  width: number;
  height: number;

  keysPressed: Record<string, boolean> = {};

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  enforceBounds(rb: RigidBody2D<Circle>) {
    if (rb.shape.x - rb.shape.radius < 0) {
      rb.shape.x = 0 + rb.shape.radius;
      rb.velocity.x *= -1;
    }
    if (rb.shape.x + rb.shape.radius > this.width) {
      rb.shape.x = this.width - rb.shape.radius;
      rb.velocity.x *= -1;
    }
    if (rb.shape.y - rb.shape.radius < 0) {
      rb.shape.y = 0 + rb.shape.radius;
      rb.velocity.y *= -1;
    }
    if (rb.shape.y + rb.shape.radius > this.height) {
      rb.shape.y = this.height - rb.shape.radius;
      rb.velocity.y *= -1;
    }
  }

  initiateEventListeners() {
    window.addEventListener("keydown", (e) => {
      this.keysPressed[e.key] = true;
    });

    window.addEventListener("keyup", (e) => {
      this.keysPressed[e.key] = false;
    });
  }

  handleInput(
    rb: RigidBody2D<Circle>[],
    deltaTime: number,
    { vs, vsm }: { vs: number; vsm: number }
  ) {
    rb.forEach((element) => {
      const speed = vs * deltaTime * vsm;
      if (this.keysPressed["ArrowUp"]) element.velocity.y -= speed;
      if (this.keysPressed["ArrowDown"]) element.velocity.y += speed;
      if (this.keysPressed["ArrowLeft"]) element.velocity.x -= speed;
      if (this.keysPressed["ArrowRight"]) element.velocity.x += speed;
    });
  }

  handleCollisionArray(objects: RigidBody2D<Circle>[]) {
    // A and B
    // A = obj1 has x,y   r
    // B = obj2 has x,y   r

    // detect if distance between centers < B.r + A.r
    //                      _______________________________
    // where disttance = -v/ (B.x - A.x)^2 + (B.y - A.y)^2
    // compute distance
    // dx =  B.x - A.x
    // dy =  B.y - A.y
    // distance = sqrt(dx*dx + dy*dy)
    // distance = dx*dx + dy*dy
    // minDistance = (A.r + B.r) ** 2
    // if distance < minDistance then collision

    // collision resolution
    // mass is scalar
    // elastic collision formula
    // v1' = (m1 - m2) * v1 + (2 * (m2 * v2))) / (m1 + m2)
    // v2' = (m2 - m1) * v2 + (2 * (m1 * v1))) / (m1 + m2)

    for (let i = 0; i < objects.length; i++) {
      for (let j = i + 1; j < objects.length; j++) {
        const A = objects[i];
        const B = objects[j];

        const dx = B.shape.x - A.shape.x;
        const dy = B.shape.y - A.shape.y;

        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = A.shape.radius + B.shape.radius;

        // --- No collision ---
        if (dist >= minDist) {
          continue;
        }

        // --- Normalize collision normal ---
        const nx = dx / dist;
        const ny = dy / dist;

        // --- Push circles apart to remove overlap ---
        const overlap = minDist - dist;

        A.shape.x -= nx * overlap * 0.5;
        A.shape.y -= ny * overlap * 0.5;

        B.shape.x += nx * overlap * 0.5;
        B.shape.y += ny * overlap * 0.5;

        // --- Bounce velocities (simple elastic collision) ---
        const rvx = B.velocity.x - A.velocity.x;
        const rvy = B.velocity.y - A.velocity.y;

        const impactSpeed = rvx * nx + rvy * ny;
        if (impactSpeed > 0) continue; // moving apart already

        const bounce = 1.0; // restitution (1 = full bounce)

        // Impulse J = F × Δt = m × Δv
        const impulse = (-(1 + bounce) * impactSpeed) / 2;

        // Apply impulse
        A.velocity.x -= impulse * nx;
        A.velocity.y -= impulse * ny;

        B.velocity.x += impulse * nx;
        B.velocity.y += impulse * ny;
      }
    }
  }
}
