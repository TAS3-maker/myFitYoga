import mongoose from 'mongoose'

const { Schema, model } = mongoose
export const Buyer = model('Buyer', new Schema({
  email: { type: String, required: true, unique: true },
  name: String, phone: String, state: String,
}, { timestamps: true }))

export const CheckoutOrder = model('CheckoutOrder', new Schema({
  intent: { type: String, required: true, unique: true },
  buyer: { type: Schema.Types.ObjectId, ref: 'Buyer', required: true },
  customerSnapshot: { name: String, email: String, phone: String, state: String },
  page: String, planId: String, planName: String, classTime: String,
  planKeyword: String, planType: String, planMonths: Number, baseAmount: Number,
  amount: Number, currency: { type: String, default: 'INR' },
  couponCode: String,
  gatewayOrder: { type: String, unique: true, sparse: true },
  status: { type: String, enum: ['CREATED', 'PENDING', 'PAID', 'FAILED', 'CANCELLED'], default: 'CREATED' },
  creationLease: Date,
  paymentId: { type: String, unique: true, sparse: true }, method: String,
  verifiedBy: String, paidAt: Date,
  ghl: { nextAttemptAt: Date, leaseUntil: Date, deliveredAt: Date, attempts: Number },
}, { timestamps: true }).index({ 'ghl.nextAttemptAt': 1 }, { sparse: true }))

export const PaymentAttempt = model('PaymentAttempt', new Schema({
  paymentId: { type: String, required: true, unique: true },
  order: { type: Schema.Types.ObjectId, ref: 'CheckoutOrder', required: true },
  status: String, method: String,
}, { timestamps: true }))


// Mark delivery complete only after the idempotent order and attempt writes succeed.
export const WebhookDelivery = model('WebhookDelivery', new Schema({
  digest: { type: String, required: true, unique: true },
  receivedAt: { type: Date, default: Date.now, expires: '30d' },
}))
