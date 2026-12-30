// src/pages/serverStatus/usePairingStageHandler.ts (< 350 lines | AEG-042)
import { useCallback, type Dispatch, type MutableRefObject } from 'react';
import {
  type PairingModalPhase,
  type PairingMachineAction,
} from '../../features/whatsapp/pairingMachine.fp';
import {
  HANDSHAKE_TIMEOUT_MS,
  QR_COUNTDOWN_SECONDS,
  resolveStageEvent,
} from './useWhatsAppPairing.fp';
import { resolvePairingStageLiveStatus } from './pairingLifecycleSwitch.fp';
import type { PairingStagePayload } from './useWhatsAppPairing.types';

interface UsePairingStageHandlerParams {
  phaseRef: MutableRefObject<PairingModalPhase>;
  onPairedRef: MutableRefObject<(() => void) | undefined>;
  timeoutRef: MutableRefObject<number | null>;
  clearHandshakeTimeout: () => void;
  abortActiveRequest: () => void;
  dispatch: Dispatch<PairingMachineAction>;
  setQrCountdown: (val: number) => void;
  setStageInfo: (info: {
    stage: string | null;
    message: string | null;
    progressPct: number;
  }) => void;
}

export function usePairingStageHandler({
  phaseRef,
  onPairedRef,
  timeoutRef,
  clearHandshakeTimeout,
  abortActiveRequest,
  dispatch,
  setQrCountdown,
  setStageInfo,
}: UsePairingStageHandlerParams) {
  return useCallback(
    (evt: PairingStagePayload) => {
      if (!evt?.stage) return;
      const stageMeta = resolvePairingStageLiveStatus(evt.stage);
      const resolution = resolveStageEvent(evt);
      setStageInfo({
        stage: evt.stage,
        progressPct: typeof evt.progressPct === 'number' ? evt.progressPct : stageMeta.progressPct,
        message:
          resolution.kind === 'SYNCING' ? resolution.message : evt.message || stageMeta.liveStatus,
      });

      switch (resolution.kind) {
        case 'RATE_LIMITED':
          clearHandshakeTimeout();
          dispatch({
            type: 'RATE_LIMITED',
            message: resolution.message,
            retryAfterSeconds: resolution.retryAfterSeconds,
          });
          return;
        case 'PAIRED':
          clearHandshakeTimeout();
          dispatch({ type: 'PAIRED' });
          onPairedRef.current?.();
          return;
        case 'SYNCING':
          clearHandshakeTimeout();
          dispatch({ type: 'START_HANDSHAKE' });
          timeoutRef.current = window.setTimeout(() => {
            if (phaseRef.current === 'PREPARING') {
              abortActiveRequest();
              dispatch({
                type: 'FAIL',
                message: `Syncing timed out after ${Math.round(HANDSHAKE_TIMEOUT_MS / 1000)}s. Please retry.`,
              });
            }
          }, HANDSHAKE_TIMEOUT_MS);
          return;
        case 'CODE_RECEIVED':
          clearHandshakeTimeout();
          dispatch({ type: 'CODE_RECEIVED', code: resolution.code });
          return;
        case 'QR_RECEIVED':
          clearHandshakeTimeout();
          setQrCountdown(QR_COUNTDOWN_SECONDS);
          dispatch({ type: 'QR_RECEIVED', qr: resolution.qr });
          return;
        case 'FAIL':
          clearHandshakeTimeout();
          dispatch({ type: 'FAIL', message: resolution.message });
      }
    },
    [
      phaseRef,
      onPairedRef,
      timeoutRef,
      clearHandshakeTimeout,
      abortActiveRequest,
      dispatch,
      setQrCountdown,
      setStageInfo,
    ]
  );
}
