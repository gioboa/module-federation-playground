import { aim } from "./aim.ts";
import type { Card } from "./card.ts";
import { BALL, clamp, GRAVITY, HALF_LENGTH, HALF_WIDTH, other, SERVICE_LINE, sideOf, type Spot, type Team, type Vec } from "./dimensions.ts";
import { type Arc, ballAt, fallTime, type Flight, fly } from "./flight.ts";
import { type Move, moveAt, redirect } from "./moves.ts";
import type { Play, Player, Situation } from "./player.ts";
import { type Random, seeded, wobble } from "./random.ts";
import { award, isGoldenPoint, LOVE, type Score } from "./score.ts";
import { OVERHEAD, type ShotName, STROKES } from "./shots.ts";

export type { Move } from "./moves.ts";

/** Somebody in one of the four places: 0 and 1 are the left and right of team 0, 2 and 3 of team 1. */
export type Slot = { id: string; card: Card; player: Player };
export type Lineup = readonly [Slot, Slot, Slot, Slot];
export type Grip = "forehand" | "backhand" | "overhead";

/** A hit, and everything the ball does until the next one. */
export type Contact = {
  at: number;
  /** The next hit, or the end of the point. */
  until: number;
  place: number;
  slot: Slot;
  shot: ShotName;
  grip: Grip;
  spot: Vec;
  flight: Flight;
  stretch: number;
  /** Km/h. */
  speed: number;
  /** Who gets to it, and when. */
  next?: { place: number; at: number; grip: Grip; volley: boolean; stretch: number };
  /** The player's code threw, or answered nonsense. */
  broken?: string;
};

export type Rally = {
  id: number;
  start: number;
  /** When the point is decided, and when the next one begins. */
  decided?: number;
  end?: number;
  before: Score;
  after?: Score;
  winner?: Team;
  serving: number;
  fault: boolean;
  /** The ball in the hand of the server, then dropped and hit after its bounce. */
  toss: Arc[];
  contacts: Contact[];
  moves: [Move[], Move[], Move[], Move[]];
};

type Reach = { place: number; at: number; stretch: number; stand: Spot; grip: Grip };

export const LEAD = 2.1;
const PAUSE = 3.8;
const STEP = 1 / 50;
const teamOf = (place: number): Team => (place < 2 ? 0 : 1);
const mateOf = (place: number) => place ^ 1;
/** The side of x a place covers. Team 1 faces the other way. */
const wingOf = (place: number) => (place === 0 || place === 3 ? -1 : 1);
const runSpeed = (slot: Slot) => 3.1 + 1.9 * slot.card.skills.speed;
const mix = (low: number, high: number, share: number) => low + (high - low) * share;
const still = (spot: Spot, at = 0): Move => ({ start: at, end: at, from: spot, to: spot, speed: { x: 0, z: 0 } });

/** Plays padel. It knows the rules and the physics, and asks the players what to do with every ball. */
export class Match {
  readonly rallies: Rally[] = [];
  readonly lineups: { at: number; slots: Lineup }[];
  score: Score = LOVE;
  private random: Random;
  private pending: { at: number; run: () => void } | undefined;
  private server = 0;
  private now = 0;
  private listeners = new Set<() => void>();

  constructor(slots: Lineup, seed = 1) {
    this.random = seeded(seed);
    this.lineups = [{ at: 0, slots }];
    this.schedule(0, () => this.begin(0, false));
  }

  get slots() {
    return this.lineups.at(-1)!.slots;
  }

  get rally() {
    return this.rallies.at(-1);
  }

  /** Tells about hits, points and substitutions. */
  onChange(listener: () => void) {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }

  private tell() {
    for (const listener of this.listeners) listener();
  }

  /** Plays on until a moment. */
  play(until: number) {
    let changed = false;
    while (this.pending && this.pending.at <= until) {
      const { run } = this.pending;
      this.pending = undefined;
      run();
      changed = true;
    }
    this.now = Math.max(this.now, until);
    if (changed) this.tell();
  }

  /** From now on somebody else plays in this place, also in the middle of a rally. */
  substitute(place: number, slot: Slot) {
    this.lineups.push({ at: this.now, slots: this.slots.with(place, slot) as unknown as Lineup });
    this.tell();
  }

  lineupAt(time: number) {
    return this.lineups.findLast(({ at }) => at <= time)?.slots ?? this.lineups[0]!.slots;
  }

  rallyAt(time: number) {
    return this.rallies.findLast(({ start }) => start <= time) ?? this.rallies[0];
  }

