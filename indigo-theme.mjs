// Run from the project root: node indigo-theme.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const files = [
  'src/app/(payload)/_dashboard.scss',
  'src/app/(payload)/custom.scss',
  'src/components/admin/NewBadge.tsx',
  'src/components/admin/ChallengeDashboard.tsx',
  'src/components/admin/DashboardActivity.tsx',
  'src/components/admin/DashboardView.tsx',
]

// new colour: old green colours it replaces
const swaps = {
  '312e81': ['263b2e', '25362b'],
  '4338ca': ['176344', '41634b', '436d50', '326442', '336b45', '34774a'],
  '3730a3': ['385145'],
  '6366f1': ['679878', '659676', '42794f', '568564'],
  '818cf8': ['79a58a', '74a47c'],
  a5b4fc: ['b4d2be', 'abc4b1', '91b39a'],
  e0e7ff: ['dfe6e2', 'dfebde', 'dfefe8', 'd7e8df', 'ebf2d9', 'ebf2dc'],
  eef2ff: ['eaf6f0', 'e8f0e7', 'edf5ed', 'eef7eb', 'f0f5ef', 'f0f6f0', 'edf2ed'],
  '4b5075': ['526557'],
  // "In review" purple becomes amber so it stays distinct from indigo
  d9a441: ['9a87b9'],
}

for (const file of files) {
  let text = readFileSync(file, 'utf8')
  let count = 0
  for (const [next, olds] of Object.entries(swaps)) {
    // Also matches 8-digit values such as #67987826, keeping the transparency.
    const pattern = new RegExp(`#(${olds.join('|')})`, 'gi')
    text = text.replace(pattern, () => {
      count++
      return `#${next}`
    })
  }
  if (count) writeFileSync(file, text)
  console.log(`${file}: ${count} colours changed`)
}
