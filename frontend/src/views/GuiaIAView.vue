<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { chapters } from '../data/guiaIA'

function chapterFromHash() {
  if (typeof window === 'undefined') return chapters[0].id
  const id = window.location.hash.replace('#', '')
  return chapters.some((chapter) => chapter.id === id) ? id : chapters[0].id
}

const active = ref(chapterFromHash())

const activeIndex = computed(() =>
  chapters.findIndex((chapter) => chapter.id === active.value)
)
const activeChapter = computed(() => chapters[activeIndex.value])
const previousChapter = computed(() =>
  activeIndex.value > 0 ? chapters[activeIndex.value - 1] : null
)
const nextChapter = computed(() =>
  activeIndex.value < chapters.length - 1 ? chapters[activeIndex.value + 1] : null
)

function selectChapter(id) {
  active.value = id

  if (typeof window !== 'undefined' && window.location.hash !== `#${id}`) {
    window.location.hash = id
  }
}

function syncFromHash() {
  active.value = chapterFromHash()
}

function onKeydown(event, index) {
  const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End']
  if (!keys.includes(event.key)) return

  event.preventDefault()
  let target = index

  if (event.key === 'ArrowRight') target = (index + 1) % chapters.length
  if (event.key === 'ArrowLeft') target = (index - 1 + chapters.length) % chapters.length
  if (event.key === 'Home') target = 0
  if (event.key === 'End') target = chapters.length - 1

  selectChapter(chapters[target].id)
  nextTick(() => document.getElementById(`tab-${chapters[target].id}`)?.focus())
}

onMounted(() => window.addEventListener('hashchange', syncFromHash))
onBeforeUnmount(() => window.removeEventListener('hashchange', syncFromHash))
</script>

<template>
  <div class="container">
    <header class="card header">
      <h1>Guía de uso de Asistencia de IA</h1>
      <p class="text-muted">
        Resumen interactivo para aprender a trabajar con IA en desarrollo. La versión
        completa está en <code>docs/guia-ia/</code>.
      </p>
      <p class="text-muted header-note">
        {{ chapters.length }} capítulos · usa las flechas del teclado o los botones
        Anterior/Siguiente para navegar.
      </p>
    </header>

    <nav class="tabs" role="tablist" aria-label="Capítulos de la guía">
      <button
        v-for="(chapter, index) in chapters"
        :id="`tab-${chapter.id}`"
        :key="chapter.id"
        class="tab"
        :class="{ active: chapter.id === active }"
        role="tab"
        :aria-selected="chapter.id === active"
        :aria-controls="`panel-${chapter.id}`"
        :tabindex="chapter.id === active ? 0 : -1"
        @click="selectChapter(chapter.id)"
        @keydown="onKeydown($event, index)"
      >
        {{ chapter.title }}
      </button>
    </nav>

    <section
      :id="`panel-${activeChapter.id}`"
      class="card chapter"
      role="tabpanel"
      :aria-labelledby="`tab-${activeChapter.id}`"
      tabindex="0"
    >
      <p class="text-muted doc-link">
        📄 Documento completo: <code>{{ activeChapter.doc }}</code>
      </p>
      <p class="summary">{{ activeChapter.summary }}</p>

      <article v-for="(item, idx) in activeChapter.content" :key="idx" class="item">
        <h3>{{ item.h }}</h3>
        <p>{{ item.t }}</p>
      </article>

      <p class="takeaway">
        <strong>Para recordar:</strong> {{ activeChapter.takeaway }}
      </p>
    </section>

    <nav class="chapter-nav" aria-label="Navegación entre capítulos">
      <button
        class="btn btn-outline nav-prev"
        type="button"
        :disabled="!previousChapter"
        @click="previousChapter && selectChapter(previousChapter.id)"
      >
        ← Anterior
      </button>
      <span class="chapter-position">{{ activeIndex + 1 }} / {{ chapters.length }}</span>
      <button
        class="btn nav-next"
        type="button"
        :disabled="!nextChapter"
        @click="nextChapter && selectChapter(nextChapter.id)"
      >
        Siguiente →
      </button>
    </nav>
  </div>
</template>

<style scoped>
.header { margin-top: 1rem; }
.header h1 { font-size: 1.6rem; }
.header-note { font-size: 0.9rem; margin-top: 0.35rem; }
code {
  background: var(--gray-100);
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  font-size: 0.9em;
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 1rem;
}

.tab {
  padding: 0.45rem 0.9rem;
  border: 1px solid var(--gray-300);
  border-radius: 999px;
  background: var(--white);
  color: var(--gray-700);
  cursor: pointer;
  font-size: 0.88rem;
}

.tab:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.tab.active {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--white);
}

.doc-link { font-size: 0.9rem; margin-bottom: 0.75rem; }
.summary { margin-bottom: 1rem; font-weight: 500; }

.item { margin-bottom: 1rem; }
.item h3 { font-size: 1.05rem; margin-bottom: 0.25rem; color: var(--primary-dark); }

.takeaway {
  margin-top: 1.25rem;
  padding: 0.75rem;
  border-left: 3px solid var(--primary);
  background: var(--gray-50);
  border-radius: var(--radius);
}

.chapter-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
}

.chapter-position { color: var(--gray-600); font-size: 0.9rem; }
.chapter-nav .btn:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
