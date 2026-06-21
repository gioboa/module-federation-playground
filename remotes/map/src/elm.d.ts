declare module "*.elm" {
  export const Elm: {
    Main: {
      init(options: { node: HTMLElement; flags: unknown }): {
        ports: {
          rideChanged: { send(ride: unknown): void };
          stop: { send(value: null): void };
          tapped: { subscribe(listener: (junction: number) => void): void };
        };
      };
    };
  };
}
