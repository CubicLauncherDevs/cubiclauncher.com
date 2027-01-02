<script>
  import '../styles/app.css';
  import Navbar from "$lib/components/global/Navbar.svelte";
  import Footer from "$lib/components/global/Footer.svelte";
  import NewYearNotice from "$lib/components/global/NewYearNotice.svelte";
  import DonationBanner from "$lib/components/global/DonationBanner.svelte";
  import { page } from "$app/stores";
  import { browser } from '$app/environment';
  import { currentLocale } from "$lib/i18n";
  import { onNavigate } from '$app/navigation';
  import { themeStore } from "$lib/stores/theme.svelte";

  let { children } = $props();

  const isDonatePage = $derived(
    $page.url.pathname === '/donate' || $page.url.pathname.startsWith('/donate/')
  );

  $effect(() => {
    if (browser) {
      document.documentElement.lang = $currentLocale ?? 'es';
    }
  });

  onNavigate((navigation) => {
    if (!browser || !document.startViewTransition) return;
    // Tabs and filters update in place, without animating the entire page.
    if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;

    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });
</script>

<div class="min-h-screen bg-cl-base text-cl-text selection:bg-cl-text/10 selection:text-cl-text font-sans antialiased text-base flex flex-col {isDonatePage ? 'no-donation-banner' : ''}">
  <div class="fixed inset-x-0 top-0 z-50">
    {#if !isDonatePage}
      <DonationBanner />
    {/if}
    <Navbar />
  </div>
  <main class="pt-[var(--navbar-height)] flex-1 flex flex-col">
    {@render children()}
  </main>
  <Footer />
  <NewYearNotice />
</div>
