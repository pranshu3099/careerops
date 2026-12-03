import { apiFetch } from "@/lib/api";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
let applicationsRequestPromise = null;
let applicationStatsRequestPromise = null;
let dueSoonFollowupsRequestPromise = null;
let upcomingFollowupsRequestPromise = null;
let followupsByUserRequestPromise = null;

const getResponseError = (payload, fallback) => {
  if (!payload) return fallback;
  return (
    payload?.message || payload?.error || payload?.data?.message || fallback
  );
};

export const createApplication = async (applicationData, resume) => {
  const userId = applicationData?.userId;

  if (!userId) {
    throw new Error("Missing userId for create application request");
  }

  const options = resume
    ? { body: resumeForm(resume, applicationData), signal: AbortSignal.timeout(60_000) }
    : {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(applicationData),
      };
  const response = await apiFetch(`${BACKEND_URL}/applications/create`, {
    method: "POST",
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(getResponseError(payload, "Failed to create application"));
  }

  if (!payload?.success) {
    throw new Error("Invalid create application response");
  }

  return {
    ...payload,
    data: {
      ...(payload?.data || {}),
    },
  };
};

const resumeForm = (file, fields = {}) => {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.append(name, value);
  form.append("resume", file);
  return form;
};

export const applicationResumeUrl = (applicationId) =>
  `${BACKEND_URL}/applications/${encodeURIComponent(applicationId)}/resume`;

export const attachApplicationResume = async (applicationId, file) => {
  const response = await apiFetch(applicationResumeUrl(applicationId), {
    method: "POST",
    body: resumeForm(file),
    signal: AbortSignal.timeout(60_000),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(getResponseError(result, "Failed to attach resume"));
  }
  return result;
};

export const validateResumeFile = (file) => {
  if (!file) return "";
  if (file.type !== "application/pdf") return "Choose a PDF file";
  if (file.size > 5 * 1024 * 1024) return "Resume must be 5 MB or smaller";
  return "";
};

const fetchApplications = async () => {
  const response = await apiFetch(`${BACKEND_URL}/applications`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(getResponseError(result, "Failed to get applications"));
  }

  if (Array.isArray(result)) {
    return result;
  }

  throw new Error("Invalid applications response");
};

export const getApplications = async () => {
  if (!applicationsRequestPromise) {
    applicationsRequestPromise = fetchApplications().finally(() => {
      applicationsRequestPromise = null;
    });
  }

  return applicationsRequestPromise;
};

const fetchApplicationStats = async () => {
  const response = await apiFetch(`${BACKEND_URL}/applications/stats`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      getResponseError(result, "Failed to get application stats"),
    );
  }

  if (result && typeof result === "object" && !Array.isArray(result)) {
    return result;
  }

  throw new Error("Invalid application stats response");
};

export const getApplicationStats = async () => {
  if (!applicationStatsRequestPromise) {
    applicationStatsRequestPromise = fetchApplicationStats().finally(() => {
      applicationStatsRequestPromise = null;
    });
  }

  return applicationStatsRequestPromise;
};

export const updateApplication = async (applicationId, applicationData) => {
  if (!applicationId) {
    throw new Error("Missing applicationId for update application request");
  }

  const response = await apiFetch(
    `${BACKEND_URL}/applications/update/${applicationId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(applicationData),
    },
  );
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(getResponseError(payload, "Failed to update application"));
  }

  if (payload?.success) {
    return payload;
  }

  throw new Error("Invalid update application response");
};

const fetchUpcomingFollowups = async () => {
  const response = await apiFetch(
    `${BACKEND_URL}/applications/upcoming-followups`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(getResponseError(result, "Failed to get followups"));
  }

  if (Array.isArray(result)) {
    return result;
  }

  throw new Error("Invalid followups response");
};

export const getUpcomingFollowups = async () => {
  if (!upcomingFollowupsRequestPromise) {
    upcomingFollowupsRequestPromise = fetchUpcomingFollowups().finally(() => {
      upcomingFollowupsRequestPromise = null;
    });
  }

  return upcomingFollowupsRequestPromise;
};

const fetchFollowupsByUser = async () => {
  const response = await apiFetch(`${BACKEND_URL}/followups`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(getResponseError(result, "Failed to get followups"));
  }

  if (Array.isArray(result)) {
    return result;
  }

  throw new Error("Invalid followups response");
};

export const getFollowupsByUser = async () => {
  if (!followupsByUserRequestPromise) {
    followupsByUserRequestPromise = fetchFollowupsByUser().finally(() => {
      followupsByUserRequestPromise = null;
    });
  }

  return followupsByUserRequestPromise;
};

const fetchDueSoonFollowups = async () => {
  const response = await apiFetch(`${BACKEND_URL}/followups/due-soon`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      getResponseError(result, "Failed to get due-soon followups"),
    );
  }

  if (Array.isArray(result)) {
    return result;
  }

  throw new Error("Invalid due-soon followups response");
};

export const getDueSoonFollowups = async () => {
  if (!dueSoonFollowupsRequestPromise) {
    dueSoonFollowupsRequestPromise = fetchDueSoonFollowups().finally(() => {
      dueSoonFollowupsRequestPromise = null;
    });
  }

  return dueSoonFollowupsRequestPromise;
};

export const updateApplicationStatus = async (applicationId, newStatus) => {
  const response = await apiFetch(
    `${BACKEND_URL}/applications/${applicationId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        status: newStatus,
      }),
    },
  );
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(getResponseError(result, "Failed to update status"));
  }

  if (result?.success === false) {
    throw new Error(getResponseError(result, "Failed to update status"));
  }

  if (result?.success && result?.data) {
    return result;
  }

  throw new Error("Invalid status update response");
};

export const deleteApplication = async (applicationId) => {
  const response = await apiFetch(
    `${BACKEND_URL}/applications/delete/${applicationId}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(getResponseError(result, "Failed to delete application"));
  }

  if (result?.success) {
    return result;
  }

  throw new Error("Invalid delete application response");
};
