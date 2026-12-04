export default defineEventHandler((event) => {
  const host = getRequestHost(event)
  const url = getRequestURL(event)

  // Jangan redirect saat development/preview lokal
  const hostname = host.replace(/:\d+$/, '').replace(/^\[|\]$/g, '')
  if (['localhost', '127.0.0.1', '::1', '0.0.0.0'].includes(hostname) || hostname.endsWith('.localhost')) {
    return
  }

  // Redirect non-www to www and http to https
  if (host === 'temanisikecil.com' || url.protocol === 'http:') {
    const redirectUrl = `https://www.temanisikecil.com${url.pathname}${url.search}`
    return sendRedirect(event, redirectUrl, 301)
  }
})
