export interface Shape2d {
  w: number;
  h: number;
  x: number;
  y: number;
}

export interface CircleInterface extends Shape2d {
  color: string;
  radius: number;
  ctx: CanvasRenderingContext2D | null;

  draw: (ctx: CanvasRenderingContext2D | null) => void;
}

export class Circle implements CircleInterface {
  w: number = 0;
  h: number = 0;
  x: number = 0;
  y: number = 0;
  color: string = "white";
  radius: number;
  ctx: CanvasRenderingContext2D | null;

  constructor(
    x: number,
    y: number,
    color: string,
    radius: number,
    ctx: CanvasRenderingContext2D | null
  ) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.radius = radius;
    this.w = radius * 2;
    this.h = radius * 2;
    this.ctx = ctx;
  }

  draw() {
    if (!this.ctx) return;
    this.ctx.beginPath();
    this.ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = this.color;
    this.ctx.fill();
  }
}
