import { createRoot } from "react-dom/client";
import { useSyncExternalStore } from "react";
import { atom } from "nanostores";
import styles from "./panel.module.css";

export { atom };
function Panel({ store }) {
  const params = useSyncExternalStore(store.listen, store.get);
  const patch = (changes) => store.set({ ...params, ...changes });
  return (
    <div className={styles.controls}>
      <div className={styles.tag}>
        Launch site · {params.planet.gravity} m/s²
      </div>
      <h1>{params.planet.name}</h1>
      {["speed", "angle"].map((key) => {
        const angle = key === "angle";
        return (
          <label key={key}>
            {angle ? "Launch angle" : "Velocity"}
            <span>
              {params[key]}
              {angle ? "°" : " m/s"}
            </span>
            <input
              aria-label={angle ? "Launch angle" : "Velocity"}
              type="range"
              min={angle ? 5 : 10}
              max={angle ? 85 : 150}
              value={params[key]}
              onChange={(event) => patch({ [key]: event.target.valueAsNumber })}
            />
          </label>
        );
      })}
      <button onClick={() => patch({ run: params.run + 1 })}>
        Launch probe ↗
      </button>
    </div>
  );
}
export function mount(node, store) {
  const root = createRoot(node);
  root.render(<Panel store={store} />);
  return () => root.unmount();
}
