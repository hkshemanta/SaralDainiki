declare module 'nodejs-traceroute' {
  export type HopEvent = {
    hop: number;
    ip: string;
    rtt1?: number;
    rtt2?: number;
    rtt3?: number;
  };

  export default class Traceroute {
    constructor();
    trace(host: string): void;
    on(event: 'hop', callback: (hop: HopEvent) => void): this;
    on(event: 'close', callback: () => void): this;
  }
}