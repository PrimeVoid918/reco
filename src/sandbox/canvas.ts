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
}
