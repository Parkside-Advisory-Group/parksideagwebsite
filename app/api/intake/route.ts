import { NextResponse } from "next/server";
import { contactEmail } from "../../../lib/content";
import { createIntakeRecord } from "../../../lib/agents/intake-agent";
import { sendIntakeNotification } from "../../../lib/email/send-intake-notification";
import { saveIntakeRecord } from "../../../lib/integrations/storage";
import {
  INTAKE_MAX_BYTES,
  type IntakeSubmission,
  intakeReceivedMessages,
  isSilentIntake,
  normalizeIntakeSubmission,
  readIntakeInterest,
  validateIntakeSubmission,
} from "../../../lib/schemas/intake.schema";

export async function POST(request: Request): Promise<NextResponse> {
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > INTAKE_MAX_BYTES) {
    return NextResponse.json({ errors: ["Intake is too large."] }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ errors: ["Intake must be sent as JSON."] }, { status: 400 });
  }

  const errors = validateIntakeSubmission(payload);
  if (errors.length > 0) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  const submission = normalizeIntakeSubmission(payload as IntakeSubmission);
  const receivedMessage = intakeReceivedMessages[readIntakeInterest(submission.interest)];
  if (isSilentIntake(payload as IntakeSubmission)) {
    return NextResponse.json({ message: receivedMessage });
  }

  try {
    const record = await createIntakeRecord(submission);
    const [storageResult, emailResult] = await Promise.all([
      saveIntakeRecord(record),
      sendIntakeNotification(record),
    ]);

    if (!storageResult.saved && !emailResult.sent) {
      console.error("intake delivery failed", {
        storageSaved: false,
        emailSent: false,
      });
      return NextResponse.json(
        {
          errors: [
            `We couldn't send this. Please email ${contactEmail} and we'll pick it up from there.`,
          ],
        },
        { status: 503 },
      );
    }

    return NextResponse.json({
      message: receivedMessage,
      correlationId: record.correlation_id,
    });
  } catch {
    return NextResponse.json(
      { errors: [`The intake could not be processed. Please try again or email ${contactEmail}.`] },
      { status: 500 },
    );
  }
}
