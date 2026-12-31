import { outcomeOf, pointNames, type Rally, tape } from "@vetro/court";
import { listen } from "./sound.ts";

/** How long the players celebrate in the video. The next serve comes a second later. */
const AFTER = 2.8;
const LONGEST = 1920;
const FONT = '"Archivo Variable", system-ui, sans-serif';
const BALL = "#e6f531";
const INK = "#0c1430";
/** MP4 opens everywhere, but not every browser can write it. */
const TYPES = ["video/mp4;codecs=avc1.64002A,mp4a.40.2", "video/mp4;codecs=avc1.64002A,opus", "video/webm;codecs=vp9,opus", "video/webm"];

export type Film = {
  /** The video, or nothing when somebody cancelled it or moved the match elsewhere. */
  done: Promise<File | undefined>;
  cancel: () => void;
};

const even = (value: number) => Math.round(value / 2) * 2;

/** Plays a rally again and records it, with the names, the score and the sounds. `host` is where the stage is mounted. */
export function film(host: HTMLElement, rally: Rally, onProgress: (share: number) => void): Film {
  const source = host.querySelector("canvas");
  const type = TYPES.find((one) => MediaRecorder.isTypeSupported(one));
  const from = rally.toss[0]!.start;
  const to = (rally.decided ?? from) + AFTER;
  if (!source || !type) throw new Error("This browser cannot record the court");

  /** The part of the stage that is not behind the controls of the page. */
  const seen = () => {
    const bottom = Number.parseFloat(getComputedStyle(host).getPropertyValue("--stage-bottom")) || 0;
    return { width: host.clientWidth, height: host.clientHeight - bottom };
  };
  const first = seen();
  const unit = Math.min(devicePixelRatio, LONGEST / Math.max(first.width, first.height));
  const canvas = Object.assign(document.createElement("canvas"), { width: even(first.width * unit), height: even(first.height * unit) });
  const pen = canvas.getContext("2d", { alpha: false })!;

  function write(text: string, x: number, y: number, size: number, weight: number, color = "#fff") {
    pen.font = `${weight} ${size}px ${FONT}`;
    pen.fillStyle = color;
    pen.fillText(text, x, y);
    return pen.measureText(text).width;
  }
  function dot(x: number, y: number, radius: number, color: string, ring = false) {
    pen.beginPath();
    pen.arc(x, y, radius, 0, Math.PI * 2);
    pen.fillStyle = color;
    pen.fill();
    if (!ring) return;
    pen.lineWidth = 1.2;
    pen.strokeStyle = "rgb(255 255 255 / 0.75)";
    pen.stroke();
  }

  function drawNames() {
    const corner = host.getBoundingClientRect();
    for (const label of host.querySelectorAll<HTMLElement>(".vetro-name")) {
      if (getComputedStyle(label).visibility === "hidden") continue;
      const [name, shot] = label.children;
      for (const line of [name!, shot!]) {
        const box = line.getBoundingClientRect();
        const x = box.left - corner.left;
        const y = box.top - corner.top + box.height / 2;
        pen.globalAlpha = line === shot ? Number(getComputedStyle(line).opacity) : 1;
        if (line === name) dot(x + 3.5, y, 3.5, label.dataset.pair === "1" ? INK : "#fff", label.dataset.pair === "1");
        write(line.textContent ?? "", line === name ? x + 13 : x, y, 13, line === name ? 600 : 450);
      }
    }
    pen.globalAlpha = 1;
  }

  function drawScore(time: number, width: number) {
    const decided = rally.decided !== undefined && time >= rally.decided;
    const score = (decided && rally.after) || rally.before;
    const slots = tape.match!.lineupAt(time);
    const points = pointNames(score);
    const left = 24;
    let end = 0;
    for (const team of [0, 1] as const) {
      const y = 32 + team * 26;
      dot(left + 4.5, y, 4.5, team ? INK : "#fff", team === 1);
      let x = left + 18;
      for (const place of [team * 2, team * 2 + 1]) {
        x += write(slots[place]!.card.name, x, y, 15, 600) + 8;
        if (rally.serving === place) dot(x, y, 3.5, BALL);
        x += 10;
      }
      end = Math.max(end, x);
    }
    pen.textAlign = "right";
    for (const team of [0, 1] as const) {
      const y = 32 + team * 26;
      let x = end + 14;
      for (const set of score.sets) x += write(String(set[team]), x, y, 15, set[team]! < set[1 - team]! ? 400 : 600) && 24;
      if (score.winner !== undefined) continue;
      write(String(score.games[team]), x, y, 15, 600);
      write(points[team]!, x + 38, y, 15, 600, BALL);
    }
    write("Vetro", width - 24, 32, 22, 800);
    pen.textAlign = "left";
    if (decided) write(outcomeOf(rally), left, 86, 15, 600, BALL);
  }

  function draw(time: number) {
    const { width, height } = seen();
    // When a panel opens, the stage gets narrower. The video keeps its shape and stays full.
    const scale = Math.max(canvas.width / width, canvas.height / height);
    const ratio = source!.width / host.clientWidth;
    pen.shadowColor = "transparent";
    pen.setTransform(scale, 0, 0, scale, (canvas.width - width * scale) / 2, (canvas.height - height * scale) / 2);
    pen.drawImage(source!, 0, 0, source!.width, height * ratio, 0, 0, width, height);
    pen.textBaseline = "middle";
    pen.shadowColor = "rgb(6 13 42 / 0.8)";
    pen.shadowBlur = 5 * scale;
    drawNames();
    pen.setTransform(unit, 0, 0, unit, 0, 0);
    pen.shadowColor = "transparent";
    const shade = pen.createLinearGradient(0, 0, 0, 130);
    shade.addColorStop(0, "rgb(6 13 42 / 0.62)");
    shade.addColorStop(1, "rgb(6 13 42 / 0)");
    pen.fillStyle = shade;
    pen.fillRect(0, 0, canvas.width / unit, 130);
    pen.shadowColor = "rgb(6 13 42 / 0.7)";
    drawScore(time, canvas.width / unit);
  }

  let cancel = () => {};
  const done = new Promise<File | undefined>((resolve, reject) => {
    const audio = new AudioContext();
    const sound = audio.createMediaStreamDestination();
    const stream = canvas.captureStream(60);
    for (const track of sound.stream.getAudioTracks()) stream.addTrack(track);
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 12_000_000 });
    const parts: Blob[] = [];

    tape.seek(from);
    tape.play();
    const { match } = tape;
    const hush = listen(audio, sound);
    let last = from;
    let whole = false;

    /** Neither a pause nor a visit to another tab ends up in the video. */
    const hold = () => {
      const still = document.hidden || !tape.playing;
      if (still && recorder.state === "recording") recorder.pause();
      if (!still && recorder.state === "paused") recorder.resume();
    };
    const leave = [
      tape.subscribe(hold),
      tape.onFrame((time) => {
        // Somebody went to another moment, or started another match.
        if (tape.match !== match || time < last || time - last > 0.5) return stop();
        last = time;
        draw(time);
        if (recorder.state === "inactive") recorder.start(1000);
        onProgress(Math.min(1, (time - from) / (to - from)));
        if (time >= to) {
          whole = true;
          stop();
        }
      }),
      hush,
      () => document.removeEventListener("visibilitychange", hold),
    ];
    document.addEventListener("visibilitychange", hold);

    function stop() {
      for (const end of leave.splice(0)) end();
      if (recorder.state === "inactive") finish();
      else recorder.stop();
    }
    function finish() {
      for (const track of stream.getTracks()) track.stop();
      if (!whole) return resolve(undefined);
      const plain = type!.split(";")[0]!;
      resolve(new File(parts, `${title(rally)}.${plain.split("/")[1]}`, { type: plain }));
    }
    recorder.ondataavailable = ({ data }) => void (data.size && parts.push(data));
    recorder.onstop = finish;
    recorder.onerror = (event) => {
      reject((event as ErrorEvent).error ?? new Error("The recording stopped"));
      stop();
    };
    cancel = stop;
  });
  return { done, cancel: () => cancel() };
}

/** For example vetro-lebron-remate-por-tres. */
function title(rally: Rally) {
  const last = rally.contacts.at(-1);
  return ["vetro", last?.slot.card.name, last?.shot, outcomeOf(rally)].join(" ")
    .normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
