<script lang="ts">
  let {
    color = "currentColor",
    class: className = "",
  }: { color?: string; class?: string } = $props();

  const gapId = $props.id();
</script>

<svg
  viewBox="0 -160 512 672"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  aria-hidden="true"
  shape-rendering="geometricPrecision"
  class={className}
>
  <defs>
    <mask
      id={gapId}
      maskUnits="userSpaceOnUse"
      x="-100"
      y="-200"
      width="712"
      height="872"
    >
      <rect x="-100" y="-200" width="712" height="872" fill="#fff" />
      <polygon points="178,6 322,16 314,30 174,20" fill="#000" />
    </mask>
  </defs>

  <g fill={color} mask={`url(#${gapId})`}>
    <!-- Borde del gorro -->
    <polygon points="182,8 318,18 308,48 172,38" />
    <!-- Cuerpo low-poly con punta caída -->
    <polygon
      points="182,8 195,-45 215,-95 255,-128 305,-122 345,-92 368,-52 338,-40 316,-16 312,15 318,18"
    />
  </g>

  <!-- Pompón cúbico -->
  <g fill={color}>
    <polygon points="368,-52 385,-42 368,-32 351,-42" fill-opacity="1" />
    <polygon points="351,-42 368,-32 368,-15 351,-25" fill-opacity="0.8" />
    <polygon points="368,-32 385,-42 385,-25 368,-15" fill-opacity="0.64" />
  </g>
</svg>
