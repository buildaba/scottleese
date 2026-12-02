'use client';

import { useState } from 'react';

interface CopyTextButtonProps {
  text: string;
  label: string;
  copiedLabel?: string;
  className?: string;
}

export default function CopyTextButton({
  text,
  label,
  copiedLabel = 'Copied ✓',
  className = '',
}: CopyTextButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={
        className ||
        'px-4 py-2 rounded-lg border border-[#141413]/15 hover:border-[#141413]/35 bg-white hover:bg-[#f0eee6] text-xs font-medium text-[#141413] transition-colors cursor-pointer'
      }
    >
      {copied ? copiedLabel : label}
    </button>
  );
}
