// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/hooks/useUnifiedFleetPairing.ts
// AEGIS V6.0 | Pairing Lifecycle Hook (< 180 lines, AEG-042)
import {
  COPY_FEEDBACK_RESET_MS,
  ONE_SECOND_INTERVAL_MS,
  WHATSAPP_FLEET_API_ROUTES,
} from '../whatsappFleetApi.constants';
// ============================================================================

import { useCallback, useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { authFetch } from '../../../utils/authFetch';
import { maskPhoneDigitsForDisplay } from '../../../../shared/domain/whatsappPhoneDigits.fp';
import type { FleetSim, FleetSimStatus, PairingStageEvent } from '../types/fleet.types';
import type { PairingLogEntry } from '../components/PairingModalTabs';

const formatTime = () => new Date().toLocaleTimeString([], { hour12: false });

interface PairResponsePayload {
  readonly pairingCode?: string;
  readonly qrDataUrl?: string;
  readonly error?: string;
}

export function useUnifiedFleetPairing(
  sim: FleetSim | null,
  socket: Socket | null,
  onStageEvent: (event: PairingStageEvent) => void
) {
  const [stage, setStage] = useState<FleetSimStatus>('INITIALIZING');
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrCountdown, setQrCountdown] = useState<number>(60);
  const [progressPct, setProgressPct] = useState<number>(10);
  const [message, setMessage] = useState<string>('Requesting pairing lifecycle from server...');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [logs, setLogs] = useState<PairingLogEntry[]>([]);

  const appendLog = useCallback((nextStage: FleetSimStatus, nextMsg: string, isError = false) => {
    setLogs(prev => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: formatTime(),
        stage: nextStage,
        message: nextMsg,
        isError,
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const triggerPairingRequest = useCallback(
    async (targetSim: FleetSim) => {
      setIsStarting(true);
      setErrorText(null);
      setPairingCode(null);
      setQrDataUrl(null);
      setStage('INITIALIZING');
      setProgressPct(15);
      const initMsg = `Initializing session for ${maskPhoneDigitsForDisplay(targetSim.phoneDigits)} (${targetSim.maskedPhone})...`;
      setMessage(initMsg);
      appendLog('INITIALIZING', initMsg);

      try {
        const encodedDigits = encodeURIComponent(targetSim.phoneDigits);
        const requestInit: RequestInit = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            method: 'pairingCode',
            phoneNumber: targetSim.phoneNumber,
          }),
        };

        const res = await authFetch(
          WHATSAPP_FLEET_API_ROUTES.fleetPair(encodedDigits, true),
          requestInit
        );

        const raw = (await res.json().catch(() => ({}))) as {
          data?: PairResponsePayload;
          message?: string;
        } & PairResponsePayload;
        const payload: PairResponsePayload = raw?.data ?? raw;

        if (!res.ok) {
          const reason =
            res.status === 429
              ? 'Rate limit (429) reached. Wait briefly or reset session.'
              : payload?.error ||
                raw?.error ||
                raw?.message ||
                `Failed to start pairing lifecycle (${res.status})`;
          throw new Error(reason);
        }

        if (payload?.pairingCode) {
          setPairingCode(payload.pairingCode);
          setStage('PAIRING');
          setProgressPct(40);
          const codeMsg = '8-digit pairing code ready. Enter on WhatsApp > Linked Devices.';
          setMessage(codeMsg);
          appendLog('PAIRING', codeMsg);
        }
        if (payload?.qrDataUrl) {
          setQrDataUrl(payload.qrDataUrl);
          setQrCountdown(60);
        }
      } catch (err) {
        const reason = err instanceof Error ? err.message : 'Pairing initialization failed.';
        setStage('DISCONNECTED');
        setErrorText(reason);
        appendLog('DISCONNECTED', reason, true);
      } finally {
        setIsStarting(false);
      }
    },
    [appendLog]
  );

  useEffect(() => {
    if (!sim) return;
    setLogs([]);
    void triggerPairingRequest(sim);
  }, [sim, triggerPairingRequest]);

  useEffect(() => {
    if (!sim || !socket) return;
    const handleStage = (evt: PairingStageEvent & { qrDataUrl?: string }) => {
      if (evt.phoneDigits !== sim.phoneDigits) return;
      setStage(evt.stage);
      setProgressPct(evt.progressPct);
      setMessage(evt.message);
      if (evt.pairingCode) setPairingCode(evt.pairingCode);
      if (evt.qrDataUrl) {
        setQrDataUrl(evt.qrDataUrl);
        setQrCountdown(60);
      }
      if (evt.error) setErrorText(evt.error);
      appendLog(evt.stage, evt.error || evt.message, Boolean(evt.error));
      onStageEvent(evt);
    };
    socket.on('whatsapp:session:stage', handleStage);
    return () => {
      socket.off('whatsapp:session:stage', handleStage);
    };
  }, [sim, socket, onStageEvent, appendLog]);

  useEffect(() => {
    if (stage !== 'PAIRING' || qrCountdown <= 0) return;
    const timer = window.setInterval(() => {
      setQrCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, ONE_SECOND_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [stage, qrCountdown]);

  const handleCopyCode = useCallback(async () => {
    if (!pairingCode) return;
    await navigator.clipboard?.writeText(pairingCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), COPY_FEEDBACK_RESET_MS);
  }, [pairingCode]);

  return {
    stage,
    pairingCode,
    qrDataUrl,
    qrCountdown,
    progressPct,
    message,
    errorText,
    isStarting,
    copied,
    logs,
    triggerPairingRequest,
    handleCopyCode,
  };
}
