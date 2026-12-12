<script lang="ts">
  import { base } from "$app/paths";
  import PixelSnow from "./PixelSnow.svelte";

  let { holiday = false }: { holiday?: boolean } = $props();

  const src = `${base}/hero/bg-navidad.webp`;
</script>

<div class="absolute inset-0 overflow-hidden transform-gpu">
  <img
    {src}
    alt=""
    loading="eager"
    decoding="async"
    fetchpriority="high"
    class="hero-bg-image w-full h-full object-cover transform-gpu"
  />
  <div class="hero-scrim absolute inset-0"></div>
  <div class="hero-fade absolute inset-0"></div>
  {#if holiday}
    <PixelSnow />
  {/if}
</div>

<style>
  .hero-scrim {
    background: color-mix(in srgb, var(--cl-base) 25%, transparent);
  }

  :global(html.light) .hero-scrim {
    background: linear-gradient(
      90deg,
      color-mix(in srgb, var(--cl-base) 68%, transparent) 0%,
      color-mix(in srgb, var(--cl-base) 42%, transparent) 40%,
      transparent 60%
    );
  }

  .hero-fade {
    background: linear-gradient(
      to bottom,
      transparent,
      color-mix(in srgb, var(--cl-base) 10%, transparent),
      var(--cl-base)
    );
  }

  :global(html.light) .hero-fade {
    background: linear-gradient(
      to bottom,
      transparent 0%,
      transparent 60%,
      color-mix(in srgb, var(--cl-base) 20%, transparent) 82%,
      var(--cl-base) 100%
    );
  }

  :global(html.light) .hero-bg-image {
    filter: blur(0) brightness(1.06) saturate(1.12) contrast(1.03);
  }

  :global(html.dark) .hero-bg-image {
    filter: blur(0) brightness(0.9) saturate(1.2) contrast(1.05);
  }

  @media (max-width: 640px) {
    :global(html.light) .hero-scrim {
      background: linear-gradient(
        to bottom,
        color-mix(in srgb, var(--cl-base) 65%, transparent) 0%,
        color-mix(in srgb, var(--cl-base) 55%, transparent) 55%,
        color-mix(in srgb, var(--cl-base) 30%, transparent) 100%
      );
    }
  }
</style>
