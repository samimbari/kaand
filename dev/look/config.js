// The page's settings, changed only for looking at screens that are not the default
export * from '../../docs/config.js';
const at = new URLSearchParams(location.search).get('at'); export const PROVE = at === 'code' || at === 'linked', SIGNUP = at === 'gate' ? 'before' : 'after';
