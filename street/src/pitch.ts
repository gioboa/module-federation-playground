import { el } from "./dom.ts";

/** The free place at the end of the street, for any stall with an address. */
export function emptyPitch(invite: (address: string) => Promise<void>) {
  const address = el("input", {
    id: "pitch-address",
    type: "url",
    required: true,
    placeholder: "https://…/mf-manifest.json",
    autocomplete: "off",
  });
  const status = el("p", { className: "pitch-status" });
  status.role = "status";
  const submit = el("button", { type: "submit" }, "Set up the stall");
  const form = el(
    "form",
    {},
    el("label", { htmlFor: "pitch-address" }, "Address of the stall’s manifest"),
    address,
    submit,
    status,
  );
  form.onsubmit = async (event) => {
    event.preventDefault();
    submit.disabled = true;
    status.textContent = "Asking around…";
    try {
      const url = new URL(address.value);
      if (!/^https?:$/.test(url.protocol)) throw new Error("The address must start with http or https");
      await invite(url.href);
      status.textContent = "";
      form.reset();
    } catch (error) {
      status.textContent = error instanceof TypeError ? "Nobody answers at that address" : (error as Error).message;
    } finally {
      submit.disabled = false;
    }
  };
  const fiori = el("button", { type: "button", className: "hint", onclick: () => {
    address.value = import.meta.env.FIORI;
    form.requestSubmit();
  } }, "Call the florist");
  return el(
    "section",
    { className: "pitch", ariaLabel: "Free pitch" },
    el("h2", {}, "Free pitch"),
    el("p", {}, "The florist is around the corner, waiting for a place."),
    fiori,
    form,
  );
}
