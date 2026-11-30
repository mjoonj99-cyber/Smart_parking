// CNN gate scenarios. Each one is a REAL output of our CNN on a test-set plate
// (notebook cell 7). The prototype replays these results; it does not run the network.

import { PLATE_IMAGES } from "./plateImages";

export type GateCase = "subscriber" | "visitor" | "lowconf";

export interface PlateRead {
  id: GateCase;
  label: string;
  image: string;
  read: string; // what the CNN read
  truth: string; // dataset label
  confidence: number; // confidence of the weakest character, 0-100
  weakIndex: number; // position of the weakest character in `read` (without spaces)
}

export const PLATE_READS: Record<GateCase, PlateRead> = {
  subscriber: {
    id: "subscriber", label: "Subscriber", image: PLATE_IMAGES.subscriber,
    read: "5854 UDJ", truth: "5854 UDJ", confidence: 100, weakIndex: -1,
  },
  visitor: {
    id: "visitor", label: "Visitor", image: PLATE_IMAGES.visitor,
    read: "6389 BVJ", truth: "6389 BVJ", confidence: 100, weakIndex: -1,
  },
  lowconf: {
    id: "lowconf", label: "Low confidence", image: PLATE_IMAGES.lowconf,
    read: "9454 BKJ", truth: "8454 BKJ", confidence: 27, weakIndex: 0,
  },
};

export const CONFIDENCE_THRESHOLD = 80;

// Ordinary programming, not AI: the subscription list.
export const SUBSCRIBERS: Record<string, { name: string; plan: string; until: string }> = {
  "5854 UDJ": { name: "Staff member", plan: "Employee monthly", until: "31 Dec 2026" },
  "5542 BVJ": { name: "Staff member", plan: "Employee monthly", until: "31 Dec 2026" },
};

export const USER_PLATE = "5854 UDJ";
