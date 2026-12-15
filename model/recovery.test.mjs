import test from 'node:test'
import assert from 'node:assert/strict'
import { planRecovery, assembleReport, submit } from './recovery.mjs'

const receipts = [480, 600, 750, 120, 1100, 210].map((rupees, index) => ({
  id: index + 1, version: 1, rupees
}))
const results = Object.fromEntries(receipts.map(item => [item.id, item]))
const original = assembleReport(receipts, results, 'visit-42', 'inbox')

test('7 interruption points × 7 edit choices × 2 acknowledgement outcomes', () => {
  let scenarios = 0
  for (let completed = 0; completed <= 6; completed++) {
    for (let changedId = 0; changedId <= 6; changedId++) {
      // IDs start at 1, so 0 represents a run without an edit.
      const current = receipts.map(item => {
        if (item.id !== changedId) return item
        return { ...item, version: 2, rupees: item.rupees + 360 }
      })
      for (const lostReply of [false, true]) {
        const checkpoint = Object.fromEntries(receipts.slice(0, completed).map(item => [item.id, item]))
        const restored = JSON.parse(JSON.stringify(checkpoint))
        const plan = planRecovery(current, restored, { batterySaver: true })
        const expected = current.filter(item => item.id > completed || item.id === changedId)
        assert.deepEqual(plan.pending, expected.map(item => item.id))
        assert.equal(plan.reusable.length, 6 - expected.length)
        for (const item of expected) restored[item.id] = item

        const report = assembleReport(current, restored, 'visit-42', 'inbox')
        assert.equal(report.total, changedId === 0 ? 3260 : 3620)
        const accepted = new Map()
        if (changedId !== 0) {
          assert.equal(submit(original, report.key, original.key, accepted), 'stale')
          assert.equal(submit(report, report.key, original.key, accepted), 'review')
          assert.equal(accepted.size, 0)
        }
        assert.equal(submit(report, report.key, report.key, accepted), 'accepted')
        if (lostReply) {
          assert.equal(submit(report, report.key, report.key, accepted), 'already accepted')
        }
        assert.equal(accepted.size, 1)
        scenarios++
      }
    }
  }
  assert.equal(scenarios, 98)
})

test('limit work under battery saver and suspend it during severe heat', () => {
  assert.equal(planRecovery(receipts, {}, {}).parallelism, 2)
  assert.equal(planRecovery(receipts, {}, { batterySaver: true }).parallelism, 1)
  assert.equal(planRecovery(receipts, {}, { severeHeat: true }).parallelism, 0)
})

test('missing results and modified payloads cannot silently pass review', () => {
  assert.throws(() => assembleReport(receipts, {}, 'visit-42', 'inbox'), /Missing current/)
  const modified = { ...original, destination: 'another-inbox' }
  assert.equal(submit(modified, original.key, original.key, new Map()), 'stale')
})