  private standing(place: number, time: number): Spot {
    const { x, z } = moveAt(this.rally!.moves[place]!.at(-1)!, time);
    return { x, z };
  }

  /**
   * Nobody sprints without a reason: with time to spare they arrive just before `latest`. `calm` is how much of it they use.
   * Only somebody who `must` be there in time runs faster than they like.
   */
  private send(place: number, time: number, to: Spot, latest = Infinity, calm = 0, must = true) {
    const moves = this.rally!.moves[place]!;
    const now = moveAt(moves.at(-1)!, time);
    const distance = Math.hypot(to.x - now.x, to.z - now.z);
    const fast = time + 0.18 + distance / (runSpeed(this.slots[place]!) * 0.72);
    const spare = Number.isFinite(latest) ? Math.max(0, latest - fast) : 0;
    const end = fast + Math.min(spare * calm, (fast - time) * 1.3);
    moves.push(redirect(moves.at(-1)!, time, to, Math.max(time + 0.05, must ? Math.min(end, latest) : end)));
  }

  private begin(at: number, fault: boolean) {
    const last = this.rally;
    const { points } = this.score;
    const serving = this.server;
    const side = sideOf(teamOf(serving));
    // The first point is served from the right, as the server sees it.
    const wing = ((points[0] + points[1]) % 2 === 0 ? 1 : -1) * side;
    const hit = at + (fault ? LEAD * 0.75 : LEAD);
    const stand = { x: wing * 2.1, z: side * 7.35 };
    const hand = this.slots[serving]!.card.hand === "right" ? 1 : -1;
    const ball = { x: stand.x + side * hand * 0.3, y: 1.15, z: stand.z - side * 0.42 };

    const homes = [0, 1, 2, 3].map((place): Spot => {
      const mine = sideOf(teamOf(place));
      if (place === serving) return stand;
      if (place === mateOf(serving)) return { x: -wing * 2.3, z: mine * 2.9 };
      // The receiver waits across from the server.
      return { x: wingOf(place) * 2.7, z: mine * (Math.sign(wingOf(place)) === -wing ? 8.2 : 7.2) };
    });
    const rally: Rally = {
      id: this.rallies.length, start: at, before: this.score, serving, fault, contacts: [],
      toss: toss(ball, hit),
      moves: homes.map((home, place) => [last ? still(moveAt(last.moves[place]!.at(-1)!, at), at) : still(home)]) as Rally["moves"],
    };
    this.rallies.push(rally);
    for (let place = 0; place < 4; place++) this.send(place, at, homes[place]!, hit - 0.7);
    this.schedule(hit, () => this.serve(hit, wing, fault));
  }

  private serve(at: number, wing: number, second: boolean) {
    const place = this.server;
    const side = sideOf(teamOf(place));
    const slot = this.slots[place]!;
    const spot = ballAtArcs(this.rally!.toss, at);
    const { touch, power } = slot.card.skills;
    const sigma = (second ? 0.3 : 0.6) * (1.4 - touch);
    const x = -wing * (1 + this.random() * 3.2) + wobble(this.random) * sigma;
    const z = -side * (4.6 + this.random() * 1.6 + wobble(this.random) * sigma);
    const [slow, fast] = STROKES.saque.speed;
    const speed = aim(spot, x, z, mix(slow, fast, (second ? 0.2 : 0.65) * (0.7 + power * 0.4)), 0.14 + wobble(this.random) * 0.07);
    this.fly(place, "saque", "forehand", spot, speed, 0, -wing);
  }

  /** Sends the ball off, and finds out who gets to it. */
  private fly(place: number, shot: ShotName, grip: Grip, spot: Vec, speed: Vec, stretch: number, box?: number, broken?: string) {
    const at = this.pendingTime;
    const team = teamOf(place);
    const { bounce, skid, kick = 0 } = STROKES[shot];
    // The spin of a right-hander takes the ball to their left.
    const spin = kick * -sideOf(team) * (this.slots[place]!.card.hand === "right" ? 1 : -1);
    const flight = fly({ at, from: spot, speed, team, bounce, skid, kick: spin, box });
    const contact: Contact = {
      at, until: flight.end, place, slot: this.slots[place]!, shot, grip, spot, flight, stretch,
      speed: Math.hypot(speed.x, speed.y, speed.z) * 3.6, broken,
    };
    this.rally!.contacts.push(contact);

    const reach = this.reach(contact);
    this.spread(contact, reach);
    if (reach) {
      contact.until = reach.at;
      contact.next = { place: reach.place, at: reach.at, grip: reach.grip, stretch: reach.stretch, volley: !flight.touches.some((touch) => touch.what === "floor" && touch.at <= reach.at) };
      this.schedule(reach.at, () => this.hit(reach));
    } else {
      this.schedule(flight.end, () => this.decide(contact));
    }
  }

