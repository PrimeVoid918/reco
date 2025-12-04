import { Chrono, RigidBody2D } from "./objects/Physics";
import { Circle } from "./objects/Shapes";
import { Environment } from "./sandbox/canvas";

const canvas = document.querySelector("#canvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

canvas.style.border = "1px solid red";

// canvas.width = 960;
// canvas.height = 540;

// canvas.style.width = "1920px";
// canvas.style.height = "1080px";

const innerWidth = window.innerWidth;
const innerHeight = window.innerHeight;

canvas.width = innerWidth;
canvas.height = innerHeight;

const circle = new RigidBody2D(
  new Circle(innerWidth / 2, innerHeight / 2, "white", 25, ctx)
);

const chornos = new Chrono();
const veloSpeed = 300;
const veloSpeedMultiplier = 4;
const fricSpeed = 0;
circle.friction = { x: fricSpeed, y: fricSpeed };

const sandbox = new Environment(innerWidth, innerHeight);

sandbox.initiateEventListeners();

function main() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();

  chornos.update();

  let safety = 0;
  while (chornos.needsUpdate() && safety < chornos.maxUpdates) {
    circle.update(chornos.fixedStep); // PHYSICS STEP
    sandbox.enforceBounds(circle); // PHYSICS STEP
    chornos.consumeStep();
    safety++;
  }

  circle.shape.draw();
  sandbox.handleInput([circle], chornos.deltaTime, {
    vs: veloSpeed,
    vsm: veloSpeedMultiplier,
  });

  // console.log(circle.velocity.y);

  sandbox.enforceBounds(circle);

  ctx.fill();
  requestAnimationFrame(main);
}

main();
