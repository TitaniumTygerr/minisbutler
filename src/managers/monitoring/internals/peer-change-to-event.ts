import { createEvent } from "../../../dictionaries/events/derived/create-event.ts";
import type { AnyButlerEvent } from "../../../dictionaries/events/types/butler-event.ts";
import { EventKind } from "../../../dictionaries/events/types/event-kind.ts";
import type { MachineId } from "../../../dictionaries/machines/types/machine-id.ts";
import type { PeerChange } from "../../wireguard/types/peer-change.ts";

export const peerChangeToEvent = (machine: MachineId, change: PeerChange, now: Date): AnyButlerEvent => {
  const payload = { peer: change.peer, handshakeAt: change.handshakeAt.toISOString() };
  return change.connected
    ? createEvent(EventKind.VpnPeerConnected, machine, change.peer, payload, now)
    : createEvent(EventKind.VpnPeerDisconnected, machine, change.peer, payload, now);
};
