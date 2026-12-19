/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Trash2 } from 'lucide-react';

const STORAGE_KEY = 'plainpad_text';

function loadInitialText(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export default function App() {
  const [text, setText] = useState<string>(loadInitialText);
  const [copied, setCopied] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, text);
    } catch {
      // Ignore storage quota or privacy-mode errors so editing stays responsive.
    }
  }, [text]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const counts = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    return {
      words,
      characters: text.length,
    };
  }, [text]);

  const handleCopy = async () => {
    if (!text) return;
    setCopyError(false);

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = textareaRef.current;
        if (el) {
          el.select();
          document.execCommand('copy');
          el.setSelectionRange(text.length, text.length);
        }
      }
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setCopyError(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopyError(false);
      }, 2400);
    }
  };

  const handleClearClick = () => {
    if (!text) return;
    setConfirmClear(true);
  };

  const handleConfirmClear = () => {
    setText('');
    setConfirmClear(false);
    setCopied(false);
    textareaRef.current?.focus();
  };

  const handleCancelClear = () => {
    setConfirmClear(false);
    textareaRef.current?.focus();
  };

  const hasText = text.length > 0;

  return (
    <div className="min-h-full bg-white text-zinc-900 flex flex-col">
      <header className="w-full max-w-3xl mx-auto px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-4 border-b border-zinc-200">
        <span className="text-lg font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0">
          Plainpad
        </span>

        <div className="flex items-center gap-2 shrink-0">
          {confirmClear ? (
            <>
              <button
                type="button"
                onClick={handleCancelClear}
                className="min-h-[40px] px-3.5 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-700 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear all
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleClearClick}
                disabled={!hasText}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 disabled:text-zinc-300 disabled:cursor-not-allowed rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Clear
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!hasText}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-700 disabled:bg-zinc-200 disabled:text-zinc-500 disabled:cursor-not-allowed rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
                {copied ? 'Copied' : copyError ? 'Copy failed' : 'Copy'}
              </button>
            </>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 flex flex-col">
        <label htmlFor="plainpad-editor" className="sr-only">
          Write your note
        </label>
        <textarea
          id="plainpad-editor"
          ref={textareaRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (confirmClear) setConfirmClear(false);
          }}
          placeholder="Start typing..."
          spellCheck
          className="flex-1 w-full min-h-[60vh] py-6 sm:py-8 bg-white text-zinc-900 placeholder:text-zinc-400 text-base sm:text-[17px] leading-[1.7] resize-none border-0 focus:outline-none"
        />
      </main>

      <footer className="w-full max-w-3xl mx-auto px-5 sm:px-8 py-4 border-t border-zinc-100 flex items-center justify-between gap-4 text-[13px] text-zinc-500">
        <div className="flex items-center gap-2 tabular-nums">
          <span>
            {counts.words} {counts.words === 1 ? 'word' : 'words'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {counts.characters}{' '}
            {counts.characters === 1 ? 'character' : 'characters'}
          </span>
        </div>
        <span className="whitespace-nowrap">
          {hasText ? 'Saved locally' : 'Auto-saves locally'}
        </span>
      </footer>
    </div>
  );
}
