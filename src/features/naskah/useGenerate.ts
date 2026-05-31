import { useRef, useState } from 'react';
import { generateStream, configFor, aiErrorMessage, sleep } from '@/lib/ai';
import { useSettings } from '@/store/settings';
import { useToast } from '@/components/ui';
import { useDocuments } from '@/store/documents';
import { useSubscription } from '@/store/subscription';
import { type NaskahOutputs } from '@/store/history';
import { buildPrompt, SYSTEM_PROMPT } from './prompts';
import { OUTPUT_TABS, type NaskahInput, type OutputVariant } from './types';

const EMPTY: NaskahOutputs = { lengkap: '', outline: '', highlight: '', ringkas: '', panjang: '' };

export interface GenerateResult {
  ok: boolean;
  /** true when blocked because the user is not Pro (caller routes to /app/pro). */
  proRequired?: boolean;
}

export function useGenerate() {
  const { provider, model } = useSettings();
  const push = useToast((s) => s.push);
  const addDoc = useDocuments((s) => s.add);

  const [outputs, setOutputs] = useState<NaskahOutputs>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [current, setCurrent] = useState<OutputVariant | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  function cancel() {
    abortRef.current?.abort();
    setBusy(false);
    setCurrent(null);
  }

  async function generateAll(input: NaskahInput): Promise<GenerateResult> {
    if (busy) return { ok: false };

    // Pro-only: generation requires an active Pro account.
    if (!useSubscription.getState().isPro) {
      push('Fitur generate khusus Pro. Upgrade untuk mulai membuat naskah.', 'error');
      return { ok: false, proRequired: true };
    }

    setBusy(true);
    setOutputs(EMPTY);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const cfg = configFor(provider, model || undefined);
    const collected: NaskahOutputs = { ...EMPTY };

    try {
      for (let idx = 0; idx < OUTPUT_TABS.length; idx++) {
        const variant = OUTPUT_TABS[idx].id;
        setCurrent(variant);
        let acc = '';
        await generateStream(cfg, {
          system: SYSTEM_PROMPT,
          prompt: buildPrompt(input, variant),
          signal: ctrl.signal,
          onDelta: (d) => {
            acc += d;
            setOutputs((prev) => ({ ...prev, [variant]: acc }));
          },
        });
        collected[variant] = acc;
        // Jeda kecil antar varian agar tidak menembak burst (anti rate-limit).
        if (idx < OUTPUT_TABS.length - 1) await sleep(700, ctrl.signal);
      }

      try {
        await addDoc({
          type: input.type === 'Other' && input.customType ? input.customType : input.type,
          title: input.title || 'Tanpa Judul',
          provider,
          outputs: collected,
          meta: input.logoUrl ? { logoUrl: input.logoUrl } : undefined,
        });
        push('Naskah berhasil dibuat & disimpan.', 'success');
      } catch (e) {
        push('Naskah dibuat, tapi gagal menyimpan: ' + (e as Error).message, 'error');
      }
      return { ok: true };
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') push('Generasi dibatalkan.');
      else push(aiErrorMessage(e), 'error');
      return { ok: false };
    } finally {
      setBusy(false);
      setCurrent(null);
      abortRef.current = null;
    }
  }

  return { outputs, busy, current, generateAll, cancel, setOutputs };
}
