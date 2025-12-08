import { Bullet } from "../objects/Entities";
import type { Chrono, RigidBody2D } from "../objects/Physics";
import type { Shape2d } from "../objects/Shapes";

interface EnvironmentI<T extends Shape2d> {
  dimenions: { width: number; height: number };
  ctx: CanvasRenderingContext2D | null;
}

export class Environment<T extends Shape2d> implements EnvironmentI<T> {
  dimenions: { width: number; height: number };
  ctx: CanvasRenderingContext2D | null;

  keysPressed: Record<string, boolean> = {};
  entities: RigidBody2D<T>[] = [];
  pendingBullets: RigidBody2D<T>[] = [];

  constructor(
    dimenions: { width: number; height: number },
    ctx: CanvasRenderingContext2D | null
  ) {
    this.dimenions = { width: dimenions.width, height: dimenions.height };
    this.ctx = ctx;
  }

  updateDrawing() {
    if (!this.ctx) return;
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0); // reset transform temporarily
    this.ctx.clearRect(0, 0, this.dimenions.width, this.dimenions.height);
    this.ctx.restore(); // restore the translated + flipped system
  }

  enforceBounds(rbs: RigidBody2D<Shape2d>[]) {
    for (const rb of rbs) {
      const left = -this.dimenions.width / 2;
      const right = this.dimenions.width / 2;
      const bottom = -this.dimenions.height / 2;
      const top = this.dimenions.height / 2;

      const radius = (rb.shape as any).radius ?? 0; // fallback if shape has no radius

      // LEFT wall
      if (rb.shape.x - radius < left) {
        rb.shape.x = left + radius;
        rb.velocity.x *= -1;
      }

      // RIGHT wall
      if (rb.shape.x + radius > right) {
        rb.shape.x = right - radius;
        rb.velocity.x *= -1;
      }

      // BOTTOM wall
      if (rb.shape.y - radius < bottom) {
        rb.shape.y = bottom + radius;
        rb.velocity.y *= -1;
      }

      // TOP wall
      if (rb.shape.y + radius > top) {
        rb.shape.y = top - radius;
        rb.velocity.y *= -1;
      }
    }
  }

  drawEntities() {
    for (const e of this.entities) {
      if (e.shape.draw) {
        e.shape.draw(e.angle || 0);
      }
    }
  }

  drawGrid(cellSize = 50) {
    if (!this.ctx) return;

    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1;

    // vertical lines
    for (
      let x = -this.dimenions.width / 2;
      x <= this.dimenions.width / 2;
      x += cellSize
    ) {
      ctx.beginPath();
      ctx.moveTo(x, -this.dimenions.height / 2);
      ctx.lineTo(x, this.dimenions.height / 2);
      ctx.stroke();
    }

    // horizontal lines
    for (
      let y = -this.dimenions.height / 2;
      y <= this.dimenions.height / 2;
      y += cellSize
    ) {
      ctx.beginPath();
      ctx.moveTo(-this.dimenions.width / 2, y);
      ctx.lineTo(this.dimenions.width / 2, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  initiateEventListeners() {
    window.addEventListener("keydown", (e) => {
      this.keysPressed[e.key] = true;
    });

    window.addEventListener("keyup", (e) => {
      this.keysPressed[e.key] = false;
    });
  }

  handleInput(rb: RigidBody2D<T>[], dt: number) {
    rb.forEach((obj) => {
      if (obj.handleInput) {
        obj.handleInput(this.keysPressed, dt);
      }
    });
  }

  step(bodies: RigidBody2D<Shape2d>[], dt: number) {
    for (const rb of bodies) {
      rb.applyPhysics(dt);
    }
    for (const e of this.entities) {
      if (e instanceof Bullet) e.update(dt);
    }
  }

  collectSpawnedBullets(entities: RigidBody2D<Shape2d>[]) {
    for (const e of entities) {
      if (e.pendingBullets?.length) {
        for (const b of e.pendingBullets) {
          this.entities.push(b);
        }
        e.pendingBullets.length = 0;
      }
    }
  }

  updatePhysics(chrono: Chrono) {
    let safety = 0;
    while (chrono.needsUpdate() && safety < chrono.maxUpdates) {
      this.step(this.entities, chrono.fixedStep); // applies physics, friction, integrates position
      this.collectSpawnedBullets(this.entities); // add bullets to entities
      this.handleCollisionArray(this.entities); // collision
      this.enforceBounds(this.entities); // wall bounce/clamp

      this.entities = this.removeExpiredEntities(this.entities);

      chrono.consumeStep();
      safety++;
    }
  }

  removeExpiredEntities<T extends { [key: string]: any }>(entities: T[]): T[] {
    return entities.filter((e) => {
      // if it has a method to check lifetime, use it
      if (typeof e.hasEndedItsLifetime === "function") {
        return !e.hasEndedItsLifetime();
      }

      // if it has a numeric lifetime property, check that
      if ("lifetime" in e && typeof e.lifetime === "number") {
        return e.lifetime > 0;
      }

      // keep everything else
      return true;
    });
  }

  handleCollisionArray(objects: RigidBody2D<Shape2d>[]) {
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

        const Ar = (A.shape as any).radius ?? 0; // fallback if shape has no radius
        const Br = (B.shape as any).radius ?? 0; // fallback if shape has no radius

        const dx = B.shape.x - A.shape.x;
        const dy = B.shape.y - A.shape.y;

        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = Ar + Br;

        // --- No collision ---
        if (dist >= minDist) {
          continue;
        }

        // normalize collision normal
        const nx = dx / dist;
        const ny = dy / dist;

        // avoid overlap bug
        const overlap = minDist - dist;

        A.shape.x -= nx * overlap * 0.5;
        A.shape.y -= ny * overlap * 0.5;

        B.shape.x += nx * overlap * 0.5;
        B.shape.y += ny * overlap * 0.5;

        // bounce collision (simple elastic collision)
        //* needed another types of collision
        const rvx = B.velocity.x - A.velocity.x;
        const rvy = B.velocity.y - A.velocity.y;

        const impactSpeed = rvx * nx + rvy * ny;
        if (impactSpeed > 0) continue; // moving apart already

        const bounce = 1.0; // restitution (1 = full bounce)

        // impulse J = F × Δt = m × Δv
        const invMassA = 1 / A.mass;
        const invMassB = 1 / B.mass;

        const impulse = (-(1 + bounce) * impactSpeed) / (invMassA + invMassB);

        // apply impulse
        A.velocity.x -= impulse * invMassA * nx;
        A.velocity.y -= impulse * invMassA * ny;

        B.velocity.x += impulse * invMassB * nx;
        B.velocity.y += impulse * invMassB * ny;
      }
    }
  }
}

//TANGENTIAL FRICTION
//collision tangent
//friction impulse

//FORCE SYSTEM
// F = m·a
// v += a·dt
// x += v·dt

// Spatial partitions
// QuadTree
// Uniform grid

// applyForce()
// applyFriction()
// applyDrag()
// integrate()
