import type { Shape2d } from "./Shapes";

export interface Vector2D {
  x: number;
  y: number;
}

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export class RigidBody2D<T extends Shape2d> {
  shape: T;
  mass: number;
  velocity: Vector2D;
  acceleration: Vector2D;
  friction: Vector2D;
  length: Vector2D; //distance

  constructor(shape: T, mass: number) {
    this.shape = shape;
    this.mass = mass;
    this.velocity = { x: 0, y: 0 };
    this.length = { x: 1, y: 1 };
    this.acceleration = { x: 0, y: 0 };
    this.friction = { x: 0, y: 0 };
  }

  update(deltaTime: number) {
    const previousPosition = { x: this.shape.x, y: this.shape.y };

    // acceleration
    this.velocity.x += this.acceleration.x * deltaTime;
    this.velocity.y += this.acceleration.y * deltaTime;

    // friction
    this.velocity.x -= this.velocity.x * this.friction.x * deltaTime;
    this.velocity.y -= this.velocity.y * this.friction.y * deltaTime;

    this.move(deltaTime);

    // displacement
    this.setLength(previousPosition);
  }

  move(deltaTime: number) {
    this.shape.x += this.velocity.x * deltaTime;
    this.shape.y += this.velocity.y * deltaTime;
  }

  setLength(previousPosition: Vector2D) {
    this.length.x = this.shape.x - previousPosition.x;
    this.length.y = this.shape.y - previousPosition.y;
  }

  //acceleration; v/t

  //gravity;
  //friction;
  //drag;
  //collisions;
  //mass;
  //restitution(bounciness);
  //forces(applyForce);
  //impulse;
}

export class Chrono {
  currentTime: number;
  lastTime: number;
  elapsedTime: number;
  deltaTime: number;

  timeUnit: number;

  paused: boolean;

  accumulator: number; // Accumulate time here
  fixedStep: number; // Logic update step (e.g. 1/25)
  maxUpdates: number;

  constructor(fixedFPS = 60) {
    this.currentTime = 0;
    this.lastTime = performance.now();
    this.elapsedTime = 0;
    this.deltaTime = 0;

    this.timeUnit = 1000;

    this.paused = false;

    this.accumulator = 0;
    this.fixedStep = 1 / fixedFPS; // e.g., 0.04 seconds
    this.maxUpdates = 5;
  }

  update() {
    if (this.paused) return;
    this.currentTime = performance.now(); // record current

    // do operations such as time diff
    let rawDelta = (this.currentTime - this.lastTime) / this.timeUnit;
    const MAX_DELTA = 0.1; // 100ms cap
    this.deltaTime = Math.min(rawDelta, MAX_DELTA);

    this.accumulator += this.deltaTime;
    this.lastTime = this.currentTime;
  }

  fps() {
    return 1 / this.deltaTime; // frames per second
  }

  needsUpdate(): boolean {
    return this.accumulator >= this.fixedStep;
  }

  consumeStep() {
    this.accumulator -= this.fixedStep;
  }

  // advance async action shit
  // after(seconds: number, callback: () => void) {
  //   if (this.elapsedTime > seconds) {
  //     callback();
  //     return true;
  //   }
  //   return false;
  // }
}
