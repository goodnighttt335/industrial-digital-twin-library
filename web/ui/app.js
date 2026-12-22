import("./app-CYTWkbM6.js").then(m => m.ready).then(() => {
  const url = new URL(location.href)
  if (url.searchParams.has('_lyRetry')) {
    url.searchParams.delete('_lyRetry')
    history.replaceState(history.state, '', url)
  }
}, error => {
  console.error(error)
  const url = new URL(location.href)
  const retry = () => {
    url.searchParams.set('_lyRetry', String(Date.now()))
    location.replace(url)
  }
  if (!url.searchParams.has('_lyRetry') && navigator.onLine) return retry()
  const button = document.createElement('button')
  button.textContent = '重新加载'
  button.onclick = retry
  document.body.replaceChildren('页面资源加载失败，请检查网络后重试。', button)
})