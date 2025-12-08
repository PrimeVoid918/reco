import type { Vector2D } from "./Physics";

export interface Shape2d {
  w: number;
  h: number;
  x: number;
  y: number;

  ctx: CanvasRenderingContext2D | null;
  draw: (angle?: number) => void;
}

export class Circle implements Shape2d {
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

export class Triangle implements Shape2d {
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
    this.ctx.fillStyle = this.color; // triangle fill color
    this.ctx.strokeStyle = this.color; // triangle outline

    const v1: Vector2D = {
      x: 0,
      y: 25,
    };
    const v2: Vector2D = {
      x: -25,
      y: -25,
    };
    const v3: Vector2D = {
      x: 25,
      y: -25,
    };

    this.ctx.beginPath();
    this.ctx.moveTo(this.x + v1.x, this.y + v1.y); // first vertex (x1, y1)
    this.ctx.lineTo(this.x + v2.x, this.y + v2.y); // second vertex (x2, y2)
    this.ctx.lineTo(this.x + v3.x, this.y + v3.y); // third vertex (x3, y3)
    this.ctx.fill(); // fill the triangle
  }
}

export interface PolygonI extends Shape2d {
  points: Vector2D[];
}

export class Polygon implements PolygonI {
  w: number = 0;
  h: number = 0;
  x: number = 0;
  y: number = 0;
  color: string = "white";
  points: Vector2D[];
  radius: number;
  ctx: CanvasRenderingContext2D | null;

  constructor(
    x: number,
    y: number,
    points: Vector2D[],
    color: string,
    radius: number,
    ctx: CanvasRenderingContext2D | null
  ) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.points = points;
    this.radius = radius;
    this.w = radius * 2;
    this.h = radius * 2;
    this.ctx = ctx;
  }

  //! apply ratatin job
  //! draw(angle)

  draw(angle: number = 0) {
    if (!this.ctx) return;

    const rotatedPoints = this.points.map((p) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: p.x * cos - p.y * sin,
        y: p.x * sin + p.y * cos,
      };
    });

    this.ctx.fillStyle = this.color;
    this.ctx.beginPath();
    this.ctx.moveTo(this.x + rotatedPoints[0].x, this.y + rotatedPoints[0].y);
    for (let i = 1; i < rotatedPoints.length; i++) {
      this.ctx.lineTo(this.x + rotatedPoints[i].x, this.y + rotatedPoints[i].y);
    }
    this.ctx.closePath();
    this.ctx.fill();
  }

  drawHitRadius() {
    if (!this.ctx) return;
    this.ctx.beginPath();
    this.ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    this.ctx.strokeStyle = "red"; // color of the outline
    this.ctx.lineWidth = 2; // optional, thickness of the line
    this.ctx.stroke(); // draw only the outline
  }
}
