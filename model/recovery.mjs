// Round 1 decision model. Each fixture represents one version of a receipt.
import { createHash } from 'node:crypto'

function fingerprint(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex')
}

export function planRecovery(receipts, saved, device) {
  const reusable = []
  const pending = []
  for (const receipt of receipts) {
    if (saved[receipt.id]?.version === receipt.version) {
      reusable.push(receipt.id)
    } else {
      pending.push(receipt.id)
    }
  }

  // Scheduling hints only. These inputs are simulated, not Android telemetry.
  let parallelism = device.batterySaver ? 1 : 2
  if (device.severeHeat) parallelism = 0
  return { reusable, pending, parallelism: Math.min(parallelism, pending.length) }
}

export function assembleReport(receipts, saved, workflow, destination) {
  const items = receipts.map(({ id, version }) => {
    const result = saved[id]
    if (result?.version !== version) throw new Error('Missing current extraction')
    return { id, version, rupees: result.rupees }
  })
  const total = items.reduce((sum, item) => sum + item.rupees, 0)
  const payload = { workflow, destination, items, total }
  return { ...payload, key: fingerprint(payload) }
}

// The test server stores the confirmation against the exact request key.
// A real service would check the revision and reserve the key atomically.
export function submit(report, currentKey, approval, accepted) {
  const { key, ...payload } = report
  if (key !== currentKey || key !== fingerprint(payload)) return 'stale'
  if (key !== approval) return 'review'
  if (accepted.has(key)) return 'already accepted'
  accepted.set(key, report.total)
  return 'accepted'
}
