import posthog from "posthog-js";

/**
 * Dedicated PostHog Logs emitter. Only records explicitly added here are exported.
 */
export const prototypeLogger = {
  candidateProfileSaved() {
    posthog.logger.info("candidate profile saved", {
      event: "candidate_profile_saved",
    });
  },
  applicationSubmitted(jobCategory: string | undefined) {
    posthog.logger.info("application submitted", {
      event: "application_submitted",
      job_category: jobCategory,
    });
  },
  jobPublished({
    isNew,
    jobCategory,
    remoteStatus,
  }: {
    isNew: boolean;
    jobCategory: string;
    remoteStatus: string;
  }) {
    posthog.logger.info("job published", {
      event: "job_published",
      is_new: isNew,
      job_category: jobCategory,
      remote_status: remoteStatus,
    });
  },
};