  private pendingTime = 0;

  private schedule(at: number, run: () => void) {
    this.pending = { at, run: () => ((this.pendingTime = at), run()) };
  }

  /** The best chance to hit the ball back, if there is one. */
  private reach({ flight, place, shot, at }: Contact): Reach | undefined {
    if (flight.verdict === "net") return;
    const team = other(teamOf(place));
    const side = sideOf(team);
    const bounce = flight.touches.find(({ what }) => what === "floor")?.at ?? Infinity;
    // A ball that is going out is left alone.
    if (flight.verdict === "out" || flight.verdict === "let") return;
    const wing = Math.sign(ballAt(flight, bounce).x) || 1;
    const places = [team * 2, team * 2 + 1].filter((own) => shot !== "saque" || wingOf(own) === wing);

    let best: (Reach & { worth: number }) | undefined;
    for (const own of places) {
      const slot = this.slots[own]!;
      const here = this.standing(own, at);
      const speed = runSpeed(slot);
      const hand = slot.card.hand === "right" ? 1 : -1;
      const taste = this.random() * 0.25;
      for (let time = at + 0.2; time < flight.end; time += STEP) {
        if (shot === "saque" && time <= bounce) continue;
        const ball = ballAt(flight, time);
        const depth = ball.z * side;
        if (depth < 0.35 || depth > 9.7 || ball.y < 0.22 || ball.y > 2.75) continue;
        const high = ball.y > OVERHEAD;
        const offsets: [number, Grip][] = high ? [[hand * 0.25, "overhead"]] : [[hand * 0.62, "forehand"], [-hand * 0.58, "backhand"]];
        for (const [offset, grip] of offsets) {
          const stand = {
            x: clamp(ball.x - offset * side, -HALF_WIDTH + 0.35, HALF_WIDTH - 0.35),
            z: side * clamp(depth + 0.35, 0.6, HALF_LENGTH - 0.35),
          };
          const distance = Math.hypot(stand.x - here.x, stand.z - here.z);
          const slack = time - at - (this.rally!.contacts.length < 3 ? 0 : 0.32) - Math.min(0.2, distance * 0.2) - distance / speed;
          if (slack < 0) continue;
          const height = high ? 1.05 : ball.y < 0.45 ? 0.35 : ball.y < 1.45 ? 1 : 0.65;
          const worth =
            height + Math.min(slack, 0.45) * 2.4 - (time - at) * 0.28 + (depth < 4.5 ? 0.45 : 0) +
            (grip === "backhand" ? -0.2 : 0) + taste;
          if (!best || worth > best.worth) best = { place: own, at: time, stretch: 1 - clamp(slack / 0.5, 0, 1), stand, grip, worth };
        }
      }
    }
    return best;
  }

  /** Where everybody runs once the ball is on its way. */
  private spread({ at, place, shot, flight, spot }: Contact, reach: Reach | undefined) {
    const team = teamOf(place);
    /** Everybody wants to stand still, with both feet on the ground, when the next ball is hit. */
    const settled = (reach?.at ?? flight.end) - 0.14;
    const landing = ballAt(flight, flight.touches[0]?.at ?? flight.end);
    const depth = Math.abs(spot.z);
    const ahead =
      shot === "globo" ? (Math.abs(landing.z) > 6.8 ? 3.1 : 7.2)
      : shot === "chiquita" ? 4.3
      : STROKES[shot].overhead ? 3.5
      : depth < 5 || shot === "saque" || shot === "dejada" ? 2.9
      : 7.3;
    for (const own of [place, mateOf(place)]) {
      const x = clamp(wingOf(own) * 2.35 + landing.x * 0.24, -4.2, 4.2);
      const home = { x, z: sideOf(team) * ahead };
      this.send(own, at, home, settled, 0.9, false);
      if (own !== place) this.giveWay(own, place, at, home);
    }

    const rivals = other(team);
    const side = sideOf(rivals);
    const chaser = reach?.place ?? this.nearest(rivals, at, ballAt(flight, flight.end));
    const mate = mateOf(chaser);
    if (reach) this.send(chaser, at, reach.stand, reach.at - 0.04, 0.55);
    else if (flight.verdict === "bounced" || flight.verdict === "over") {
      // Too late, but they try.
      const goal = ballAt(flight, flight.end);
      const here = this.standing(chaser, at);
      const share = Math.min(1, ((flight.end - at) * 4) / Math.max(0.1, Math.hypot(goal.x - here.x, goal.z - here.z)));
      this.send(chaser, at, {
        x: clamp(mix(here.x, goal.x, share), -4.5, 4.5),
        z: side * clamp(mix(here.z, goal.z, share) * side, 0.8, 9.5),
      });
    }
    const line = reach ? Math.abs(reach.stand.z) : Math.abs(this.standing(mate, at).z);
    const crossed = reach && Math.sign(reach.stand.x) !== wingOf(chaser) && Math.abs(reach.stand.x) > 0.8;
    const goal = {
      x: (crossed ? -Math.sign(reach.stand.x) : wingOf(mate)) * 2.4 + landing.x * 0.1,
      z: side * clamp(line, 2.8, 7.8),
    };
    this.send(mate, at, goal, settled, 0.9, false);
    this.giveWay(mate, chaser, at, goal);
  }

