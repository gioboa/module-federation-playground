import type { VoltKnob } from "@voltage/core";
import { createSignal, For, onCleanup, onMount } from "solid-js";
import type { SetStoreFunction } from "solid-js/store";

declare module "solid-js" {
  namespace JSX {
    interface IntrinsicElements {
      "volt-knob": HTMLAttributes<VoltKnob> & {
        "attr:label": string;
        "prop:value": number;
        "on:turn": (event: CustomEvent<number>) => void;
      };
    }
  }
}

/** Delay times in sixteenths. */
export const DIVISIONS = { "1/16": 1, "1/8": 2, "3/16": 3, "1/4": 4, "3/8": 6 };

export interface Params {
  division: keyof typeof DIVISIONS;
  tone: number;
  feedback: number;
  mix: number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function Panel(props: { params: Params; set: SetStoreFunction<Params> }) {
  let pad!: HTMLDivElement;
  const [held, setHeld] = createSignal(false);

  const move = (event: PointerEvent) => {
    const box = pad.getBoundingClientRect();
    props.set({
      tone: clamp((event.clientX - box.left) / box.width),
      feedback: clamp(1 - (event.clientY - box.top) / box.height),
    });
  };
  const nudge = (event: KeyboardEvent) => {
    const change = {
      ArrowLeft: ["tone", -0.05],
      ArrowRight: ["tone", 0.05],
      ArrowDown: ["feedback", -0.05],
      ArrowUp: ["feedback", 0.05],
    }[event.key] as ["tone" | "feedback", number] | undefined;
    if (!change) return;
    event.preventDefault();
    props.set(change[0], (value) => clamp(value + change[1]));
  };
  const release = () => setHeld(false);
  onMount(() => window.addEventListener("pointerup", release));
  onCleanup(() => window.removeEventListener("pointerup", release));

  return (
    <div class="panel">
      <div
        ref={pad}
        class="pad"
        classList={{ held: held() }}
        role="application"
        tabindex="0"
        aria-label={`Echo pad. Tone ${Math.round(props.params.tone * 100)}%, feedback ${Math.round(props.params.feedback * 100)}%. Use the arrow keys.`}
        onPointerDown={(event) => {
          pad.setPointerCapture(event.pointerId);
          setHeld(true);
          move(event);
        }}
        onPointerMove={(event) => held() && move(event)}
        onKeyDown={nudge}
      >
        {/* Each ring is one repeat: spacing follows feedback, weight follows tone. */}
        <For each={[1, 2, 3, 4, 5, 6]}>
          {(ring) => (
            <i
              style={{
                left: `${props.params.tone * 100}%`,
                top: `${(1 - props.params.feedback) * 100}%`,
                width: `${ring * DIVISIONS[props.params.division] * 14 + 14}px`,
                opacity: (0.25 + props.params.feedback * 0.7) ** ring,
                "border-width": `${1 + props.params.tone * 3}px`,
              }}
            />
          )}
        </For>
        <span>Tone</span>
        <span>Feedback</span>
      </div>
      <div class="row">
        <div class="divisions" role="radiogroup" aria-label="Echo time">
          <For each={Object.keys(DIVISIONS) as Params["division"][]}>
            {(division) => (
              <button
                type="button"
                role="radio"
                aria-checked={props.params.division === division}
                onClick={() => props.set("division", division)}
              >
                {division}
              </button>
            )}
          </For>
        </div>
        <volt-knob
          attr:label="Mix"
          prop:value={props.params.mix}
          on:turn={(event) => props.set("mix", event.detail)}
        />
      </div>
    </div>
  );
}
