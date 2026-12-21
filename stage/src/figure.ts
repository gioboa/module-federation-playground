import { type Grip, type Kit, moveAt, type Rally, type Slot, type Vec } from "@vetro/court";
import {
  CapsuleGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Path, PlaneGeometry, Shape, SphereGeometry, Vector3,
} from "three";
import { printRacket, printShirt } from "./print.ts";

const UP = new Vector3(0, 1, 0);
const THIGH = 0.46;
const SHIN = 0.46;
const ARM = 0.29;
const FOREARM = 0.27;
/** From the hand to the middle of the racket. */
const RACKET = 0.33;

const KITS = [
  { shirt: "#ffffff", body: "#cbd6f2", racket: "#0c1430" },
  { shirt: "#0c1430", body: "#33426f", racket: "#ffffff" },
] as const;

const SKIN = "#cf9b78";
const HAIR = "#2b1d16";

const smooth = (low: number, high: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
};

/** Where the hand is and where the racket points: to the racket side, up, and forward. */
type Pose = { hand: Vector3; way: Vector3; twist: number };
const pose = (hand: [number, number, number], way: [number, number, number], twist: number): Pose =>
  ({ hand: new Vector3(...hand), way: new Vector3(...way).normalize(), twist });

const READY = pose([0.12, 1.08, 0.4], [-0.25, 0.85, 0.45], 0);
const BACK: Record<Grip, Pose> = {
  forehand: pose([0.55, 1.2, -0.24], [0.45, 0.6, -0.65], 0.85),
  backhand: pose([-0.36, 1.2, -0.02], [-0.55, 0.6, -0.55], -0.95),
  overhead: pose([0.34, 1.66, -0.16], [0.1, -0.35, -0.9], 0.7),
};
const HIT: Record<Grip, Pose> = {
  forehand: pose([0, 0, 0], [0.85, 0.12, 0.42], 0.1),
  backhand: pose([0, 0, 0], [-0.85, 0.12, 0.42], -0.25),
  overhead: pose([0, 0, 0], [0.12, 0.95, 0.22], 0),
};
const THROUGH: Record<Grip, Pose> = {
  forehand: pose([-0.24, 1.42, 0.34], [-0.6, 0.65, 0.1], -0.6),
  backhand: pose([0.5, 1.42, 0.26], [0.6, 0.65, 0.1], 0.5),
  overhead: pose([-0.24, 0.86, 0.42], [-0.35, -0.65, 0.5], -0.6),
};

