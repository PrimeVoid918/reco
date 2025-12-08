import { Ship } from "./objects/Entities";
import { Chrono } from "./objects/Physics";
import { Environment } from "./sandbox/Environment";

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
ctx.translate(canvas.width / 2, canvas.height / 2); // move origin to center
ctx.scale(1, -1);

const ship = new Ship(0, 0, 25, "white", 25, ctx);

const chornos = new Chrono();

const environment = new Environment(
  { width: innerWidth, height: innerHeight },
  ctx
);

environment.initiateEventListeners();
environment.entities.push(ship);

function main() {
  environment.updateDrawing();

  chornos.update();

  environment.updatePhysics(chornos);

  // circleObjects.forEach((obj) => obj.shape.draw());
  ship.shape.drawHitRadius();
  environment.drawEntities();
  environment.handleInput([ship], chornos.deltaTime);

  requestAnimationFrame(main);
}

main();
