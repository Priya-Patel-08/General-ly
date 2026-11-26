import crypto from 'node:crypto';
import { config } from '../config.js';
export async function createUpiPaymentIntent(orderNumber, amountInr, storeName) {
    const amountPaise = Math.round(amountInr * 100);
    if (config.razorpayKeyId && config.razorpayKeySecret) {
        const basicAuth = Buffer.from(`${config.razorpayKeyId}:${config.razorpayKeySecret}`).toString('base64');
        const resp = await fetch('https://api.razorpay.com/v1/orders', {
            method: 'POST',
            headers: {
                Authorization: `Basic ${basicAuth}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                amount: amountPaise,
                currency: 'INR',
                receipt: orderNumber,
            }),
        });
        if (resp.ok) {
            const data = (await resp.json());
            return {
                provider: 'razorpay',
                provider_order_id: data.id,
                amount_paise: amountPaise,
                currency: 'INR',
                upi_intent_uri: `upi://pay?pa=voicekirana@razorpay&pn=${encodeURIComponent(storeName)}&am=${amountInr.toFixed(2)}&cu=INR&tn=${encodeURIComponent(orderNumber)}`,
                key_id: config.razorpayKeyId,
                sandbox_mode: true,
            };
        }
    }
    const sandboxOrderId = `order_rzp_${crypto.randomBytes(6).toString('hex')}`;
    return {
        provider: 'razorpay_sandbox',
        provider_order_id: sandboxOrderId,
        amount_paise: amountPaise,
        currency: 'INR',
        upi_intent_uri: `upi://pay?pa=kirana@okicici&pn=${encodeURIComponent(storeName)}&am=${amountInr.toFixed(2)}&cu=INR&tn=${encodeURIComponent(orderNumber)}`,
        key_id: 'rzp_test_voicekirana',
        sandbox_mode: true,
    };
}
export function verifySandboxUpiSignature(providerOrderId, providerPaymentId, signature) {
    if (!config.razorpayKeySecret || !signature) {
        return Boolean(providerOrderId && providerPaymentId);
    }
    const expected = crypto
        .createHmac('sha256', config.razorpayKeySecret)
        .update(`${providerOrderId}|${providerPaymentId}`)
        .digest('hex');
    return expected === signature;
}
