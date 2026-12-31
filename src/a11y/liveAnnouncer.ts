export type AnnouncementPoliteness = 'polite' | 'assertive';

export interface AnnouncementRecord {
  message: string;
  politeness: AnnouncementPoliteness;
  timestamp: number;
}

export class LiveRegionAnnouncer {
  private readonly doc: Document | undefined;
  private readonly history: AnnouncementRecord[] = [];
  private readonly maxHistory: number;
  private politeNode: HTMLElement | null = null;
  private assertiveNode: HTMLElement | null = null;
  private toggle = false;

  constructor(options?: { doc?: Document; maxHistory?: number }) {
    this.doc = options?.doc ?? (typeof document !== 'undefined' ? document : undefined);
    this.maxHistory = options?.maxHistory ?? 50;
  }

  public announce(message: string, politeness: AnnouncementPoliteness = 'polite'): void {
    const trimmed = message.trim();
    if (!trimmed) return;

    const record: AnnouncementRecord = {
      message: trimmed,
      politeness,
      timestamp: Date.now(),
    };
    this.history.push(record);
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }

    const node = this.ensureNode(politeness);
    if (!node) return;

    // Alternating trailing non-breaking space forces screen readers to re-announce identical text
    this.toggle = !this.toggle;
    node.textContent = this.toggle ? trimmed : `${trimmed}\u00A0`;
  }

  public getHistory(): AnnouncementRecord[] {
    return [...this.history];
  }

  public clear(): void {
    this.history.length = 0;
    if (this.politeNode) this.politeNode.textContent = '';
    if (this.assertiveNode) this.assertiveNode.textContent = '';
  }

  public dispose(): void {
    this.politeNode?.remove();
    this.assertiveNode?.remove();
    this.politeNode = null;
    this.assertiveNode = null;
  }

  private ensureNode(politeness: AnnouncementPoliteness): HTMLElement | null {
    if (!this.doc) return null;
    if (politeness === 'polite' && this.politeNode) return this.politeNode;
    if (politeness === 'assertive' && this.assertiveNode) return this.assertiveNode;

    const el = this.doc.createElement('div');
    el.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status');
    el.setAttribute('aria-live', politeness);
    el.setAttribute('aria-atomic', 'true');
    el.setAttribute('data-fitquest-announcer', politeness);
    el.style.position = 'fixed';
    el.style.width = '1px';
    el.style.height = '1px';
    el.style.overflow = 'hidden';
    el.style.clip = 'rect(0, 0, 0, 0)';
    el.style.whiteSpace = 'nowrap';
    this.doc.body.appendChild(el);

    if (politeness === 'polite') {
      this.politeNode = el;
    } else {
      this.assertiveNode = el;
    }
    return el;
  }
}

export const liveAnnouncer = new LiveRegionAnnouncer();
