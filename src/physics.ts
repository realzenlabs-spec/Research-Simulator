import { Body, Box, Vec3, World, HingeConstraint } from "cannon-es";
export function bulkhead() {
  const world = new World({ gravity: new Vec3(0, -9.81, 0) });
  const anchor = new Body({ mass: 0, position: new Vec3(-0.98, 1.24, 3) });
  const leaf = new Body({
    mass: 35,
    position: new Vec3(0, 1.24, 3),
    shape: new Box(new Vec3(0.98, 1.23, 0.057)),
    angularDamping: 0.8,
  });
  world.addBody(anchor);
  world.addBody(leaf);
  const hinge = new HingeConstraint(anchor, leaf, {
    pivotB: new Vec3(-0.98, 0, 0),
    axisA: new Vec3(0, 1, 0),
    axisB: new Vec3(0, 1, 0),
  });
  world.addConstraint(hinge);
  hinge.enableMotor();
  const angle = new Vec3();
  return (dt: number, open: boolean) => {
    leaf.quaternion.toEuler(angle);
    hinge.setMotorSpeed((angle.y - (open ? 1.47 : 0)) * 5);
    world.step(1 / 60, dt, 5);
    return {
      x: leaf.position.x,
      z: leaf.position.z,
      yaw: angle.y,
      pass: angle.y > 1.28,
    };
  };
}
