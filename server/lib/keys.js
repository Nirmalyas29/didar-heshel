/**
 * Every Redis key goes through here so data is namespaced.
 * The Vercel environment (production / preview / development) is part of the
 * prefix, so Preview deployments sharing one Redis database never read or
 * overwrite Production carts, sessions or cache.
 */
export function makeKey(...parts) {
  const env = process.env.VERCEL_ENV || 'local'
  return ['dh', env, ...parts].join(':')
}
