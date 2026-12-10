import { Request, Response } from "express";
import mongoose from "mongoose";
import {
  ContactFormSubmission,
  CONTACT_FORM_SUBMISSION_STATUS,
  type ContactFormSubmissionStatus,
} from "../models/contact-form-submission/contact-form-submission.model";
import { Store } from "../models/store/store.model";
import { StoreCustomTheme } from "../models/store-custom-theme/store-custom-theme.model";
import { asyncErrorHandler, CustomError } from "../utils/error.utils";

function assertValidObjectId(value: string, label: string): void {
  if (!value || !mongoose.isValidObjectId(value)) {
    throw new CustomError(`Valid ${label} is required`, 400);
  }
}

function normalizeStatus(value: unknown): ContactFormSubmissionStatus {
  if (
    typeof value === "string" &&
    CONTACT_FORM_SUBMISSION_STATUS.includes(value as ContactFormSubmissionStatus)
  ) {
    return value as ContactFormSubmissionStatus;
  }
  throw new CustomError("Invalid submission status", 400);
}

const CANONICAL_KEYS = new Set([
  "name",
  "email",
  "phone",
  "message",
  "comment",
  "storeId",
  "source",
  "section",
  "page",
  "website",
  "t",
  "theme",
]);
const MIN_FILL_MS = 1500;
const EMAIL_RE = /^\S+@\S+\.\S+$/;

function trimFields(body: Record<string, unknown>) {
  return {
    name: typeof body.name === "string" ? body.name.trim() : "",
    email: typeof body.email === "string" ? body.email.trim().toLowerCase() : "",
    phone: typeof body.phone === "string" ? body.phone.trim() : "",
    message:
      typeof body.message === "string"
        ? body.message.trim()
        : typeof body.comment === "string"
          ? body.comment.trim()
          : "",
  };
}

/** Collect non-canonical fields the visitor filled (arbitrary AI-generated inputs). */
function collectExtra(body: Record<string, unknown>): Record<string, string> {
  const extra: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(body)) {
    if (CANONICAL_KEYS.has(k) || count >= 30) continue;
    const val = typeof v === "string" ? v.trim() : String(v ?? "");
    if (!val || val.length > 500) continue;
    extra[k.slice(0, 60)] = val;
    count += 1;
  }
  return extra;
}

/** Best-effort forward into the wabapanel lead pipeline (Forms/CRM/owner email). */
function forwardToWebpanel(
  storeId: string,
  fields: Record<string, string>,
  meta: { section: string; page: string; theme: string; t: unknown }
): void {
  const base = (process.env.WEBPANEL_API_URL || "http://127.0.0.1:5001").replace(/\/$/, "");
  fetch(`${base}/api/storefront/${storeId}/ai-form-submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fields,
      section: meta.section,
      page: meta.page,
      theme: meta.theme,
      t: meta.t,
    }),
  }).catch(() => {
    /* webpanel pipeline is opportunistic — inbox row is already saved */
  });
}

/** Admin: list contact form submissions for a store (optional status filter). */
export const getContactFormSubmissionsByStoreId = asyncErrorHandler(
  async (req: Request, res: Response) => {
    const { storeId } = req.params;
    const { status } = req.query as Record<string, string>;

    assertValidObjectId(storeId, "storeId");

    const store = await Store.findById(storeId).select("_id").lean();
    if (!store) {
      throw new CustomError("Store not found", 404);
    }

    const filter: Record<string, unknown> = { storeId };
    if (status?.trim()) {
      filter.status = normalizeStatus(status);
    }

    const submissions = await ContactFormSubmission.find(filter).sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      data: submissions,
      count: submissions.length,
    });
  }
);

/** Storefront: visitor submits a contact form message. */
export const createStorefrontContactFormSubmission = asyncErrorHandler(
  async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const { storeId } = body as { storeId?: string };

    assertValidObjectId(String(storeId ?? ""), "storeId");

    /* Spam guards — honeypot must stay empty, humans need ≥1.5s to fill a form. */
    if (typeof body.website === "string" && body.website.trim()) {
      res.status(201).json({ success: true, message: "Message sent successfully", data: null });
      return;
    }
    const elapsed = Number(body.t);
    if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < MIN_FILL_MS) {
      throw new CustomError("Submission rejected", 400);
    }

    const { name, email, phone, message } = trimFields(body);
    const extra = collectExtra(body);

    if (!name && !email && !phone && !message && !Object.keys(extra).length) {
      throw new CustomError("Please fill at least one field", 400);
    }
    if (email && !EMAIL_RE.test(email)) {
      throw new CustomError("Please provide a valid email address", 400);
    }

    /* Fold extra fields into the message so they remain visible in the inbox. */
    const extraLines = Object.entries(extra).map(([k, v]) => `${k}: ${v}`);
    const fullMessage = [message, ...extraLines].filter(Boolean).join("\n").slice(0, 5000);

    /* Storefront storeId may be a codiic store OR a wabapanel-originated store
       (AI themes are mirrored into storecustomthemes keyed by the wabapanel id). */
    const store = await Store.findById(storeId).select("_id").lean();
    if (!store) {
      const mirrored = await StoreCustomTheme.exists({ storeId });
      if (!mirrored) {
        throw new CustomError("Store not found", 404);
      }
    }

    const submission = await ContactFormSubmission.create({
      storeId,
      name,
      email: email || undefined,
      phone: phone || undefined,
      message: fullMessage,
      source: typeof body.source === "string" ? body.source.slice(0, 60) : undefined,
      section: typeof body.section === "string" ? body.section.slice(0, 80) : undefined,
      page: typeof body.page === "string" ? body.page.slice(0, 200) : undefined,
      extra: Object.keys(extra).length ? extra : undefined,
      status: "pending",
    });

    forwardToWebpanel(
      String(storeId),
      {
        ...(name ? { name } : {}),
        ...(email ? { email } : {}),
        ...(phone ? { phone } : {}),
        ...(message ? { message } : {}),
        ...extra,
      },
      {
        section: typeof body.section === "string" ? body.section : "",
        page: typeof body.page === "string" ? body.page : "",
        theme: typeof body.theme === "string" ? body.theme : "",
        t: body.t,
      }
    );

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: {
        _id: submission._id,
        name: submission.name,
        status: submission.status,
        createdAt: submission.createdAt,
      },
    });
  }
);