function racketShape() {
  const head = new Shape();
  head.absellipse(0, 0, 0.125, 0.145, 0, Math.PI * 2);
  for (const [x, y] of [[0, 0], [0.05, 0], [-0.05, 0], [0.025, 0.045], [-0.025, 0.045], [0.025, -0.045], [-0.025, -0.045], [0, 0.09], [0, -0.09]] as const) {
    const hole = new Path();
    hole.absarc(x, y, 0.011, 0, Math.PI * 2);
    head.holes.push(hole);
  }
  return new ExtrudeGeometry(head, { depth: 0.036, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -0.018);
}

const shapes = {
  shin: new CapsuleGeometry(0.052, SHIN, 4, 12),
  thigh: new CapsuleGeometry(0.075, THIGH, 4, 12),
  arm: new CapsuleGeometry(0.042, ARM, 4, 10),
  forearm: new CapsuleGeometry(0.035, FOREARM, 4, 10),
  // The seam of the print goes to the front.
  chest: new CapsuleGeometry(0.155, 0.3, 8, 28).rotateY(-Math.PI / 2).scale(1.14, 1, 0.84),
  hips: new SphereGeometry(0.15, 18, 14).scale(1.02, 0.95, 0.86),
  head: new SphereGeometry(0.112, 24, 18).scale(0.9, 1.12, 0.98),
  neck: new CapsuleGeometry(0.046, 0.1, 4, 10),
  hand: new SphereGeometry(0.043, 12, 10),
  // Hair covers the top and the back, a little lower than the forehead.
  hair: new SphereGeometry(0.122, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52).scale(0.92, 1.14, 1).rotateX(0.42),
  foot: new CapsuleGeometry(0.045, 0.13, 4, 10).rotateX(Math.PI / 2),
  face: racketShape(),
  handle: new CylinderGeometry(0.015, 0.017, 0.2, 10),
};

/** A player without a face: the way they move has to be enough. */
export function createFigure(team: 0 | 1, place: number) {
  const group = new Group();
  const paint = (color: string) => new MeshLambertMaterial({ color });
  const shirt = paint("#ffffff");
  const print = paint("#ffffff");
  const shorts = paint("#ffffff");
  const shoes = paint("#ffffff");
  const body = paint("#ffffff");
  const tool = paint("#ffffff");
  const sticker = new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide });
  const add = (shape: keyof typeof shapes, material: MeshLambertMaterial) => {
    const part = new Mesh(shapes[shape], material);
    part.castShadow = true;
    group.add(part);
    return part;
  };
  const legs = [-1, 1].map((side) => ({ side, thigh: add("thigh", shorts), shin: add("shin", body), foot: add("foot", shoes) }));
  const arms = [-1, 1].map((side) => ({ side, arm: add("arm", shirt), forearm: add("forearm", body), palm: add("hand", body) }));
  const chest = add("chest", print);
  const hips = add("hips", shorts);
  const head = add("head", body);
  const throat = add("neck", body);
  const locks = paint("#ffffff");
  const hair = add("hair", locks);
  const racket = new Group();
  for (const shape of ["face", "handle"] as const) {
    const part = new Mesh(shapes[shape], tool);
    part.castShadow = true;
    if (shape === "handle") part.position.y = -0.24;
    racket.add(part);
  }
  // The brand is on both faces.
  for (const side of [1, -1]) {
    const label = new Mesh(new PlaneGeometry(0.22, 0.25), sticker);
    label.position.z = side * 0.0195;
    if (side < 0) label.rotation.y = Math.PI;
    racket.add(label);
  }
  group.add(racket);

  function wear(kit: Kit | undefined, name: string) {
    const pair = KITS[team];
    const own = kit ?? {
      shirt: pair.shirt, trim: pair.body, shorts: pair.shirt, shoes: pair.shirt, racket: { brand: "", color: pair.racket, ink: pair.shirt },
    };
    shirt.color.set(own.shirt);
    shorts.color.set(own.shorts);
    shoes.color.set(own.shoes);
    locks.color.set(kit ? HAIR : pair.shirt);
    body.color.set(kit ? SKIN : pair.body);
    tool.color.set(own.racket.color);
    print.map?.dispose();
    print.map = printShirt(own, name);
    print.needsUpdate = true;
    sticker.map?.dispose();
    sticker.map = printRacket(own.racket);
    sticker.needsUpdate = true;
  }

  let slot: Slot | undefined;
  let stride = 0;
  let yaw = team === 0 ? 0 : Math.PI;
  let entered = 1;
  let hidden = false;

  const bone = (part: Mesh, from: Vector3, to: Vector3) => {
    part.position.addVectors(from, to).multiplyScalar(0.5);
    part.quaternion.setFromUnitVectors(UP, new Vector3().subVectors(to, from).normalize());
  };

  /** Bends a limb of two bones towards `hint`, and returns where it really ends. */
  const limb = (upper: Mesh, lower: Mesh, from: Vector3, to: Vector3, one: number, two: number, hint: Vector3) => {
    const way = new Vector3().subVectors(to, from);
    const reach = Math.min(way.length(), (one + two) * 0.998);
    way.normalize();
    const end = from.clone().addScaledVector(way, reach);
    const along = (one * one - two * two + reach * reach) / (2 * reach);
    const out = Math.sqrt(Math.max(0, one * one - along * along));
    const bend = hint.clone().addScaledVector(way, -hint.dot(way)).normalize();
    const joint = from.clone().addScaledVector(way, along).addScaledVector(bend, out);
    bone(upper, from, joint);
    bone(lower, joint, end);
    return end;
  };

  const top = new Vector3();

  return {
    group,
    /** Above the head, for the name. */
    top,
    get slot() {
      return slot;
    },
    /** Who plays here now. A newcomer grows out of the turf. */
    dress(next: Slot, quiet: boolean) {
      if (next === slot) return false;
      const change = Boolean(slot) && !quiet;
      slot = next;
      wear(next.card.kit, next.card.name);
      if (change) entered = 0;
      return change;
    },
    hide(value: boolean) {
      hidden = value;
    },
    update(rally: Rally, time: number, step: number, delta: number, ball: Vec) {
      const track = rally.moves[place]!;
      const { x, z, vx, vz } = moveAt(track.findLast(({ start }) => start <= time) ?? track[0]!, time);
      const pace = Math.hypot(vx, vz);
      stride += pace * step * 3;
      entered = Math.min(1, entered + delta * 1.6);

      // The hit that is coming, and the one that has just been made.
      const { contacts, toss } = rally;
      const last = contacts.findLast(({ at }) => at <= time);
      const serve = toss.at(-1)!.end;
      const coming = last ? last.next : { place: rally.serving, at: serve, grip: "forehand" as const };
      const own = contacts.findLast((contact) => contact.place === place && contact.at <= time);
      const before = coming?.place === place ? coming.at - time : Infinity;
      const after = own ? time - own.at : Infinity;

      const net = team === 0 ? -1 : 1;
      const want = Math.atan2((ball.x - x) * -0.55, -(net * 6 + (ball.z - z) * 0.25)) ;
      const turn = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
      yaw += turn * (1 - Math.exp(-delta * 9));
      const forward = new Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
      const right = new Vector3(-forward.z, 0, forward.x);
      const hand = slot?.card.hand === "left" ? -1 : 1;

      const grip = before < 0.6 ? coming!.grip : (own?.grip ?? "forehand");
      const loading = smooth(0.6, 0.2, before);
      const swinging = before < 0.16 ? (1 - Math.max(0, before) / 0.16) ** 2 : 0;
      const following = after < 0.17 ? 1 - (1 - after / 0.17) ** 2 : 1;
      const resting = smooth(0.17, 0.62, after);

      // Everybody hops when a rival is about to hit, to be light on their feet.
      const rival = coming && coming.place >> 1 !== team ? coming.at - time : Infinity;
      const hop = rival < 0.24 && rival > -0.02 ? Math.sin(((0.24 - rival) / 0.26) * Math.PI) * 0.07 : 0;

      const reaching = Math.max(swinging, after < 0.3 ? 1 - after / 0.3 : 0);
      const height = before < 0.6 ? ball.y : (own && after < 0.3 ? own.spot.y : 1.1);
      const bend = 0.06 + Math.min(0.08, pace * 0.018) + reaching * Math.max(0, 0.95 - height) * 0.42;
      const bounce = Math.abs(Math.sin(stride)) * 0.035 * Math.min(1, pace / 2);
      const spring = grip === "overhead" ? reaching * Math.max(0, height - 2.25) * 0.8 : 0;
      const base = new Vector3(x, hop + spring, z);
      const hip = base.clone().setY(base.y + 0.95 - bend + bounce);
      const lean = new Vector3(vx, 0, vz).multiplyScalar(0.028).addScaledVector(forward, 0.09 + bend * 0.5);
      if (grip === "overhead") lean.addScaledVector(forward, -0.2 * loading * (1 - swinging));
      const neck = hip.clone().add(new Vector3(lean.x, 0.5, lean.z));

      // The arm: from ready to the back, to the ball, through it, and to ready again.
      const world = ({ hand: at, way }: Pose) => ({
        hand: base.clone().setY(0).addScaledVector(right, at.x * hand).addScaledVector(forward, at.z).add(new Vector3(0, at.y - bend * 0.6 + hop + spring, 0)),
        way: new Vector3().addScaledVector(right, way.x * hand).addScaledVector(forward, way.z).add(new Vector3(0, way.y, 0)),
      });
      const at = world(READY);
      let twist = 0;
      const blend = (target: Pose, share: number, spot?: Vec) => {
        if (share <= 0) return;
        const to = world(target);
        if (spot) to.hand.set(spot.x, spot.y, spot.z).addScaledVector(to.way, -RACKET);
        at.hand.lerp(to.hand, share);
        at.way.lerp(to.way, share).normalize();
        twist += (target.twist * hand - twist) * share;
      };
      if (after < 0.62 && own) {
        blend(HIT[own.grip], 1 - resting, own.spot);
        blend(THROUGH[own.grip], following * (1 - resting));
      }
      if (before < 0.6) {
        blend(BACK[grip], loading);
        blend(HIT[grip], swinging, ball);
      }

      const across = right.clone().applyAxisAngle(UP, -twist);
      const shoulder = (side: number) => neck.clone().addScaledVector(across, side * 0.2).add(new Vector3(0, -0.03, 0));
      const down = new Vector3(0, -1, 0);
      for (const { side, arm, forearm, palm } of arms) {
        const from = shoulder(side);
        const elbow = down.clone().addScaledVector(across, side * 0.6);
        if (side === hand) {
          const end = limb(arm, forearm, from, at.hand, ARM, FOREARM, elbow);
          const face = new Vector3().crossVectors(new Vector3().crossVectors(at.way, forward).normalize(), at.way).normalize();
          const matrix = new Matrix4().makeBasis(new Vector3().crossVectors(at.way, face), at.way, face);
          palm.position.copy(end);
          racket.quaternion.setFromRotationMatrix(matrix);
          racket.position.copy(end).addScaledVector(at.way, RACKET);
        } else {
          // The free hand holds the ball before a serve, and points at it before an overhead.
          const rest = base.clone().addScaledVector(right, side * 0.16).addScaledVector(forward, 0.36).setY(hip.y + 0.22);
          if (!last && rally.serving === place) rest.lerp(new Vector3(ball.x, 1.05, ball.z), time < toss[0]!.start ? 1 : smooth(0.3, 0, time - toss[0]!.start));
          if (grip === "overhead") rest.lerp(neck.clone().addScaledVector(forward, 0.3).setY(neck.y + 0.45), loading * (1 - swinging));
          else rest.addScaledVector(right, side * 0.24 * reaching);
          palm.position.copy(limb(arm, forearm, from, rest, ARM, FOREARM, elbow));
        }
      }

      // Turned with the shoulders, so that the name stays on the back.
      const spine = new Vector3().subVectors(neck, hip).normalize();
      const behind = new Vector3().crossVectors(across, spine).normalize();
      chest.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(spine, behind), spine, behind));
      chest.position.copy(hip).lerp(neck, 0.56);
      hips.position.copy(hip).add(new Vector3(0, 0.03, 0));
      head.position.copy(neck).add(new Vector3(lean.x * 0.3, 0.2, lean.z * 0.3)).addScaledVector(forward, 0.03);

      head.rotation.set(0, yaw, 0);
      hair.position.copy(head.position).y += 0.008;
      hair.rotation.copy(head.rotation);
      bone(throat, neck, head.position);
      hips.rotation.y = yaw;

      const running = Math.min(1, pace / 1.4);
      const way = pace > 0.05 ? new Vector3(vx, 0, vz).normalize() : forward;
      for (const { side, thigh, shin, foot } of legs) {
        const swing = stride + (side > 0 ? 0 : Math.PI);
        const step = Math.min(0.42, 0.12 + pace * 0.075);
        const from = hip.clone().addScaledVector(right, side * 0.09);
        const to = base.clone()
          .addScaledVector(right, side * (0.2 - running * 0.1 + bend * 0.35))
          .addScaledVector(forward, (1 - running) * side * hand * 0.05)
          .addScaledVector(way, Math.sin(swing) * step * running);
        to.y += 0.075 + Math.max(0, Math.cos(swing)) * 0.17 * running;
        const end = limb(thigh, shin, from, to, THIGH, SHIN, forward);
        foot.position.copy(end).addScaledVector(forward, 0.045).setY(end.y - 0.03);
        foot.rotation.y = yaw + side * -0.15;
      }

      const grown = 1 - (1 - entered) ** 3 * Math.cos(entered * 7);
      group.visible = !hidden;
      // Grows in place: scaled around the feet.
      group.scale.setScalar(Math.max(0.001, grown));
      group.position.set(x * (1 - grown), 0, z * (1 - grown));
      top.set(x, head.position.y + 0.32, z);
    },
  };
}

export type Figure = ReturnType<typeof createFigure>;
