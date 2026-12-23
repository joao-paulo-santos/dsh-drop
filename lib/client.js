/**
 * dsh-drop — browser half.
 *
 * One entry in the sidebar's account launcher menu (the bottom-row menu with
 * Settings, Contact us, and Sign in; it shows as three dots when the sidebar
 * is collapsed or signed out). The entry opens the drop drawer in a new tab.
 * The URL is the current page's origin plus /drop/, so it always opens the
 * drawer of the installation you are looking at: dsh.olympus.internal/drop/
 * on the main instance, the sandbox's own URL from inside a sandbox.
 *
 * The row is a native MenuItemButton fetched as a declared external, so it
 * shares the menu's markup, keyboard walk, and post-selection focus return.
 */
window.__ModuleLoader__.load({ id: 'dsh-drop', factory: (require) => {
  var module = { exports: {} }; var exports = module.exports;
  const React = require('react')
  const { MenuItemButton } = require('@deepseek-ai/dsh-client-ui-primitives/client')

  // Drawer glyph: an arrow dropping into a tray.
  const DrawerIcon = () => React.createElement('svg', {
    viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': true,
    style: { display: 'block' },
  }, React.createElement('path', {
    d: 'M2 9.5v3.5h12V9.5M8 2v7m0 0L5.5 6.5M8 9l2.5-2.5',
    fill: 'none', stroke: 'currentColor', strokeWidth: 1.5,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }))

  const OpenDropDrawerItem = ({ dismiss }) => React.createElement(MenuItemButton, {
    icon: React.createElement(DrawerIcon),
    onSelect: () => {
      window.open(window.location.origin + '/drop/', '_blank')
      dismiss()
    },
  }, 'Open drop drawer')

  module.exports = {
    name: 'dsh-drop-client',
    inject: ['slots'],
    apply(ctx) {
      ctx.slots.inject('settings.launcher.menu.item', () => ctx.slots.register(
        { name: 'settings.launcher.menu.item', id: 'dsh-open-drop-drawer', order: 500 },
        OpenDropDrawerItem,
      ))
    },
  }
  return module.exports
} })
