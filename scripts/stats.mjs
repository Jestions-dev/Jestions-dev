// 统计所有公开仓库的星标总数，写进 stats.json —— README 的徽章读它。
// 在 Action 里跑，用 GITHUB_TOKEN；本地跑会退回匿名请求（有 60 次/小时的限额）。
import { writeFile } from 'node:fs/promises'

const OWNER = 'Jestions-dev'
const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN

const headers = { accept: 'application/vnd.github+json', 'user-agent': 'stats-script' }
if (token) headers.authorization = `Bearer ${token}`

const res = await fetch(`https://api.github.com/users/${OWNER}/repos?per_page=100&type=owner`, { headers })
if (!res.ok) {
  console.error(`GitHub API ${res.status}: ${await res.text()}`)
  process.exit(1)
}
const repos = (await res.json()).filter((repo) => !repo.fork && !repo.archived)

const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0)
const top = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 5)

const stats = {
  totalStars,
  repoCount: repos.length,
  updatedAt: new Date().toISOString(),
  top: top.map((repo) => ({ name: repo.name, stars: repo.stargazers_count })),
}

await writeFile('stats.json', JSON.stringify(stats, null, 2) + '\n', 'utf8')
console.log(`totalStars=${totalStars} repoCount=${repos.length}`)