  /** "Mine!" Whoever does not play the ball stays out of the way of their partner. */
  private giveWay(mate: number, chaser: number, at: number, goal: Spot) {
    const moves = this.rally!.moves[mate]!;
    const run = this.rally!.moves[chaser]!.at(-1)!;
    const before = moves.at(-2)!;
    const closest = () => {
      const own = moves.at(-1)!;
      const last = Math.max(run.end, own.end);
      let near = { far: Infinity, x: 0, z: 0 };
      for (let time = at; time <= last; time += 0.06) {
        const one = moveAt(own, time);
        const two = moveAt(run, time);
        const far = Math.hypot(one.x - two.x, one.z - two.z);
        if (far < near.far) near = { far, x: one.x - two.x, z: one.z - two.z };
      }
      return near;
    };
    let best = { move: moves.at(-1)!, far: closest().far };
    const side = Math.sign(goal.z);
    const here = moveAt(before, at);
    // Behind, in front, further out, or simply waiting for them to pass.
    const ways: Spot[] = [
      { x: goal.x, z: goal.z + side * 1.8 }, { x: goal.x, z: goal.z - side * 1.8 },
      { x: goal.x + Math.sign(goal.x || 1) * 1.3, z: goal.z }, { x: here.x, z: here.z }, { x: here.x, z: here.z + side * 1.6 },
    ];
    for (const way of ways) {
      if (best.far > 1.15) break;
      moves.pop();
      this.send(mate, at, { x: clamp(way.x, -4.4, 4.4), z: side * clamp(way.z * side, 1.6, 9.2) });
      const { far } = closest();
      if (far > best.far) best = { move: moves.at(-1)!, far };
    }
    moves[moves.length - 1] = best.move;
  }

  private nearest(team: Team, at: number, { x, z }: Spot) {
    const far = (place: number) => {
      const spot = this.standing(place, at);
      return Math.hypot(spot.x - x, spot.z - z);
    };
    return far(team * 2) <= far(team * 2 + 1) ? team * 2 : team * 2 + 1;
  }

  private hit({ place, stretch, grip }: Reach) {
    const at = this.pendingTime;
    const rally = this.rally!;
    const { flight } = rally.contacts.at(-1)!;
    const ball = ballAt(flight, at);
    const team = teamOf(place);
    const side = sideOf(team);
    const slot = this.slots[place]!;
    const touched = flight.touches.filter((touch) => touch.at <= at);
    const seen = <S extends Spot>(spot: S): S => ({ ...spot, x: spot.x * side, z: spot.z * side });
    const [left, right] = team === 0 ? [2, 3] : [0, 1];
    const situation: Situation = {
      me: seen(this.standing(place, at)),
      mate: seen(this.standing(mateOf(place), at)),
      rivals: [seen(this.standing(left, at)), seen(this.standing(right, at))],
      ball: seen(ball),
      volley: !touched.some(({ what }) => what === "floor"),
      glass: touched.some(({ what }) => what === "glass" || what === "mesh"),
      stretch,
      shots: rally.contacts.length,
      golden: isGoldenPoint(this.score),
      random: this.random,
    };

    const { play, broken } = ask(slot.player, situation);
    const shot = possible(play.shot, situation, grip);
    const stroke = STROKES[shot];
    const { power, touch } = slot.card.skills;
    const low = ball.y < 0.45 ? 0.18 : 0;
    // Long rallies tire everybody.
    const tired = 1 + Math.max(0, rally.contacts.length - 5) * 0.13;
    const sigma = stroke.risk * tired * (0.42 + low + 1.5 * stretch ** 2 + 0.85 * play.pace ** 2) * (1.5 - touch);
    const x = (play.x + wobble(this.random) * sigma * 0.75) * side;
    const z = -side * Math.max(0.5, play.depth + wobble(this.random) * sigma);
    // A serve stays low, so there is not much to do with it.
    const freedom = rally.contacts.length === 1 ? 0.45 : 1;
    const pace = mix(...stroke.speed, clamp(play.pace * freedom * (0.62 + 0.5 * power), 0, 1.1));
    const speed = aim(ball, x, z, pace, 0.2 + wobble(this.random) * sigma * 0.3);
    this.fly(place, shot, grip, ball, speed, stretch, undefined, broken);
  }

