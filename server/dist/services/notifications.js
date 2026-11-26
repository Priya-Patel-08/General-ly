import crypto from 'node:crypto';
import { broadcastToUser } from './realtime.js';
export function sendNotification(db, params) {
    const channels = params.channels || ['in_app', 'push'];
    const stmt = db.prepare(`
    INSERT INTO notifications (id, user_id, order_id, channel, title, body)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
    for (const channel of channels) {
        stmt.run(crypto.randomUUID(), params.userId, params.orderId || null, channel, params.title, params.body);
    }
    broadcastToUser(params.userId, 'notification', {
        orderId: params.orderId,
        title: params.title,
        body: params.body,
        channels,
    });
}
