import { PORTS } from '../../../shared/contracts/ports.config';

export const DEFAULT_SOCKET_URL = `ws://localhost:${PORTS.SERVER}/socket`;
export const MAX_SOCKET_RECONNECT_ATTEMPTS = 5;
