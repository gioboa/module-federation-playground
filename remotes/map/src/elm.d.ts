declare module "*.elm" {
  export const Elm: {
    Main: {
      init(options: { node: HTMLElement; flags: unknown }): {
        ports: {
          tripChanged: { send(trip: unknown): void };
          stop: { send(value: null): void };
          choose: { subscribe(listener: (choice: { end: "from" | "to"; station: string }) => void): void };
        };
      };
    };
  };
}
