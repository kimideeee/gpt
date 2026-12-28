import config from '../site.config.js'

function checkUrl(value) {
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('站点及业务链接请使用 HTTPS')
  return url
}

const domain = checkUrl(config.domain)
if (domain.href !== domain.origin + '/') throw new Error('domain 只填写站点根地址')
checkUrl(config.shopUrl)
checkUrl(config.redeemUrl)
if (!/^[a-z0-9_-]+$/i.test(config.theme)) throw new Error('主题名无效')
if (config.gtmId && !/^GTM-[A-Z0-9]+$/.test(config.gtmId)) throw new Error('GTM 容器 ID 无效')
if (!config.name.trim()) throw new Error('请填写站点名称')

export const site = { ...config, domain: domain.origin }
export function checkImages(files) {
  for (const path of [site.logo, site.supportQr, ...(site.favicon ? [site.favicon] : [])]) {
    const type = files.get('/' + path.split('?')[0])?.[0]
    if (!type?.startsWith('image/')) throw new Error('请检查 public 下的图片路径 ' + path)
  }
}

// 页面文本和属性按 HTML 转义。结构化数据先填入原文，再由 JSON.stringify 编码。
export function renderSite(text, escape = Bun.escapeHTML) {
  return text.replace(/\{\{(name|domain|logo|shopUrl|redeemUrl|supportQr|supportHours)\}\}/g,
    (_, key) => escape(key === 'domain' ? domain.host : site[key]))
}
