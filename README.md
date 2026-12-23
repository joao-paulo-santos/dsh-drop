# dsh-drop

A [DeepSeek Harness](https://github.com/deepseek-harness/deepseek-harness) (DSH)
plugin: install it into a profile alongside your own plugins.

**One menu entry that opens the drop drawer.** The three-dots menu of a
workspace row in the sidebar gains an "Open drop drawer" entry that opens the
drawer in a new tab. Nothing else: no settings, no host routes, no state.

## Drop drawer

The URL is the current page's origin plus `/drop/`, so the entry always opens
the drawer of the installation you are looking at: `dsh.olympus.internal/drop/`
on the main instance, the sandbox's own URL from inside a sandbox. The drawer
itself (which folder it serves, who may read it) belongs to the drop server;
this plugin only adds the shortcut.

## Install

```
pnpm dsh plugin --profile web add /path/to/dsh-drop
```

The client half hot-reloads once installed.

## Dependencies

*(none: the entry is pure client side and talks to no service)*

## Plugins dependent on this

*(none yet)*
