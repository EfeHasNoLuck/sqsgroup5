// Basit hash tabanlı router: "#/ilan/l3?x=1" → { path: '/ilan/l3', params: { id: 'l3' }, query }.
// Hash kullanmak, statik barındırmada (Cloudflare Pages) sunucu tarafı yönlendirme gerektirmez.

const routes = [];

export function route(pattern, handler, options = {}, anchor = null) {
  const keys = [];
  const source = pattern
    .split('/')
    .map((part) => {
      if (part.startsWith(':')) {
        keys.push(part.slice(1));
        return '([^/]+)';
      }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  routes.push({ regex: new RegExp(`^${source}/?$`), keys, handler, options, anchor });
}

export function currentLocation() {
  const hash = decodeURI(location.hash.replace(/^#/, '')) || '/';
  const [path, queryString = ''] = hash.split('?');
  return { path: path || '/', query: new URLSearchParams(queryString) };
}

export function resolve() {
  const { path, query } = currentLocation();
  for (const r of routes) {
    const match = path.match(r.regex);
    if (match) {
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(match[i + 1])]));
      return { handler: r.handler, options: r.options, anchor: r.anchor, params, query, path };
    }
  }
  return null;
}

// Aynı sayfayı yeniden çiz (ör. ekran durumu değiştiğinde).
export function refresh() {
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export function navigate(path) {
  if (location.hash === `#${path}`) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = path;
}
