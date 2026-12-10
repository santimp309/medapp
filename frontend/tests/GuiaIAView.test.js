import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import GuiaIAView from '../src/views/GuiaIAView.vue'
import { chapters } from '../src/data/guiaIA'

// Vitest se ejecuta desde frontend/, así que la raíz del repo es su carpeta padre.
const repoRoot = resolve(process.cwd(), '..')

let wrapper

function mountView() {
  wrapper = mount(GuiaIAView)
  return wrapper
}

beforeEach(() => {
  window.location.hash = ''
})

afterEach(() => {
  if (wrapper) wrapper.unmount()
  wrapper = null
  window.location.hash = ''
})

describe('GuiaIAView', () => {
  it('muestra los siete capítulos', () => {
    const view = mountView()
    const tabs = view.findAll('[role="tab"]')

    expect(tabs).toHaveLength(7)
    expect(tabs.map((tab) => tab.text())).toContain('1. Introducción')
    expect(tabs.map((tab) => tab.text())).toContain('7. Glosario')
  })

  it('empieza en el primer capítulo', () => {
    const view = mountView()

    expect(view.find('.tab.active').text()).toBe('1. Introducción')
    expect(view.find('[role="tabpanel"]').attributes('id')).toBe('panel-intro')
  })

  it('cambia de capítulo al pulsar una pestaña', async () => {
    const view = mountView()

    await view.findAll('[role="tab"]')[1].trigger('click')

    expect(view.find('.tab.active').text()).toBe('2. Prompts efectivos')
    expect(view.find('[role="tabpanel"]').attributes('id')).toBe('panel-prompts')
  })

  it('respeta el enlace profundo por hash', () => {
    window.location.hash = '#ejemplos'
    const view = mountView()

    expect(view.find('.tab.active').text()).toBe('4. Ejemplos aplicados')
    expect(view.find('[role="tabpanel"]').attributes('id')).toBe('panel-ejemplos')
  })

  it('navega con los botones anterior y siguiente', async () => {
    const view = mountView()

    expect(view.find('.nav-prev').attributes('disabled')).toBeDefined()

    await view.find('.nav-next').trigger('click')
    expect(view.find('.tab.active').text()).toBe('2. Prompts efectivos')

    await view.find('.nav-prev').trigger('click')
    expect(view.find('.tab.active').text()).toBe('1. Introducción')
  })

  it('expone roles y atributos de accesibilidad', () => {
    const view = mountView()
    const tablist = view.find('[role="tablist"]')
    const activeTab = view.find('.tab.active')

    expect(tablist.exists()).toBe(true)
    expect(activeTab.attributes('aria-selected')).toBe('true')
    expect(activeTab.attributes('tabindex')).toBe('0')
    expect(view.find('[role="tabpanel"]').attributes('aria-labelledby')).toBe('tab-intro')
  })

  it('todos los documentos enlazados existen en docs/guia-ia', () => {
    for (const chapter of chapters) {
      expect(existsSync(resolve(repoRoot, chapter.doc)), chapter.doc).toBe(true)
    }
  })
})
