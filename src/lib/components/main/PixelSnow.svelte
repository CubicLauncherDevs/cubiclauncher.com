<script lang="ts">
  type Flake = {
    left: number;
    size: number;
    opacity: number;
    drift: number;
    duration: number;
    delay: number;
    y: number;
  };

  function mulberry32(seed: number) {
    let a = seed;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const random = mulberry32(20241225);

  const flakes: Flake[] = Array.from({ length: 56 }, () => {
    const size = random() > 0.82 ? 5 : random() > 0.45 ? 4 : 3;
    return {
      left: Math.round(random() * 1000) / 10,
      size,
      opacity: Math.round((0.35 + random() * 0.55) * 100) / 100,
      drift: Math.round((random() * 2 - 1) * 28),
      duration: Math.round((7 + random() * 9) * 10) / 10,
      delay: Math.round(-random() * 16 * 10) / 10,
      y: Math.round(random() * 1000) / 10,
    };
  });

  const flakeStyle = (flake: Flake) =>
    `left:${flake.left}%;` +
    `--size:${flake.size}px;` +
    `--opacity:${flake.opacity};` +
    `--drift:${flake.drift}px;` +
    `--y:${flake.y}%;` +
    `animation-duration:${flake.duration}s;` +
    `animation-delay:${flake.delay}s;`;
</script>

<div class="snow-field absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
  {#each flakes as flake}
    <span class="pixel-flake" style={flakeStyle(flake)}></span>
  {/each}
</div>

<style>
  .snow-field {
    contain: strict;
  }

  .pixel-flake {
    position: absolute;
    top: -12px;
    width: var(--size);
    height: var(--size);
    background: #f8fbff;
    opacity: var(--opacity);
    box-shadow: 1px 1px 0 rgba(148, 185, 230, 0.55);
    will-change: transform;
    animation-name: pixel-fall;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }

  @keyframes pixel-fall {
    0% {
      transform: translate3d(0, -12px, 0);
    }

    50% {
      transform: translate3d(var(--drift), 55vh, 0);
    }

    100% {
      transform: translate3d(0, 115vh, 0);
    }
  }

  @media (max-width: 640px) {
    .pixel-flake:nth-child(n + 35) {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .pixel-flake {
      top: var(--y);
      transform: none;
      animation: none;
      opacity: calc(var(--opacity) * 0.7);
    }
  }
</style>
