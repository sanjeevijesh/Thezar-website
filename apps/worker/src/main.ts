import dotenv from 'dotenv';
dotenv.config();

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://mock.supabase.co';
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY || 'mock-secret';
const POLL_INTERVAL_MS = parseInt(process.env.WORKER_POLL_INTERVAL_MS || '3000', 10);
const NOTIFICATION_MODE = process.env.NOTIFICATION_PROVIDER_MODE || 'SANDBOX';

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

let isRunning = true;

async function processNotificationJob(job: any) {
  console.log(`[Worker] Processing Job ${job.id} | Channel: ${job.channel} | Recipient: ${job.recipient}`);

  if (NOTIFICATION_MODE === 'SANDBOX') {
    // Simulated delivery in sandbox mode
    console.log(`[Worker - Sandbox Dispatch] Template: ${job.template_code}`);
    console.log(`[Worker - Payload]:`, JSON.stringify(job.payload));
  } else {
    // Production integration with Twilio, Meta WhatsApp Cloud API, or SendGrid
    // Pluggable provider adapter
  }

  // Update job status to SENT
  try {
    await supabase
      .from('notification_jobs')
      .update({
        status: 'SENT',
        processed_at: new Date().toISOString(),
      })
      .eq('id', job.id);
  } catch {
    // Ignored in offline mock mode
  }
}

async function runWorkerLoop() {
  console.log(`=======================================================`);
  console.log(`⚙️  THEZAR BACKGROUND WORKER STARTED`);
  console.log(`⏱️  Polling Interval: ${POLL_INTERVAL_MS}ms`);
  console.log(`📬 Mode: ${NOTIFICATION_MODE}`);
  console.log(`=======================================================`);

  while (isRunning) {
    try {
      // Query pending notification jobs
      const { data: pendingJobs, error } = await supabase
        .from('notification_jobs')
        .select('*')
        .eq('status', 'PENDING')
        .lte('scheduled_for', new Date().toISOString())
        .limit(10);

      if (!error && pendingJobs && pendingJobs.length > 0) {
        console.log(`[Worker] Found ${pendingJobs.length} pending jobs.`);
        for (const job of pendingJobs) {
          await processNotificationJob(job);
        }
      }
    } catch {
      // Keep worker alive despite temporary connection issues
    }

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
}

// Graceful termination
process.on('SIGTERM', () => {
  console.log('[Worker] SIGTERM received. Shutting down worker loop...');
  isRunning = false;
  setTimeout(() => process.exit(0), 1000);
});

process.on('SIGINT', () => {
  console.log('[Worker] SIGINT received. Shutting down worker loop...');
  isRunning = false;
  setTimeout(() => process.exit(0), 1000);
});

runWorkerLoop();

