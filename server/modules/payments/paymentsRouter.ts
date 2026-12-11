import { Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env';
import { db } from '../../services/persistenceAdapter';
import {
  AuthenticatedRequest,
  recordAuditLog,
  requireAuth,
  requirePermission,
  validateBody,
} from '../../middleware/authMiddleware';
import {
  initiateStkPush,
  isDarajaConfigured,
  processDarajaCallback,
} from '../../services/mpesaService';

const router = Router();

const stkSchema = z.object({
  phoneNumber: z.string().min(9),
  amount: z.number().positive(),
  accountReference: z.string().min(1),
  studentId: z.string().optional(),
  studentName: z.string().optional(),
  invoiceId: z.string().optional(),
});

// Initiate Safaricom Daraja STK Push (creates Pending transaction; never marks paid on initiation!)
router.post('/mpesa-stk', requireAuth, validateBody(stkSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const result = await initiateStkPush({
      ...req.body,
      initiatedBy: req.authUser!.name,
    });
    await recordAuditLog(
      req,
      `Initiated M-Pesa STK Push KES ${req.body.amount} for ${req.body.accountReference} (${result.CheckoutRequestID})`,
      'M-Pesa Daraja'
    );
    return res.json(result);
  } catch (err: any) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Safaricom Daraja STK Callback Webhook (validates shared secret if configured + idempotency)
router.post('/mpesa-callback', async (req: AuthenticatedRequest, res) => {
  try {
    if (env.mpesa.callbackSecret) {
      const provided =
        req.headers['x-mpesa-signature'] ||
        req.headers['x-callback-secret'] ||
        req.query.secret;
      if (provided !== env.mpesa.callbackSecret) {
        return res.status(401).json({ ResultCode: 1, ResultDesc: 'Unauthorized callback signature' });
      }
    }

    const result = await processDarajaCallback(req.body);
    await recordAuditLog(
      req,
      `Processed Daraja callback for ${result.transaction.checkoutRequestId} (${result.transaction.status})`,
      'M-Pesa Daraja'
    );
    return res.json({ ResultCode: 0, ResultDesc: 'Accepted', ...result });
  } catch (err: any) {
    return res.status(400).json({ ResultCode: 1, ResultDesc: err.message });
  }
});

// Explicit Sandbox Callback Testing Endpoint (for non-production sandbox testing only)
router.post(
  '/mpesa-sandbox-confirm/:checkoutRequestId',
  requireAuth,
  requirePermission('finance', 'canApprove'),
  async (req: AuthenticatedRequest, res) => {
    if (env.isProd && isDarajaConfigured()) {
      return res.status(403).json({
        success: false,
        message: 'Sandbox callback simulation is disabled in live production mode.',
      });
    }
    try {
      const tx = await db.findOne('paymentTransactions', {
        checkoutRequestId: req.params.checkoutRequestId,
      });
      if (!tx) return res.status(404).json({ success: false, message: 'Pending STK request not found' });

      const outcome = req.body?.outcome || 'success';
      const simulatedCallback =
        outcome === 'success'
          ? {
              Body: {
                stkCallback: {
                  MerchantRequestID: tx.merchantRequestId,
                  CheckoutRequestID: tx.checkoutRequestId,
                  ResultCode: 0,
                  ResultDesc: 'The service request is processed successfully.',
                  CallbackMetadata: {
                    Item: [
                      { Name: 'Amount', Value: tx.amount },
                      {
                        Name: 'MpesaReceiptNumber',
                        Value: `QKS${Math.floor(1000000 + Math.random() * 8999999)}`,
                      },
                      { Name: 'PhoneNumber', Value: tx.phoneNumber },
                    ],
                  },
                },
              },
            }
          : {
              Body: {
                stkCallback: {
                  MerchantRequestID: tx.merchantRequestId,
                  CheckoutRequestID: tx.checkoutRequestId,
                  ResultCode: outcome === 'cancelled' ? 1032 : 1,
                  ResultDesc:
                    outcome === 'cancelled'
                      ? 'Request cancelled by user'
                      : 'Insufficient M-Pesa balance',
                },
              },
            };

      const result = await processDarajaCallback(simulatedCallback);
      await recordAuditLog(
        req,
        `Sandbox Daraja callback (${outcome}) processed for ${tx.checkoutRequestId}`,
        'M-Pesa Daraja'
      );
      return res.json({ success: true, ...result });
    } catch (err: any) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }
);

router.get('/transactions', requireAuth, async (req: AuthenticatedRequest, res) => {
  const result = await db.queryPaginated('paymentTransactions', {
    page: Number(req.query.page || 1),
    limit: Number(req.query.limit || 100),
    search: String(req.query.search || ''),
    searchFields: ['receiptNo', 'transactionRef', 'studentName', 'regNo', 'phoneNumber'],
  });
  const items =
    req.authUser?.role === 'Student'
      ? result.items.filter(
          (t) => t.regNo === req.authUser?.studentRegNo || t.studentId === req.authUser?.sub
        )
      : result.items;
  return res.json({
    success: true,
    darajaConfigured: isDarajaConfigured(),
    mpesaEnv: env.mpesa.env,
    transactions: items,
    total: items.length,
  });
});

export default router;
