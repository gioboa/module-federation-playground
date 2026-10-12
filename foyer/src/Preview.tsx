import { cinema } from "@controcampo/projector";
import { type FormEvent, useRef, useState } from "react";
import { Dialog, type DialogHandle } from "./Dialog.tsx";
import { findFilm } from "./films.ts";

/** A private screening of any film that has an address. */
export function Preview() {
  const dialog = useRef<DialogHandle>(null);
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const address = String(new FormData(form).get("address"));
    setAnswer("");
    if (!URL.canParse(address) || !/^https?:$/.test(new URL(address).protocol)) {
      setAnswer("Enter an address that starts with http or https");
      return;
    }
    setAsking(true);
    try {
      const film = await findFilm(new URL(address).href);
      const { films } = cinema.get();
      if (!films.some(({ id }) => id === film.id)) cinema.announce([...films, film]);
      cinema.show(film.id);
      form.reset();
      dialog.current?.close();
    } catch (error) {
      setAnswer(error instanceof TypeError ? "Nobody answers at that address" : (error as Error).message);
    } finally {
      setAsking(false);
    }
  }

  return (
    <>
      <button type="button" className="quiet" onClick={() => dialog.current?.open()}>Private screening</button>
      <Dialog title="Private screening" ref={dialog}>
        <form noValidate onSubmit={ask}>
          <p>Show any film that has a federation manifest. It runs with full access to this page, so open only films you trust.</p>
          <label htmlFor="address">Address of the manifest</label>
          <input id="address" name="address" type="url" autoComplete="off" placeholder="https://…/mf-manifest.json" />
          <p role="status">{answer}</p>
          <button type="submit" className="solid" disabled={asking}>Show the film</button>
        </form>
      </Dialog>
    </>
  );
}
