import { planRecovery, assembleReport, submit } from './recovery.mjs'

const receipts = [480, 600, 750, 120, 1100, 210].map((rupees, index) => ({
  id: index + 1, version: 1, rupees
}))
const saved = Object.fromEntries(receipts.map(item => [item.id, item]))
const original = assembleReport(receipts, saved, 'visit-42', 'demo-inbox')
const previousApproval = original.key

// A clearer image of receipt 4 replaces the original before submission.
receipts[3] = { id: 4, version: 2, rupees: 480 }
const plan = planRecovery(receipts, saved, { batterySaver: true, severeHeat: false })
console.log('Reuse receipt IDs:', plan.reusable)
console.log('Read again:', plan.pending, 'Parallel workers:', plan.parallelism)

// Synthetic values stand in for reading and verifying the replacement image.
saved[4] = receipts[3]
const revised = assembleReport(receipts, saved, 'visit-42', 'demo-inbox')
console.log('Report total:', original.total, '->', revised.total, 'INR')

const inbox = new Map()
console.log('Old request:', submit(original, revised.key, previousApproval, inbox))
console.log('Previous approval:', submit(revised, revised.key, previousApproval, inbox))
const newApproval = revised.key
console.log('After review:', submit(revised, revised.key, newApproval, inbox))
console.log('Retry after lost reply:', submit(revised, revised.key, newApproval, inbox))
console.log('Accepted reports:', inbox.size)
