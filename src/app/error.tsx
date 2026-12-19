"use client";

import { ErrorState } from "@/components/ui/state-views";

interface GlobalErrorProps {
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <ErrorState
        title="Halaman Tidak Dapat Dimuat"
        message="Terjadi kendala sementara saat menampilkan halaman ini. Silakan coba muat ulang."
        onRetry={reset}
      />
    </div>
  );
}
