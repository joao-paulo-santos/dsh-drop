/**
 * dsh-drop — tests against a faithful module-loader fake.
 *
 * The entry registers into the account launcher's menu item slot
 * (`settings.launcher.menu.item`, the bottom-row menu with Settings, Contact
 * us, and Sign in) as a native MenuItemButton, and opens origin + /drop/ in a
 * new tab when selected, closing the menu with it.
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
  const registrations = []
  const closedMenus = []
  let lastRow = undefined

  const React = {
    // React-faithful: positional children land on props.children.
    createElement: (t, p, ...k) => {
      const kids = k.flat(Infinity).filter((x) => x !== null && x !== undefined)
      const props = { ...(p || {}) }
      if (kids.length > 0) props.children = kids.length === 1 ? kids[0] : kids
      return { type: t, props, kids }
    },
  }
  // Faithful stand-in for the real MenuItemButton: renders the row element the
  // factory produced and records the select handler.
  const MenuItemButton = (props) => {
    const kids = Array.isArray(props.children) ? props.children : [props.children]
    lastRow = { onSelect: props.onSelect, icon: props.icon, label: kids.filter((k) => typeof k === 'string').join('') }
    return { row: 'menuitem-button', props }
  }

  let module_ = undefined
  const savedWindow = globalThis.window
  globalThis.window = {
    location: { origin: 'https://dsh.olympus.internal' },
    open: (url, target) => { openedUrls.push({ url, target }) },
    __ModuleLoader__: {
      load: ({ factory }) => { module_ = factory((name) => {
        if (name === 'react') return React
        if (name === '@deepseek-ai/dsh-client-ui-primitives/client') return { MenuItemButton }
        throw new Error('unexpected require ' + name)
      }) },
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
      register: (def, entry) => registrations.push({ def, entry }),
    },
  })

  const item = registrations.find((r) => r.def.id === 'dsh-open-drop-drawer')
  assert.ok(item !== undefined, 'the menu entry is registered')

  // Render the entry once, then render its MenuItemButton node the way React
  // would: createElement only builds the node, the type call renders it.
  const node = item.entry({ dismiss: () => closedMenus.push(true) })
  const rendered = node.type(node.props)

  return {
    registrations,
    node,
    rendered,
    openedUrls,
    closedMenus,
    lastRow,
  }
}

test('registers the entry into the account launcher menu slot', () => {
  const client = buildClient()
  const def = client.registrations.find((r) => r.def.id === 'dsh-open-drop-drawer')?.def
  assert.ok(def !== undefined)
  assert.equal(def.name, 'settings.launcher.menu.item')
  assert.equal(def.order, 500)
})

test('the row is a native MenuItemButton with its icon and label', () => {
  const client = buildClient()
  assert.equal(client.lastRow.label, 'Open drop drawer')
  assert.ok(client.lastRow.icon !== undefined, 'the drawer icon renders')
})

test('selecting the row opens origin + /drop/ in a new tab and closes the menu', () => {
  const client = buildClient()
  client.lastRow.onSelect()
  assert.deepEqual(client.openedUrls, [{ url: 'https://dsh.olympus.internal/drop/', target: '_blank' }])
  assert.deepEqual(client.closedMenus, [true])
})
