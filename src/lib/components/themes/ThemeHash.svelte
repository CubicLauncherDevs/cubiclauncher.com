<script lang="ts">
  import CopyHashButton from "$lib/components/install/CopyHashButton.svelte";

  let { hash, label }: { hash?: string | null; label: string } = $props();
</script>

{#if hash}
  <div class="flex min-w-0 flex-wrap items-center gap-2">
    <span class="text-[10px] font-medium uppercase tracking-wide text-cl-dim">{label}</span>
    <div class="group flex min-w-0 items-center gap-1" title={hash}>
      <span class="hidden max-w-[8rem] truncate font-mono text-[10px] text-cl-dim transition-colors group-hover:text-cl-muted sm:inline">
        {hash.slice(0, 12)}…{hash.slice(-4)}
      </span>
      <CopyHashButton {hash} compact />
    </div>
  </div>
{/if}
