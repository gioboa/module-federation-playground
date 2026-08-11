/** Puts something on the page and returns how to take it away. */
export type Mount = (element: HTMLElement) => () => void;

export interface UiModule {
  mount: Mount;
}
