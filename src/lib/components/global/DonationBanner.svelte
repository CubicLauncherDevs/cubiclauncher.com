<script lang="ts">
  import { t } from "$lib/i18n";
  import IconArrowRight from "~icons/ph/arrow-right";
</script>

<aside class="bg-cl-text text-cl-accent-inverse" aria-label={$t("donationBanner.message")}>
  <div
    class="mx-auto flex h-[var(--donation-bar-height)] items-center justify-center px-4 lg:px-6"
    style="max-width: var(--discord-max-width);"
  >
    <p class="text-balance text-center text-[11px] leading-snug sm:text-xs">
      {$t("donationBanner.message")}
      <a
        href="/donate"
        data-sveltekit-prefetch
        class="ml-1.5 inline-flex items-center gap-0.5 whitespace-nowrap font-medium underline underline-offset-2 opacity-90 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cl-accent-inverse"
      >
        {$t("donationBanner.cta")}
        <IconArrowRight class="h-3 w-3" />
      </a>
    </p>
  </div>
</aside>
