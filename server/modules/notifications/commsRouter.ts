import { Router } from 'express';
import { env } from '../../config/env';
import { db } from '../../services/persistenceAdapter';
import {
  AuthenticatedRequest,
  recordAuditLog,
  requireAuth,
  requirePermission,
} from '../../middleware/authMiddleware';

const router = Router();

function isSmsConfigured() {
  return Boolean(env.africasTalking.username && env.africasTalking.apiKey);
}

function isEmailConfigured() {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

router.get('/status', requireAuth, (_req, res) => {
  return res.json({
    success: true,
    smsConfigured: isSmsConfigured(),
    emailConfigured: isEmailConfigured(),
    smsEnv: env.africasTalking.env,
    senderId: env.africasTalking.senderId,
  });
});

router.get('/logs', requireAuth, requirePermission('crm-comm', 'canView'), async (_req, res) => {
  const logs = await db.list('messageLogs');
  return res.json({ success: true, logs });
});

router.post('/sms', requireAuth, requirePermission('crm-comm', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  try {
    const { recipientGroup, message, recipients } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ success: false, message: 'SMS message text is required' });
    }

    // Resolve recipient phone numbers from database when group is specified
    let phoneNumbers: string[] = Array.isArray(recipients) ? recipients : [];
    if (phoneNumbers.length === 0) {
      const students = await db.list('students');
      if (String(recipientGroup || '').toLowerCase().includes('outstanding')) {
        phoneNumbers = students
          .filter((s) => (s.feeBalance || 0) > 0 && (s.guardianPhone || s.phone))
          .map((s) => s.guardianPhone || s.phone);
      } else {
        phoneNumbers = students.filter((s) => s.phone).map((s) => s.phone);
      }
    }

    let status: 'Sent' | 'Queued' | 'Failed' | 'Unconfigured' = 'Unconfigured';
    let providerResponse = 'AT_USERNAME / AT_API_KEY not configured; message logged in delivery queue.';

    if (isSmsConfigured() && phoneNumbers.length > 0) {
      const endpoint =
        env.africasTalking.env === 'production'
          ? 'https://api.africasTalking.com/version1/messaging'
          : 'https://api.sandbox.africasTalking.com/version1/messaging';

      const form = new URLSearchParams({
        username: env.africasTalking.username,
        to: phoneNumbers.join(','),
        message: String(message),
        from: env.africasTalking.senderId,
      });

      const atRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
          apiKey: env.africasTalking.apiKey,
        },
        body: form.toString(),
      });

      const atBody = await atRes.text();
      if (atRes.ok) {
        status = 'Sent';
        providerResponse = atBody;
      } else {
        status = 'Failed';
        providerResponse = `Gateway error (${atRes.status}): ${atBody}`;
      }
    } else if (phoneNumbers.length === 0) {
      status = 'Queued';
      providerResponse = 'No matching recipient phone numbers found in registry.';
    }

    const log = await db.insert('messageLogs', {
      id: `msg-${Date.now()}`,
      channel: 'SMS',
      recipientGroup: recipientGroup || 'Custom Recipients',
      recipientsCount: phoneNumbers.length,
      body: String(message),
      provider: "Africa's Talking",
      status,
      providerResponse,
      sentBy: req.authUser!.name,
    });

    await recordAuditLog(req, `SMS broadcast (${status}) to ${phoneNumbers.length} recipients`, 'CRM & Communications');
    return res.status(201).json({ success: true, log });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/email', requireAuth, requirePermission('crm-comm', 'canEdit'), async (req: AuthenticatedRequest, res) => {
  const { recipientGroup, subject, body } = req.body || {};
  if (!subject || !body) {
    return res.status(400).json({ success: false, message: 'Email subject and body are required' });
  }
  const status: 'Queued' | 'Unconfigured' = isEmailConfigured() ? 'Queued' : 'Unconfigured';
  const log = await db.insert('messageLogs', {
    id: `msg-${Date.now()}`,
    channel: 'Email',
    recipientGroup: recipientGroup || 'All Students',
    recipientsCount: (await db.list('students')).length,
    subject,
    body,
    provider: 'SMTP',
    status,
    providerResponse: isEmailConfigured()
      ? `Queued for SMTP delivery via ${env.smtp.host}:${env.smtp.port}`
      : 'SMTP credentials not configured; email queued in institutional log.',
    sentBy: req.authUser!.name,
  });
  await recordAuditLog(req, `Email dispatch (${status}): ${subject}`, 'CRM & Communications');
  return res.status(201).json({ success: true, log });
});

export default router;