  /** Whoever wins a point goes to their partner. */
  private meet(team: Team, at: number) {
    const [left, right] = [team * 2, team * 2 + 1];
    const one = this.standing(left, at);
    const two = this.standing(right, at);
    const x = clamp((one.x + two.x) / 2, -2.5, 2.5);
    const z = sideOf(team) * clamp((Math.abs(one.z) + Math.abs(two.z)) / 2, 2.6, 7.5);
    for (const place of [left, right]) this.send(place, at, { x: x + wingOf(place) * 0.52, z });
  }

  private decide({ flight, place, shot }: Contact) {
    const rally = this.rally!;
    const at = this.pendingTime;
    const team = teamOf(place);
    const good = flight.verdict === "bounced" || flight.verdict === "over";
    rally.decided = at;
    rally.end = at + PAUSE;

    if (flight.verdict === "let") {
      rally.end = at + 1.3;
      return this.schedule(rally.end, () => this.begin(this.pendingTime, rally.fault));
    }
    if (!good && shot === "saque" && !rally.fault) {
      rally.end = at + 1.1;
      return this.schedule(rally.end, () => this.begin(this.pendingTime, true));
    }

    const winner = good ? team : other(team);
    const games = this.score.games[0] + this.score.games[1] + this.score.sets.length * 100;
    rally.winner = winner;
    this.meet(winner, at);
    this.score = rally.after = award(this.score, winner);
    const { games: now, sets, points } = this.score;
    const tieBreak = now[0] === 6 && now[1] === 6;
    const next = [0, 2, 1, 3];
    const turn = () => (this.server = next[(next.indexOf(this.server) + 1) % 4]!);
    if (now[0] + now[1] + sets.length * 100 !== games) turn();
    // In a tie-break the serve moves after the first point, then after every two.
    else if (tieBreak && (points[0] + points[1]) % 2 === 1) turn();
    if (this.score.winner === undefined) this.schedule(rally.end, () => this.begin(this.pendingTime, false));
  }
}

/** Asks a player for a shot. Code from somewhere else may do anything, so a bad answer becomes a safe lob. */
function ask(player: Player, situation: Situation): { play: Play; broken?: string } {
  try {
    const { shot, x, depth, pace } = player.play(situation);
    if (!Object.hasOwn(STROKES, shot) || ![x, depth, pace].every(Number.isFinite)) throw new Error("That is not a shot");
    return { play: { shot, x: clamp(x, -5, 5), depth: clamp(depth, 0.5, 10), pace: clamp(pace, 0, 1) } };
  } catch (error) {
    return { play: { shot: "globo", x: 0, depth: 8, pace: 0.4 }, broken: String(error) };
  }
}

/** Nobody smashes a ball at knee height, whatever their code says. */
function possible(wish: ShotName, { ball, volley }: Situation, grip: Grip): ShotName {
  if (ball.y > OVERHEAD) return STROKES[wish].overhead || wish === "globo" || wish === "dejada" ? wish : "bandeja";
  if (STROKES[wish].overhead || wish === "saque" || wish === "volea" || wish === "derecha" || wish === "reves") {
    return volley ? "volea" : grip === "backhand" ? "reves" : "derecha";
  }
  return wish;
}

function toss(hand: Vec, hit: number): Arc[] {
  const drop = Math.sqrt((2 * (hand.y - BALL)) / GRAVITY);
  const up = GRAVITY * drop * 0.86;
  const rise = fallTimeUp(up, 0.68);
  const none = { x: 0, y: 0, z: 0 };
  return [
    { start: hit - rise - drop, end: hit - rise, from: hand, speed: none },
    { start: hit - rise, end: hit, from: { ...hand, y: BALL }, speed: { ...none, y: up } },
  ];
}

/** Seconds until a ball that leaves the floor first gets to a height. */
const fallTimeUp = (up: number, height: number) => (2 * up) / GRAVITY - fallTime(BALL, up, height);

export function ballAtArcs(arcs: readonly Arc[], time: number) {
  const flight = { arcs } as Flight;
  return ballAt(flight, time);
}
