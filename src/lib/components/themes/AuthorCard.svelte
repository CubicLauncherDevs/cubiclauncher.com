<script lang="ts">
  import { t } from "$lib/i18n";
  import type { AuthorEntry } from "$lib/types/theme";
  import IconGithubLogo from "~icons/ph/github-logo";

  let { author, github = null }: { author: AuthorEntry; github?: string | null } = $props();

  let initials = $derived(author.name.trim().slice(0, 2).toUpperCase());
</script>

<div class="group flex items-center gap-2 bg-cl-surface border border-cl-border rounded p-3 hover:border-cl-border-hover hover:bg-cl-elevated transition-colors">
  <a href="/themes/author/{author.slug}" class="flex items-center gap-3 min-w-0 flex-1">
    <div class="shrink-0 w-10 h-10 rounded-full overflow-hidden ring-1 ring-cl-border bg-cl-elevated flex items-center justify-center text-xs font-semibold text-cl-muted">
      {#if github}
        <img
          src="https://github.com/{github}.png"
          alt={author.name}
          loading="lazy"
          decoding="async"
          class="w-full h-full object-cover"
        />
      {:else}
        <span aria-hidden="true">{initials}</span>
      {/if}
    </div>
    <div class="min-w-0 flex-1">
      <h3 class="text-xs font-semibold text-cl-text truncate group-hover:text-cl-muted transition-colors">{author.name}</h3>
      <p class="text-[11px] text-cl-muted truncate">
        {$t('themes.authorThemeCount', { values: { count: author.count } })}
      </p>
    </div>
  </a>

  {#if github}
    <a
      href="https://github.com/{github}"
      target="_blank"
      rel="noopener noreferrer"
      class="shrink-0 p-1.5 rounded text-cl-dim hover:text-cl-text hover:bg-cl-base transition-colors"
      aria-label="GitHub · {author.name}"
      title="GitHub · {author.name}"
    >
      <IconGithubLogo class="w-4 h-4" />
    </a>
  {/if}
</div>
