/**
 * dsh-drop — browser half.
 *
 * One entry in the three-dots menu of a workspace row in the sidebar (the
 * shared context menu, target "workspace", the same menu the built-in
 * rename and delete actions live in). The entry opens the drop drawer in a
 * new tab. The URL is the current page's origin plus /drop/, so it always
 * opens the drawer of the installation you are looking at:
 * dsh.olympus.internal/drop/ on the main instance, the sandbox's own URL
 * from inside a sandbox.
 */
window.__ModuleLoader__.load({ id: 'dsh-drop', factory: (require) => {
  var module = { exports: {} }; var exports = module.exports;
  const React = require('react')

  // Drawer glyph: an arrow dropping into a tray. Registered under its own
  // key so no built-in icon is reused out of context.
  const DrawerIcon = () => React.createElement('svg', {
    viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': true,
    style: { display: 'block' },
  }, React.createElement('path', {
    d: 'M2 9.5v3.5h12V9.5M8 2v7m0 0L5.5 6.5M8 9l2.5-2.5',
    fill: 'none', stroke: 'currentColor', strokeWidth: 1.5,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }))

  module.exports = {
    name: 'dsh-drop-client',
    inject: ['slots', 'contextMenus'],
    apply(ctx) {
      ctx.slots.inject('contextMenu.icon', () => ctx.slots.register(
        { name: 'contextMenu.icon', key: 'dsh-drop.drawer' },
        DrawerIcon,
      ))
      ctx.effect(() => ctx.contextMenus.register({
        id: 'dsh-drop:open-drawer',
        target: 'workspace',
        order: 50,
        resolve: () => [{
          id: 'open-drop-drawer',
          label: 'Open drop drawer',
          icon: { key: 'dsh-drop.drawer' },
          run: () => { window.open(window.location.origin + '/drop/', '_blank') },
        }],
      }), 'dsh-drop: workspace menu action that opens the drop drawer')
    },
  }
  return module.exports
} })
