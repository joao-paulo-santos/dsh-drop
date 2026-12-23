/**
 * dsh-drop — tests against a faithful module-loader fake.
 *
 * The entry registers into the sidebar session menu slot, renders only while
 * the menu is open, and opens origin + /drop/ in a new tab on click, closing
 * the menu with it.
 *
 * Run: node --test test/
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const ID = 'session-1b2f0a44-0000-4000-8000-000000000001'

/** Evaluate the client bundle against a fake ModuleLoader + React, capture
 *  the slot component, and expose a render(fresh) harness for it. */
const buildClient = () => {
  const source = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
  const hookSlots = {}
  let hookIdx = 0
  let lastOpenState = true
  const openedUrls = []
  const setOpenSpy = (value) => { hookSlots.openState = value; lastOpenState = value }

  const React = {
    useState: (v) => {
      const i = hookIdx++
      if (!(i in hookSlots)) hookSlots[i] = typeof v === 'function' ? v() : v
      return [hookSlots[i], (fn) => { hookSlots[i] = typeof fn === 'function' ? fn(hookSlots[i]) : fn }]
    },
    useEffect: (fn) => fn(),
    createElement: (t, p, ...k) => ({ type: t, props: p || {}, kids: k.flat(Infinity).filter((x) => x !== null && x !== undefined) }),
  }

  let module_ = undefined
  const savedWindow = globalThis.window
  globalThis.window = {
    location: { origin: 'https://dsh.olympus.internal' },
    open: (url, target) => { openedUrls.push({ url, target }) },
    __ModuleLoader__: {
      load: ({ factory }) => { module_ = factory((name) => { if (name === 'react') return React; throw new Error('unexpected require ' + name) }) },
    },
  }
  // The real loader passes only require — the bundle must shim module itself.
  try {
    new Function('window', source)(globalThis.window)
  } finally {
    globalThis.window = savedWindow
  }
  assert.ok(module_ !== undefined, 'client factory produced module.exports')

  const registrations = []
  module_.apply({
    slots: {
      inject: (_name, register) => register(),
      register: (def, entry) => registrations.push({ def, entry }),
    },
  })
  const item = registrations.find((r) => r.def.id === 'dsh-open-drop-drawer')
  assert.ok(item !== undefined, 'the menu entry is registered')
  const component = item.entry
  assert.ok(typeof component === 'function', 'slot registration captured the entry component')

  const render = () => {
    hookIdx = 0
    return component({
      sessionId: ID,
      useMenuOpenState: () => [hookSlots.openState !== false, setOpenSpy],
    })
  }

  return {
    render,
    openedUrls,
    setOpen: (value) => { hookSlots.openState = value },
    openLastValue: () => lastOpenState,
  }
}

const textOf = (node) => (typeof node === 'string' ? node
  : node && typeof node === 'object' ? (node.kids || []).map(textOf).join('') : '')

const findButton = (node) => {
  if (node === null || node === undefined || typeof node !== 'object') return undefined
  if (node.type === 'button') return node
  for (const kid of node.kids || []) {
    const hit = findButton(kid)
    if (hit !== undefined) return hit
  }
  return undefined
}

test('menu closed renders nothing', () => {
  const client = buildClient()
  client.setOpen(false)
  assert.equal(client.render(), null)
})

test('menu open renders the entry', () => {
  const client = buildClient()
  const button = findButton(client.render())
  assert.ok(button !== undefined, 'open menu shows the entry')
  assert.equal(textOf(button), 'Open drop drawer')
})

test('click opens origin + /drop/ in a new tab and closes the menu', () => {
  const client = buildClient()
  const button = findButton(client.render())
  button.props.onClick()
  assert.deepEqual(client.openedUrls, [{ url: 'https://dsh.olympus.internal/drop/', target: '_blank' }])
  assert.equal(client.openLastValue(), false, 'the menu closes after the click')
})
