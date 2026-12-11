import type { SerializedError } from "@reduxjs/toolkit"
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"

interface ApiErrorPayload {
  detail?: string | Array<{ msg?: string }>
  message?: string
}

export function getApiErrorMessage(
  error: FetchBaseQueryError | SerializedError | unknown,
  fallback = "تعذر الاتصال بالخادم. يرجى التأكد من تشغيل خادم FastAPI والمحاولة مرة أخرى."
): string {
  if (!error || typeof error !== "object") {
    return fallback
  }

  if ("status" in error) {
    const fetchErr = error as FetchBaseQueryError
    if (fetchErr.status === "FETCH_ERROR") {
      return "تعذر الوصول إلى خادم الذكاء الاصطناعي. تأكد من تشغيله على المنفذ المحدد."
    }
    if (fetchErr.status === "TIMEOUT_ERROR") {
      return "انتهت مهلة الاتصال بالخادم. يرجى المحاولة مرة أخرى."
    }
    if (fetchErr.data && typeof fetchErr.data === "object") {
      const payload = fetchErr.data as ApiErrorPayload
      if (typeof payload.detail === "string" && payload.detail.trim()) {
        return payload.detail
      }
      if (Array.isArray(payload.detail) && payload.detail[0]?.msg) {
        return payload.detail[0].msg
      }
      if (typeof payload.message === "string" && payload.message.trim()) {
        return payload.message
      }
    }
    if ("error" in fetchErr && typeof fetchErr.error === "string" && fetchErr.error.trim()) {
      return fetchErr.error
    }
  }

  if ("message" in error && typeof (error as SerializedError).message === "string") {
    return (error as SerializedError).message ?? fallback
  }

  return fallback
}
