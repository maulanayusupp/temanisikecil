// v-reveal: fade + naik 24px saat elemen masuk layar.
// Pemakaian: v-reveal atau v-reveal="120" (delay ms, untuk efek stagger).
export default defineNuxtPlugin((nuxtApp) => {
  let observer: IntersectionObserver | null = null

  const getObserver = () => {
    if (!observer) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              (entry.target as HTMLElement).dataset.reveal = 'shown'
              observer?.unobserve(entry.target)
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
      )
    }
    return observer
  }

  nuxtApp.vueApp.directive('reveal', {
    getSSRProps(binding) {
      return {
        'data-reveal': '',
        style: binding.value ? `--reveal-delay:${Number(binding.value)}ms` : undefined,
      }
    },
    mounted(el: HTMLElement, binding) {
      // data-attribute (bukan class) supaya tidak tertimpa saat Vue me-render ulang class
      if (el.dataset.reveal !== 'shown') el.dataset.reveal = ''
      if (binding.value) el.style.setProperty('--reveal-delay', `${Number(binding.value)}ms`)
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (reduce || !('IntersectionObserver' in window)) {
        el.dataset.reveal = 'shown'
        return
      }
      getObserver().observe(el)
    },
    beforeUnmount(el: HTMLElement) {
      observer?.unobserve(el)
    },
  })
})
