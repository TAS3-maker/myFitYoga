import mongoose from 'mongoose'
import { mongoUri } from '../config.js'
import { Page } from '../models.js'
import { catalogProblem, upgradePricing } from '../checkout-catalog.js'

const apply = process.argv.includes('--apply')
try {
  await mongoose.connect(mongoUri, { autoCreate: false, autoIndex: false })
  const pages = await Page.find({ type: 'condition', slug: { $in: ['erectile-dysfunction', 'stamina-yoga', 'premature-ejaculation'] } }).lean()
  for (const page of pages) {
    const original = structuredClone(page.content.pricing)
    upgradePricing(page)
    const problem = catalogProblem(page.content)
    if (problem) throw new Error(page.slug + ' — ' + problem)
    if (JSON.stringify(original) === JSON.stringify(page.content.pricing)) { console.log(page.slug, 'already migrated'); continue }
    console.log(page.slug, [...page.content.pricing.plans, ...page.content.pricing.starterPlans].map(plan => plan.name + ' ₹' + plan.price).join(', '))
    if (!apply) continue
    const result = await Page.updateOne({ _id: page._id, 'content.pricing': original }, { $set: { 'content.pricing': page.content.pricing } })
    if (!result.modifiedCount) throw new Error('Pricing changed during migration. Review and rerun.')
  }
} finally { await mongoose.disconnect() }

