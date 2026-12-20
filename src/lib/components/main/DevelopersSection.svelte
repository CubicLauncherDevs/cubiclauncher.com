<script lang="ts">
  import { developers, contributors, donors, formatDonation } from "$lib/data/developers";
  import { t } from "$lib/i18n";
  import IconGithub from "~icons/simple-icons/github";
</script>

<section class="py-10 bg-cl-surface border-y border-cl-border">
  <div class="mx-auto px-4 lg:px-6" style="max-width: var(--discord-max-width);">
    <div class="mb-6">
      <h2 class="text-lg font-semibold text-cl-text mb-1">
        {$t('developers.title')}
      </h2>
      <p class="text-xs text-cl-muted max-w-xl">
        {$t('developers.description')}
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-2 mb-8">
      {#each developers as dev}
        <a
          href="https://github.com/{dev.github}"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex items-center gap-3 bg-cl-base border border-cl-border rounded p-3 hover:bg-cl-elevated hover:border-cl-border-hover transition-colors"
        >
          <div
            class="shrink-0 w-10 h-10 rounded-full overflow-hidden ring-1 ring-cl-border group-hover:ring-cl-border-hover transition-all"
          >
            <img
              src="https://github.com/{dev.github}.png"
              alt="{dev.name}"
              loading="lazy"
              decoding="async"
              class="w-full h-full object-cover"
            />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 mb-0.5">
              {#if dev.flag}
                <img
                  src="/flags/{dev.flag}.webp"
                  alt="{dev.flag}"
                  width="56"
                  height="38"
                  loading="lazy"
                  decoding="async"
                  class="w-3.5 h-auto"
                />
              {/if}
              <h3 class="text-xs font-semibold truncate text-cl-text">
                {dev.name}
              </h3>
            </div>
            <p class="text-cl-muted text-[11px]">{$t(dev.roleKey)}</p>
          </div>
          <IconGithub class="w-3.5 h-3.5 text-cl-dim group-hover:text-cl-text transition-colors shrink-0" />
        </a>
      {/each}
    </div>

    <div class="mb-3">
      <h3 class="text-xs font-semibold uppercase tracking-wide text-cl-muted">
        {$t('developers.contributorsTitle')}
      </h3>
    </div>

    <div
      class="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-x-3 gap-y-4"
    >
      {#each contributors as dev}
        <a
          href="https://github.com/{dev.github}"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex flex-col items-center gap-1 text-center"
        >
          <div
            class="w-9 h-9 rounded-full overflow-hidden ring-1 ring-cl-border group-hover:ring-cl-border-hover transition-all"
          >
            <img
              src="https://github.com/{dev.github}.png"
              alt="{dev.name}"
              loading="lazy"
              decoding="async"
              class="w-full h-full object-cover"
            />
          </div>
          <span
            class="text-[10px] text-cl-dim group-hover:text-cl-text transition-colors truncate max-w-full"
          >
            {dev.name}
          </span>
          {#if dev.suspended}
            <span class="text-[10px] text-cl-danger mt-0.5">{$t('developers.suspended')}</span>
          {/if}
        </a>
      {/each}
    </div>

    {#if donors.length > 0}
      <div class="mt-8 pt-6 border-t border-cl-border">
        <div class="mb-3">
          <h3 class="text-xs font-semibold uppercase tracking-wide text-cl-muted">
            {$t('developers.donorsTitle')}
          </h3>
          <p class="text-[11px] text-cl-dim mt-1">
            {$t('developers.donorsDescription')}
          </p>
        </div>

        <div class="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-x-3 gap-y-4">
          {#each donors as donor}
            <a
              href="https://github.com/{donor.github}"
              target="_blank"
              rel="noopener noreferrer"
              class="group flex flex-col items-center gap-1 text-center"
            >
              <div
                class="w-9 h-9 rounded-full overflow-hidden ring-1 ring-cl-border group-hover:ring-cl-border-hover transition-all"
              >
                <img
                  src="https://github.com/{donor.github}.png"
                  alt="{donor.name}"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover"
                />
              </div>
              <span
                class="text-[10px] text-cl-dim group-hover:text-cl-text transition-colors truncate max-w-full"
              >
                {donor.name}
              </span>
              <span class="text-[10px] font-medium text-cl-text">
                {formatDonation(donor.amount)}
              </span>
            </a>
          {/each}
        </div>
      </div>
    {/if}
  </div>
</section>
