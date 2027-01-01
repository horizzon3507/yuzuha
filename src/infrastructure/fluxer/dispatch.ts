import type { Client } from '@fluxerjs/core';
import type { DispatchName } from '../../domain/gateway.js';

export interface Dispatch {
  shardId: number;
  payload: { t: DispatchName; d: unknown; s?: number | null };
}

/** Subscribe to the SDK's dispatch stream without creating a second connection. */
export function subscribeDispatch(client: Client, listener: (event: Dispatch) => void): () => void {
  let ws: Client['ws'] | undefined;
  const receive = (event: Dispatch) => {
    if (typeof event?.payload?.t === 'string') listener(event);
  };
  const attach = () => {
    let next: Client['ws'];
    try { next = client.ws; }
    catch (error) {
      if ((error as { code?: string })?.code === 'NOT_LOGGED_IN') return;
      throw error;
    }
    if (next === ws) return;
    ws?.off('dispatch', receive);
    ws = next;
    ws?.on('dispatch', receive);
  };
  attach();
  client.on('ready', attach);
  client.on('shardReady', attach);
  return () => {
    client.off('ready', attach);
    client.off('shardReady', attach);
    ws?.off('dispatch', receive);
    ws = undefined;
  };
}

/** Trusted native code only. The original payload can include private session data. */
export function onGatewayDispatch(client: Client, name: DispatchName, listener: (data: unknown, shardID: number) => void): () => void {
  return subscribeDispatch(client, ({ shardId, payload }) => {
    if (payload.t === name) listener(payload.d, shardId);
  });
}
