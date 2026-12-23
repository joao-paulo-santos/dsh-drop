/**
 * dsh-drop — browser half.
 *
 * One entry in the sidebar session row menu (the same slot the docs name for
 * external entries, the slot dsh-john-tweaks also uses). The entry opens the
 * drop drawer in a new tab. The URL is the current page's origin plus
 * /drop/, so it always opens the drawer of the installation you are looking
 * at: dsh.olympus.internal/drop/ on the main instance, the sandbox's own URL
 * from inside a sandbox.
 */
window.__ModuleLoader__.load({ id: 'dsh-drop', factory: (require) => {
  var module = { exports: {} }; var exports = module.exports;
  const React = require('react')

  const OpenDropDrawerItem = ({ useMenuOpenState }) => {
    const [open, setOpen] = useMenuOpenState()
    if (open !== true) return null
    return React.createElement('button', {
      type: 'button',
      role: 'menuitem',
      title: 'Open the drop drawer of this installation in a new tab',
      onClick: () => {
        window.open(window.location.origin + '/drop/', '_blank')
        setOpen(false)
      },
    }, 'Open drop drawer')
  }

  module.exports = {
    name: 'dsh-drop-client',
    inject: ['slots'],
    apply(ctx) {
      ctx.slots.inject('sidebar.workspaces.session.menu.item', () => ctx.slots.register(
        { name: 'sidebar.workspaces.session.menu.item', id: 'dsh-open-drop-drawer', order: 610 },
        OpenDropDrawerItem,
      ))
    },
  }
  return module.exports
} })
