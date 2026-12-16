import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { defaultPages, defaultSettings } from './content/index.js'
import { Admin, Page, Setting } from './models.js'
import { connect } from './store.js'

// Adds whatever is missing. With --reset, page content and settings go back to the originals.
const reset = process.argv.includes('--reset')
await connect({ retry: false })
await Promise.all([Admin.init(), Page.init(), Setting.init()])

for (const page of defaultPages) {
  await Page.updateOne({ slug: page.slug }, reset ? { $set: page } : { $setOnInsert: page }, { upsert: true })
}
await Setting.updateOne({ key: 'site' }, { [reset ? '$set' : '$setOnInsert']: { value: defaultSettings } }, { upsert: true })
console.log(`${defaultPages.length} pages and settings are ${reset ? 'reset' : 'ready'}.`)

const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env
if (await Admin.exists({})) console.log('A dashboard login already exists, so it was left as it is.')
else if (!email || !password) console.log('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run this again to create the dashboard login.')
else if (password.length < 10 || Buffer.byteLength(password) > 72) throw new Error('ADMIN_PASSWORD must be 10 to 72 characters.')
else {
  await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12) })
  console.log(`Dashboard login created for ${email}.`)
}
await mongoose.disconnect()
