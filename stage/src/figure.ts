import { type Kit, moveAt, type Rally, type Slot, type Vec } from "@vetro/court";
import {
  CapsuleGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Path, PlaneGeometry, Shape, SphereGeometry, Vector3,
} from "three";
import { printRacket, printShirt } from "./print.ts";
import { finish, HIT, JOY, type Pose, prepare, READY, SORROW } from "./strokes.ts";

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
  for (const { palm } of arms) palm.userData.palm = true;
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
  let idle = 0;
  /** Up and to the side. */
  const look = { x: 0, y: 0 };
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
  const free = new Vector3();

  return {
    group,
    /** Above the head, for the name. */
    top,
    /** The hand without the racket. */
    free,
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
      // One cycle is two steps. A foot on the ground stays where it is, so longer steps mean fewer of them.
      const running = Math.min(1, pace / 1.2);
      const reach = Math.min(0.46, 0.12 + pace * 0.08) * running;
      stride += (pace * step) / (4 * Math.max(0.03, reach));
      entered = Math.min(1, entered + delta * 1.6);
      // On a pause nobody breathes.
      idle += Math.abs(step);

      // The hit that is coming, and the one that has just been made.
      const { contacts, toss } = rally;
      const last = contacts.findLast(({ at }) => at <= time);
      const serve = toss.at(-1)!.end;
      const coming = last ? last.next : { place: rally.serving, at: serve, grip: "forehand" as const, volley: false, stretch: 0 };
      const own = contacts.findLast((contact) => contact.place === place && contact.at <= time);
      const before = coming?.place === place ? coming.at - time : Infinity;
      const after = own ? time - own.at : Infinity;

      const grip = before < 0.75 ? coming!.grip : (own?.grip ?? "forehand");
      const plan = prepare(grip, coming?.volley ?? false, !last);
      // Whoever serves waits half turned, with the ball in the free hand.
      const serving = !last && rally.serving === place;
      const loading = Math.max(smooth(plan.from, plan.swing + 0.06, before), serving ? 0.6 * smooth(1.4, 0.2, pace) : 0);
      const swinging = before < plan.swing ? (1 - Math.max(0, before) / plan.swing) ** 2 : 0;
      const end = own && finish(own.shot, own.grip);
      const following = end && after < end.seconds ? 1 - (1 - after / end.seconds) ** 2 : 1;
      const resting = end ? smooth(end.seconds + 0.06, end.seconds + 0.5, after) : 1;
      const stretch = before < 0.75 ? coming!.stretch : own && after < 0.5 ? own.stretch : 0;

      // How the point went, once it is over.
      const since = rally.winner !== undefined && time > rally.decided! ? time - rally.decided! : 0;
      const mood = smooth(0.3, 0.75, since) * smooth(3.7, 3.1, since);
      const joy = rally.winner === team ? mood : 0;
      const sorrow = rally.winner !== team ? mood : 0;

      // Towards the net and the ball. Somebody who runs far turns to where they run, and keeps an eye on the ball.
      const net = team === 0 ? -1 : 1;
      const facing = new Vector3((ball.x - x) * 0.55, 0, net * 6 + (ball.z - z) * 0.25).normalize();
      if (pace > 0.1) {
        const hurry = smooth(2.2, 4.2, pace) * smooth(0.3, 0.55, before) * (swinging ? 0 : 1);
        facing.addScaledVector(new Vector3(vx / pace, 0, vz / pace), hurry * 1.5);
      }
      if (joy) facing.lerp(new Vector3(place % 2 === (team === 0 ? 0 : 1) ? 1 : -1, 0, net * 0.6), joy);
      const want = Math.atan2(-facing.x, -facing.z);
      const turn = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
      yaw += turn * (1 - Math.exp(-delta * (before < 0.5 ? 13 : 9)));
      const forward = new Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
      const right = new Vector3(-forward.z, 0, forward.x);
      const hand = slot?.card.hand === "left" ? -1 : 1;

      // Everybody hops when a rival is about to hit, and lands with bent knees, ready to go either way.
      const rival = coming && coming.place >> 1 !== team ? coming.at - time : Infinity;
      const hop = rival < 0.26 && rival > 0 ? Math.sin(((0.26 - rival) / 0.26) * Math.PI) * 0.075 : 0;
      const heard = last && last.place >> 1 !== team ? time - last.at : Infinity;
      const landing = heard < 0.28 ? Math.sin((heard / 0.28) * Math.PI) * 0.07 : 0;

      const still = 1 - running;
      const reaching = Math.max(swinging, end && after < 0.32 ? 1 - after / 0.32 : 0);
      const planted = Math.max(loading, own && after < 0.35 ? 1 - after / 0.35 : 0) * (1 - running * 0.75);
      const height = before < 0.75 ? ball.y : own && after < 0.32 ? own.spot.y : 1.1;
      const high = grip === "overhead";
      const bend = 0.07 + landing + running * 0.05 + planted * 0.05 + reaching * (Math.max(0, 0.98 - height) * 0.4 + stretch * 0.08) + (high ? loading * (1 - swinging) * 0.1 : 0);
      const bounce = Math.abs(Math.sin(stride * Math.PI * 2)) * 0.045 * running;
      const breath = Math.sin(idle * 2.1 + place * 1.7) * 0.007 * still;
      const spring = (high ? reaching * Math.max(0, height - 2.2) * 0.85 : 0) + joy * Math.max(0, Math.sin(since * 9)) * 0.16;
      const base = new Vector3(x, hop + spring, z);
      // The weight goes from one foot to the other while nothing happens.
      const sway = Math.sin(idle * 1.6 + place * 2.3) * 0.035 * still * (1 - planted) * (1 - mood);
      const hip = base.clone().addScaledVector(right, sway).setY(base.y + 0.95 - bend + bounce + breath);
      const lean = new Vector3(vx, 0, vz).multiplyScalar(0.034).addScaledVector(forward, 0.09 + bend * 0.55 + sorrow * 0.12 - joy * 0.1);
      if (high) lean.addScaledVector(forward, -0.26 * loading * (1 - swinging) + 0.16 * swinging);
      // Far away balls take the whole body with them.
      if (stretch > 0 && reaching > 0) {
        const goal = before < 0.75 ? ball : own!.spot;
        lean.add(new Vector3(goal.x - x, 0, goal.z - z).clampLength(0, 1).multiplyScalar(0.34 * stretch * reaching));
      }
      const neck = hip.clone().add(new Vector3(lean.x, 0.5 - lean.lengthSq() * 0.6, lean.z));

      // The racket has to meet the ball. When the arm is too short, the shoulders and then the hips go with it.
      const meeting = before < plan.swing ? swinging : own ? smooth(0.12, 0, after) : 0;
      if (meeting > 0) {
        const goal = before < plan.swing ? ball : own!.spot;
        const { way: aim, twist: turned } = HIT[before < plan.swing ? grip : own!.grip];
        const wrist = new Vector3(goal.x, goal.y, goal.z)
          .addScaledVector(right, -aim.x * hand * RACKET).addScaledVector(forward, -aim.z * RACKET).add(new Vector3(0, -aim.y * RACKET, 0));
        const joint = neck.clone().addScaledVector(right.clone().applyAxisAngle(UP, -turned * hand), hand * 0.2).add(new Vector3(0, -0.03, 0));
        const gap = wrist.sub(joint);
        const short = gap.length() - (ARM + FOREARM) * 0.97;
        if (short > 0) {
          gap.setLength(short * meeting);
          neck.add(gap);
          hip.addScaledVector(gap, 0.6);
        }
      }

      // The arm: from ready to the back, to the ball, through it, and to ready again.
      const world = ({ hand: at, way }: Pose) => ({
        hand: base.clone().setY(0).addScaledVector(right, at.x * hand).addScaledVector(forward, at.z).add(new Vector3(0, at.y - bend * 0.7 + hop + spring + breath, 0)),
        way: new Vector3().addScaledVector(right, way.x * hand).addScaledVector(forward, way.z).add(new Vector3(0, way.y, 0)),
      });
      const at = world(READY);
      let twist = 0;
      /** The racket may come a little later than the hand, like a whip. */
      const blend = (target: Pose, share: number, spot?: Vec, late = share) => {
        if (share <= 0) return;
        const to = world(target);
        if (spot) to.hand.set(spot.x, spot.y, spot.z).addScaledVector(to.way, -RACKET);
        at.hand.lerp(to.hand, share);
        at.way.lerp(to.way, late).normalize();
        twist += (target.twist * hand - twist) * share;
      };
      blend(joy ? JOY : SORROW, mood);
      if (own && end && resting < 1) {
        blend(HIT[own.grip], 1 - resting, own.spot);
        blend(end, following * (1 - resting));
      }
      if (before < plan.from || serving) {
        blend(plan.pose, loading);
        blend(HIT[grip], swinging, ball, swinging ** 1.7);
      }

      const across = right.clone().applyAxisAngle(UP, -twist);
      const shoulder = (side: number) => neck.clone().addScaledVector(across, side * 0.2).add(new Vector3(0, -0.03, 0));
      const down = new Vector3(0, -1, 0);
      const wrist = new Vector3();
      for (const { side, arm, forearm, palm } of arms) {
        if (side !== hand) continue;
        const elbow = down.clone().addScaledVector(across, side * 0.6).addScaledVector(forward, -0.3);
        wrist.copy(limb(arm, forearm, shoulder(side), at.hand, ARM, FOREARM, elbow));
        const face = new Vector3().crossVectors(new Vector3().crossVectors(at.way, forward).normalize(), at.way).normalize();
        const matrix = new Matrix4().makeBasis(new Vector3().crossVectors(at.way, face), at.way, face);
        palm.position.copy(wrist);
        racket.quaternion.setFromRotationMatrix(matrix);
        racket.position.copy(wrist).addScaledVector(at.way, RACKET);
      }
      for (const { side, arm, forearm, palm } of arms) {
        if (side === hand) continue;
        const elbow = down.clone().addScaledVector(across, side * 0.6);
        // While waiting, the free hand holds the neck of the racket. A backhand keeps it there until the swing.
        const hold = wrist.clone().addScaledVector(at.way, 0.15);
        const rest = hold.clone();
        const aside = base.clone().addScaledVector(right, side * 0.34).addScaledVector(forward, 0.22).setY(hip.y + 0.2);
        const swingArm = Math.sin(stride * Math.PI * 2) * 0.24;
        rest.lerp(aside.addScaledVector(forward, swingArm * running), Math.max(running * 0.85, 1 - resting, mood));
        if (before < plan.from) {
          const point = high
            ? neck.clone().addScaledVector(forward, 0.26).addScaledVector(right, side * 0.08).setY(neck.y + 0.5)
            : base.clone().addScaledVector(across, side * 0.42).addScaledVector(forward, 0.42).setY(hip.y + 0.3);
          if (grip === "backhand") rest.lerp(hold, loading * (1 - swinging));
          else rest.lerp(point, loading * (1 - swinging));
          // For balance, away from the racket.
          rest.lerp(base.clone().addScaledVector(right, side * (0.46 + stretch * 0.1)).addScaledVector(forward, -0.02).setY(hip.y + 0.26), swinging);
        }
        if (serving) rest.lerp(new Vector3(toss[0]!.from.x, toss[0]!.from.y - 0.05, toss[0]!.from.z), smooth(0.25, 0, time - toss[0]!.start) * smooth(1.4, 0.2, pace));
        if (joy) rest.lerp(neck.clone().addScaledVector(right, side * 0.3).setY(neck.y + 0.42 + Math.sin(since * 14) * 0.07), joy);
        if (sorrow) rest.lerp(base.clone().addScaledVector(right, side * 0.24).addScaledVector(forward, 0.1).setY(hip.y - 0.02), sorrow);
        palm.position.copy(limb(arm, forearm, shoulder(side), rest, ARM, FOREARM, elbow));
        free.copy(palm.position);
      }

      // Turned with the shoulders, so that the name stays on the back.
      const spine = new Vector3().subVectors(neck, hip).normalize();
      const behind = new Vector3().crossVectors(across, spine).normalize();
      chest.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(spine, behind), spine, behind));
      chest.position.copy(hip).lerp(neck, 0.56);
      hips.position.copy(hip).add(new Vector3(0, 0.03, 0));
      hips.rotation.y = yaw - twist * 0.4;
      head.position.copy(neck).add(new Vector3(lean.x * 0.3, 0.2, lean.z * 0.3)).addScaledVector(forward, 0.03 + sorrow * 0.03);

      // The eyes stay on the ball, as far as the neck allows.
      const eyes = new Vector3(ball.x, ball.y, ball.z).sub(head.position);
      const wish = Math.atan2(-eyes.x, -eyes.z);
      const sideways = Math.max(-1.15, Math.min(1.15, Math.atan2(Math.sin(wish - yaw), Math.cos(wish - yaw)))) * (1 - mood);
      const up = Math.max(-0.6, Math.min(0.75, Math.atan2(eyes.y, Math.hypot(eyes.x, eyes.z)))) * (1 - mood) - sorrow * 0.55 + joy * 0.15;
      const quick = 1 - Math.exp(-delta * 16);
      look.x += (up - look.x) * quick;
      look.y += (sideways - look.y) * quick;
      head.rotation.set(look.x, yaw + look.y, 0, "YXZ");
      hair.position.copy(head.position).y += 0.008;
      hair.rotation.copy(head.rotation);
      bone(throat, neck, head.position);

      const way = pace > 0.05 ? new Vector3(vx / pace, 0, vz / pace) : forward;
      const ballSide = grip === "backhand" ? -hand : hand;
      for (const { side, thigh, shin, foot } of legs) {
        const phase = (((stride + (side > 0 ? 0 : 0.5)) % 1) + 1) % 1;
        // Half of the time a foot stands, and slides back under a body that moves on. Then it flies forward.
        const flying = phase < 0.5 ? 0 : (phase - 0.5) * 2;
        const along = phase < 0.5 ? reach * (1 - 4 * phase) : reach * (2 * smooth(0, 1, flying) - 1);
        const lift = Math.sin(flying * Math.PI) * (0.07 + reach * 0.28);
        // For a stroke, the foot away from the racket steps in, and the other one carries the weight.
        const front = side === ballSide ? -0.16 : 0.24;
        const from = hip.clone().addScaledVector(right, side * 0.09);
        const to = base.clone()
          .addScaledVector(right, side * (0.2 - running * 0.1 + bend * 0.4 + planted * 0.05))
          .addScaledVector(forward, still * side * hand * 0.05 + planted * front)
          .addScaledVector(way, along);
        if (side === ballSide && stretch > 0) to.addScaledVector(right, side * 0.3 * stretch * reaching);
        to.y += 0.075 + lift * running;
        const ankle = limb(thigh, shin, from, to, THIGH, SHIN, forward);
        foot.position.copy(ankle).addScaledVector(forward, 0.045).setY(ankle.y - 0.03);
        // Heel first, then off the toes.
        foot.rotation.set(running * (phase < 0.5 ? (phase - 0.25) * -0.9 : Math.sin(flying * Math.PI) * -0.5), yaw + side * -0.15, 0, "YXZ");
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
