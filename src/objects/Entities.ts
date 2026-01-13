import { Gun } from "./Emitters";
import { RigidBody2D, type Vector2D } from "./Physics";
import { Polygon } from "./Shapes";

interface ShipI {}

export class Ship extends RigidBody2D<Polygon> implements ShipI {
  gun: Gun;
  bulletTemplate: Partial<Bullet>;
  angle: number;
  length: Vector2D;

  static centerOffset: number = 5;
  static shipUnitPoints: Vector2D[] = [
    { x: 0, y: 10 },
    { x: 10, y: -10 },
    { x: 0, y: -5 },
    { x: -10, y: -10 },
  ];
  constructor(
    x: number,
    y: number,
    mass: number,
    color = "white",
    radius = 25,
    ctx: CanvasRenderingContext2D | null,
    bulletTemplate?: Bullet
  ) {
    const scaledPoints = Ship.shipUnitPoints.map((p) => ({
      x: p.x * (radius / 20), // scale according to radius
      y: p.y * (radius / 20),
    }));

    const shape = new Polygon(x, y, scaledPoints, color, radius, ctx);
    super(shape, mass);
    this.angle = 0;
    this.length = { x: 1, y: 1 };

    this.bulletTemplate =
      bulletTemplate ??
      new Bullet(x, y, 100, "red", 20, ctx, { x: 0, y: 1 }, 1000, 0, 3);

    this.gun = new Gun(
      0, // cooldown
      0, // speed
      (ship: Ship) => {
        // projectileFactory
        const angle = ship.angle + Math.PI / 2;
        const dir = { x: Math.cos(angle), y: Math.sin(angle) };
        const spawnOffset = ship.shape.radius + 5 + 2;

        return new Bullet(
          ship.shape.x + dir.x * spawnOffset,
          ship.shape.y + dir.y * spawnOffset,
          2000, // bullet mass
          "oranges",
          50, // redius
          ship.shape.ctx,
          dir,
          1000, // speed
          angle,
          3 // lifetime
        );
      }
    );
  }

  applyThrust(thrust: number) {
    const angleCorrected = this.angle + Math.PI / 2; // rotate so 0 = +Y
    this.applyForce({
      x: Math.cos(angleCorrected) * thrust,
      y: Math.sin(angleCorrected) * thrust,
    });
  }

  getFirePointWorldPosition(): Vector2D {
    const angleCorrected = this.angle + Math.PI / 2; // rotate so 0 = +Y
    return {
      x: this.shape.x + Math.cos(angleCorrected) * this.shape.radius,
      y: this.shape.y + Math.sin(angleCorrected) * this.shape.radius,
    };
  }

  rotate(deltaAngle: number) {
    this.angle += deltaAngle;
  }

  draw() {
    this.shape.drawHitRadius();
    this.shape.draw(this.angle);
  }

  handleInput(keysPressed: Record<string, boolean>, dt: number) {
    const thrustPower = 10000;
    const rotationSpeed = 3;

    if (keysPressed["ArrowUp"]) {
      this.applyThrust(thrustPower);
    }
    if (keysPressed["ArrowLeft"]) this.rotate(rotationSpeed * dt);
    if (keysPressed["ArrowRight"]) this.rotate(-rotationSpeed * dt);
    if (keysPressed[" "]) {
      const bullet = this.gun.fire(this, dt);
      // console.log(bullet);
      if (bullet) this.pendingBullets.push(bullet);
    }
  }
}

export class Bullet extends RigidBody2D<Polygon> {
  static centerOffset: number = 5;
  static shipUnitPoints: Vector2D[] = [
    { x: -10, y: 5 },
    { x: 10, y: 5 },
    { x: 10, y: -5 },
    { x: -10, y: -5 },
  ];

  velocity: Vector2D;
  angle: number;
  lifetime: number;

  constructor(
    x: number,
    y: number,
    mass: number,
    color = "red",
    radius = 5,
    ctx: CanvasRenderingContext2D | null,
    dir: Vector2D,
    speed: number,
    angle: number,
    lifetime: number = 3
  ) {
    const scaledPoints = Bullet.shipUnitPoints.map((p) => ({
      x: p.x * (radius / 20), // scale according to radius
      y: p.y * (radius / 20),
    }));

    const shape = new Polygon(x, y, scaledPoints, color, radius, ctx);
    super(shape, mass);

    this.angle = angle;
    this.velocity = {
      x: dir.x * speed,
      y: dir.y * speed,
    };
    this.lifetime = lifetime;
  }

  update(dt: number) {
    this.shape.x += this.velocity.x * dt;
    this.shape.y += this.velocity.y * dt;
    this.lifetime -= dt;
  }

  hasEndedItsLifetime(): boolean {
    return this.lifetime <= 0;
  }
}
