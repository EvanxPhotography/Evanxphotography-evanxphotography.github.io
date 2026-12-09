/* Fehlergrenze: Fällt ein Baustein im Browser aus (z. B. WebGL, eine Animation),
 * bleibt der Rest der Seite stehen. Ohne diese Grenze würde React die ganze Seite leeren. */

import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode; ersatz?: ReactNode; name?: string };

export default class Sicher extends Component<Props, { fehler: boolean }> {
  state = { fehler: false };
  static getDerivedStateFromError() {
    return { fehler: true };
  }
  componentDidCatch(fehler: unknown) {
    console.error(`[${this.props.name ?? 'Baustein'}] ausgefallen:`, fehler);
  }
  render() {
    return this.state.fehler ? (this.props.ersatz ?? null) : this.props.children;
  }
}
