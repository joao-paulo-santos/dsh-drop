/**
 * dsh-drop — tests against a faithful module-loader fake.
 *
 * The entry registers into the shared workspace context menu (the
 * workspace row's three-dots menu), registers its icon, and opens
 * origin + /drop/ in a new tab when selected.
 *
 * Run: node --test test/
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

/** Evaluate the client bundle against a fake ModuleLoader + React, capture
 *  the registrations, and expose an activation harness for them. */
const buildClient = () => {
  const source = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
  const openedUrls = []
  const contributions = []
  const iconRegistrations = []
  const disposers = []

  const React = {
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

  module_.apply({
    slots: {
      inject: (_name, register) => register(),
      register: (def, entry) => iconRegistrations.push({ def, entry }),
    },
    contextMenus: {
      register: (contribution) => { contributions.push(contribution); return () => {} },
    },
    effect: (callback) => { callback(); return () => {} },
  })

  return {
    contributions,
    iconRegistrations,
    openedUrls,
  }
}

test('registers one workspace context-menu contribution and its icon', () => {
  const client = buildClient()
  assert.equal(client.contributions.length, 1)
  const contribution = client.contributions[0]
  assert.equal(contribution.target, 'workspace')
  assert.equal(contribution.id, 'dsh-drop:open-drawer')
  const icon = client.iconRegistrations.find((r) => r.def.key === 'dsh-drop.drawer')
  assert.ok(icon !== undefined, 'the drawer icon is registered under its own key')
})

test('resolve returns the menu action with its icon key', () => {
  const client = buildClient()
  const actions = client.contributions[0].resolve({ workspaceId: 'ws-1', displayTitle: 'ws' })
  assert.equal(actions.length, 1)
  assert.equal(actions[0].id, 'open-drop-drawer')
  assert.equal(actions[0].label, 'Open drop drawer')
  assert.deepEqual(actions[0].icon, { key: 'dsh-drop.drawer' })
})

test('selecting the action opens origin + /drop/ in a new tab', () => {
  const client = buildClient()
  const [action] = client.contributions[0].resolve({ workspaceId: 'ws-1', displayTitle: 'ws' })
  action.run()
  assert.deepEqual(client.openedUrls, [{ url: 'https://dsh.olympus.internal/drop/', target: '_blank' }])
})
