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
  new Circle(innerWidth / 2, innerHeight / 2, "red", 25, ctx),
  20
);

const circleObjects: RigidBody2D<Circle>[] = [];

const chornos = new Chrono();
const veloSpeed = 300;
const veloSpeedMultiplier = 2;
const fricSpeed = 0;
circle.friction = { x: fricSpeed, y: fricSpeed };

for (let i = 0; i < 10; i++) {
  circleObjects.push(
    new RigidBody2D(new Circle(i * 100, i * 150, "white", 20, ctx), 2)
  );

  circleObjects[i].friction = { x: fricSpeed, y: fricSpeed };
}
circleObjects.push(circle);

const sandbox = new Environment(innerWidth, innerHeight);

sandbox.initiateEventListeners();

function main() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();

  chornos.update();

  let safety = 0;
  while (chornos.needsUpdate() && safety < chornos.maxUpdates) {
    circleObjects.forEach((obj) => obj.update(chornos.fixedStep));

    sandbox.handleCollisionArray(circleObjects);
    circleObjects.forEach((obj) => sandbox.enforceBounds(obj));

    chornos.consumeStep();
    safety++;
  }

  circleObjects.forEach((obj) => obj.shape.draw());
  sandbox.handleInput([circle], chornos.deltaTime, {
    vs: veloSpeed,
    vsm: veloSpeedMultiplier,
  });

  ctx.fill();
  requestAnimationFrame(main);
}

main();
