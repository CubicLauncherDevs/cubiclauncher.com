<script lang="ts">
  import { onMount } from "svelte";
  import HeroBackground from "./HeroBackground.svelte";
  import SantaHat from "./SantaHat.svelte";
  import Logo from "$lib/Logo.svelte";
  import { t } from "$lib/i18n";
  import { isHolidaySeason } from "$lib/utils/seasonal";
  import IconDownload from "~icons/ph/download-simple";
  import IconPalette from "~icons/ph/palette";
  import IconGithub from "~icons/simple-icons/github";
  import IconCoffee from "~icons/ph/coffee";

  let holiday = $state(false);

  onMount(() => {
    holiday = isHolidaySeason();
  });
</script>

<section
  id="hero-section"
  class="relative min-h-105 lg:min-h-130 flex items-center overflow-hidden"
  style="isolation: isolate;"
>
  <HeroBackground {holiday} />

  <div
    class="hero-content relative z-10 w-full mx-auto px-4 lg:px-6 py-16 text-left"
    style="max-width: var(--discord-max-width);"
  >
    <div class="flex items-center gap-2 mb-0 max-w-150">
      <span class="relative inline-flex shrink-0 -ml-1">
        <Logo
          width="3.5rem"
          height="3.5rem"
          color="var(--cl-text)"
          className="shrink-0"
        />
        {#if holiday}
          <div
            class="absolute left-0 w-full pointer-events-none"
            style="top: -31.25%; height: 131.25%;"
          >
            <SantaHat color="var(--cl-text)" class="w-full h-full" />
          </div>
        {/if}
      </span>
      <h1
        class="text-[28px] sm:text-[34px] lg:text-[40px] font-semibold leading-[1.15] text-cl-text"
      >
        {$t("hero.title")}
      </h1>
    </div>

    <p class="text-sm leading-[1.6] text-cl-muted mb-2 max-w-120">
      {$t("hero.description")}
    </p>

    <p class="text-sm font-medium leading-[1.6] text-cl-text mb-6 max-w-120">
      {$t("hero.coffeeInvite")}
    </p>

    <div class="flex flex-col sm:flex-row items-start gap-2.5 mb-4">
      <a
        href="/install"
        class="inline-flex items-center justify-center gap-1.5 bg-cl-text text-cl-accent-inverse px-5 py-2 text-xs font-medium rounded hover:opacity-90 transition-opacity"
      >
        <IconDownload class="w-3.5 h-3.5" />
        {$t("hero.download")}
      </a>
      <a
        href="/themes"
        class="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-medium text-cl-text border border-cl-border hover:border-cl-border-hover hover:bg-cl-elevated rounded transition-colors"
      >
        <IconPalette class="w-3.5 h-3.5" />
        {$t("hero.exploreThemes")}
      </a>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <a
        href="https://github.com/CubicLauncherDevs/CubicLauncher"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-cl-muted bg-cl-surface/70 border border-cl-border rounded hover:text-cl-text hover:border-cl-border-hover hover:bg-cl-elevated transition-colors"
      >
        <IconGithub class="w-3 h-3" />
        {$t("hero.sourceCode")}
      </a>
      <a
        href="https://ko-fi.com/cubiclauncher"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-cl-muted bg-cl-surface/70 border border-cl-border rounded hover:text-cl-text hover:border-cl-border-hover hover:bg-cl-elevated transition-colors"
      >
        <IconCoffee class="w-3 h-3" />
        {$t("hero.buyCoffee")}
      </a>
    </div>
  </div>
</section>

<style>
  :global(html.light) .hero-content {
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.5);
  }

  :global(html.dark) .hero-content {
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
  }
</style>
