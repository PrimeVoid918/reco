import { Bullet, type Ship } from "./Entities";
import type { RigidBody2D } from "./Physics";
import type { Polygon } from "./Shapes";

interface ObjectEmitterI {
  cooldown: number;
  timer: number;
}

export class ObjectEmitter<T extends RigidBody2D<Polygon>>
  implements ObjectEmitterI
{
  cooldown: number;
  timer: number;

  constructor(cooldown: number, timer: number) {
    this.cooldown = cooldown;
    this.timer = timer;
  }

  update(dt: number) {
    this.timer -= dt;
  }
}

type BulletFactory = (ship: Ship) => Bullet;

export class Gun extends ObjectEmitter<Bullet> {
  projectileSpeed: number;
  projectileFactory: BulletFactory;

  constructor(
    cooldown: number,
    speed: number,
    projectileFactory: BulletFactory
  ) {
    super(cooldown, 0); //timer is zero
    this.projectileSpeed = speed;
    this.projectileFactory = projectileFactory;
  }

  fire(ship: Ship, dt: number): Bullet | null {
    this.timer -= dt;
    if (this.timer > 0) return null;

    this.timer = this.cooldown;

    // const bullet = new Bullet(
    //   spawnX,
    //   spawnY,
    //   100, // mass
    //   "red",
    //   20, // bullet radius
    //   ship.shape.ctx,
    //   dir,
    //   this.projectileSpeed,
    //   angle // 🔥 PASS ANGLE HERE
    // );

    return this.projectileFactory(ship);
  }
}
