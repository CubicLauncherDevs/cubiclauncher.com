<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "$lib/i18n";
  import IconConfetti from "~icons/ph/confetti";
  import IconX from "~icons/ph/x";

  const STORAGE_KEY = "cubic:newyear-2027-dismissed";
  const START = new Date(2026, 11, 31, 0, 0, 0, 0);
  const END = new Date(2027, 0, 8, 0, 0, 0, 0);

  let visible = $state(false);

  onMount(() => {
    const now = new Date();
    if (now < START || now >= END) return;

    try {
      if (localStorage.getItem(STORAGE_KEY)) return;
    } catch {
      // Ignore storage access errors.
    }

    visible = true;
  });

  function dismiss() {
    visible = false;
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage access errors.
    }
  }
</script>

{#if visible}
  <aside
    class="new-year-notice fixed bottom-4 left-4 right-4 z-[60] sm:left-auto sm:w-[360px]"
    aria-label={$t("newYearNotice.title")}
  >
    <div class="flex items-start gap-3 rounded-lg border border-cl-border bg-cl-surface p-4 shadow-lg">
      <span
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-cl-border bg-cl-elevated text-cl-text"
      >
        <IconConfetti class="h-4 w-4" />
      </span>
      <div class="min-w-0 flex-1" role="status" aria-live="polite">
        <p class="text-sm font-medium text-cl-text">{$t("newYearNotice.title")}</p>
        <p class="mt-1 text-xs leading-relaxed text-cl-muted">{$t("newYearNotice.message")}</p>
      </div>
      <button
        type="button"
        onclick={dismiss}
        aria-label={$t("newYearNotice.dismiss")}
        class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-transparent text-cl-dim transition-colors hover:border-cl-border hover:bg-cl-elevated hover:text-cl-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cl-text"
      >
        <IconX class="h-3.5 w-3.5" />
      </button>
    </div>
  </aside>
{/if}

<style>
  .new-year-notice {
    animation: new-year-in 280ms ease-out both;
  }

  @keyframes new-year-in {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .new-year-notice {
      animation: none;
    }
  }
</style>
