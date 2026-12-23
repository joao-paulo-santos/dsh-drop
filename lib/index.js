/**
 * dsh-drop — host half.
 *
 * Nothing to do here: the entry is pure client side. It opens a new tab on
 * the current installation's origin, so it needs no routes, no registry
 * access, and no configuration. The bundle patch only registers the package
 * so the client module loads.
 */
export function apply() {}
