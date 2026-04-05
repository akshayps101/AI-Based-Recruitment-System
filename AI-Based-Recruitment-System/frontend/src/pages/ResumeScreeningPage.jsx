import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";

import { recruitmentApi } from "../api/recruitmentApi";
import AnalysisPanel from "../components/resume/AnalysisPanel";
import DropzoneUploader from "../components/resume/DropzoneUploader";
import ResumePreview from "../components/resume/ResumePreview";

const initialCandidate = {
  name: "",
  email: "",
  phone: "",
  location: "",
  source: "Direct",
  years_experience: 0,
  skills: "",
  summary: "",
};

const buildCandidateProfile = (resume) => {
  const autoProfile = resume.auto_profile || {};

  return {
    ...initialCandidate,
    name: autoProfile.name || "",
    email: autoProfile.email || "",
    phone: autoProfile.phone || "",
    location: autoProfile.location || "",
    years_experience: autoProfile.years_experience ?? 0,
    skills: Array.isArray(autoProfile.skills) ? autoProfile.skills.join(", ") : "",
    summary: autoProfile.summary || "",
  };
};

const parseSkills = (value) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const sortAnalysisResults = (results) =>
  [...results].sort((left, right) => {
    if (right.match_score !== left.match_score) {
      return right.match_score - left.match_score;
    }

    return new Date(right.scored_at).getTime() - new Date(left.scored_at).getTime();
  });

function ResumeScreeningPage() {
  const [uploadedResumes, setUploadedResumes] = useState([]);
  const [activeResumeId, setActiveResumeId] = useState("");
  const [candidateProfiles, setCandidateProfiles] = useState({});
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [analysisResults, setAnalysisResults] = useState([]);
  const [activeAnalysisId, setActiveAnalysisId] = useState("");
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [loadingScore, setLoadingScore] = useState(false);
  const [error, setError] = useState("");
  const [autoFillNotice, setAutoFillNotice] = useState("");
  const [emailNotice, setEmailNotice] = useState("");
  const objectUrlsRef = useRef([]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await recruitmentApi.getJobs();
        setJobs(response);
        if (response[0]?.id) {
          setSelectedJobId(response[0].id);
        }
      } catch (requestError) {
        setError(requestError.message || "Unable to load job listings.");
      }
    };

    fetchJobs();
  }, []);

  const activeResumeEntry = useMemo(
    () => uploadedResumes.find((item) => item.resume.resume_id === activeResumeId) || null,
    [activeResumeId, uploadedResumes],
  );
  const activeResume = activeResumeEntry?.resume || null;
  const activeFileUrl = activeResumeEntry?.fileUrl || "";
  const uploadedFileNames = useMemo(
    () => uploadedResumes.map((item) => item.resume.filename),
    [uploadedResumes],
  );
  const candidateForm = useMemo(() => {
    if (!activeResume) {
      return initialCandidate;
    }

    return candidateProfiles[activeResume.resume_id] || buildCandidateProfile(activeResume);
  }, [activeResume, candidateProfiles]);
  const activeAnalysis = useMemo(() => {
    if (!analysisResults.length) {
      return null;
    }

    return analysisResults.find((result) => result.id === activeAnalysisId) || analysisResults[0];
  }, [activeAnalysisId, analysisResults]);
  const analysisByResumeId = useMemo(
    () =>
      analysisResults.reduce((lookup, result) => {
        lookup[result.resume_id] = result;
        return lookup;
      }, {}),
    [analysisResults],
  );
  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === selectedJobId) || null,
    [jobs, selectedJobId],
  );

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((fileUrl) => URL.revokeObjectURL(fileUrl));
    };
  }, []);

  const handleSelectFiles = async (selectedFiles) => {
    if (!selectedFiles?.length) {
      return;
    }

    setError("");
    setAutoFillNotice("");
    setEmailNotice("");
    setLoadingUpload(true);

    try {
      const response = await recruitmentApi.uploadResumes(selectedFiles);
      const resumes = response.resumes || [];
      const nextEntries = resumes.map((resume, index) => {
        const fileUrl = URL.createObjectURL(selectedFiles[index]);
        objectUrlsRef.current.push(fileUrl);
        return {
          resume,
          fileUrl,
        };
      });

      setUploadedResumes((current) => [...current, ...nextEntries]);
      setCandidateProfiles((current) => {
        const nextProfiles = { ...current };
        nextEntries.forEach(({ resume }) => {
          nextProfiles[resume.resume_id] = buildCandidateProfile(resume);
        });
        return nextProfiles;
      });

      const nextActiveResume = nextEntries[0]?.resume;
      if (nextActiveResume) {
        setActiveResumeId(nextActiveResume.resume_id);
        setAutoFillNotice(
          `Uploaded ${resumes.length} resume${resumes.length === 1 ? "" : "s"}. Candidate details were prepared from ${nextActiveResume.filename}; review each profile and analyze to compare scores together.`,
        );
      }
    } catch (requestError) {
      setError(requestError.message || "Resume upload failed.");
    } finally {
      setLoadingUpload(false);
    }
  };

  const handleSelectResume = (resumeId) => {
    const selectedResume = uploadedResumes.find((item) => item.resume.resume_id === resumeId)?.resume;
    if (!selectedResume) {
      return;
    }

    setActiveResumeId(resumeId);
    setEmailNotice("");
    setError("");
    setActiveAnalysisId(
      analysisByResumeId[resumeId]?.id || activeAnalysisId,
    );
    setAutoFillNotice(`Candidate details loaded for ${selectedResume.filename}. Changes are saved for this resume.`);
  };

  const handleCandidateChange = (event) => {
    const { name, value } = event.target;
    if (!activeResume?.resume_id) {
      return;
    }

    setCandidateProfiles((current) => ({
      ...current,
      [activeResume.resume_id]: {
        ...(current[activeResume.resume_id] || buildCandidateProfile(activeResume)),
        [name]: value,
      },
    }));
  };

  const canScore = useMemo(
    () => Boolean(activeResume?.resume_id && selectedJobId && !loadingScore),
    [activeResume, selectedJobId, loadingScore],
  );

  const handleAnalyze = async () => {
    if (!activeResume?.resume_id) {
      setError("Upload at least one resume before running AI scoring.");
      return;
    }

    if (!candidateForm.name || !candidateForm.email) {
      setError("Add both candidate name and email for the selected resume before scoring.");
      return;
    }

    setLoadingScore(true);
    setError("");
    setEmailNotice("");

    try {
      const candidate = await recruitmentApi.createCandidate({
        ...candidateForm,
        years_experience: Number(candidateForm.years_experience),
        skills: parseSkills(candidateForm.skills),
        resume_id: activeResume.resume_id,
      });

      const result = await recruitmentApi.evaluateCandidate({
        candidate_id: candidate.id,
        job_id: selectedJobId,
        resume_text: activeResume.extracted_text,
      });

      const resultWithMeta = {
        ...result,
        resume_id: activeResume.resume_id,
        filename: activeResume.filename,
        candidate_name: candidate.name,
        candidate_email: candidate.email,
        job_title: selectedJob?.title || "",
      };

      setAnalysisResults((current) => {
        const nextResults = sortAnalysisResults([
          ...current.filter((item) => item.resume_id !== activeResume.resume_id),
          resultWithMeta,
        ]);
        return nextResults;
      });
      setActiveAnalysisId(result.id);

      try {
        const emailResponse = await recruitmentApi.sendAnalysisEmail({ score_id: result.id });
        setEmailNotice(
          emailResponse.message ||
            `Analysis completed for ${candidate.name}. The combined score list has been updated.`,
        );
      } catch (mailError) {
        const mailDetail =
          mailError.response?.data?.detail ||
          "Analysis completed, but email was not sent. Check HR SMTP settings.";
        setEmailNotice(`${mailDetail} The combined score list was still updated.`);
      }
    } catch (requestError) {
      setError(requestError.message || "Failed to evaluate candidate.");
    } finally {
      setLoadingScore(false);
    }
  };

  return (
    <div className="space-y-6">
      {error ? (
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </p>
      ) : null}
      {autoFillNotice ? (
        <p className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          {autoFillNotice}
        </p>
      ) : null}
      {emailNotice ? (
        <p className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 p-3 text-sm text-cyan-300">
          {emailNotice}
        </p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1fr,1fr]">
        <div className="space-y-4">
          <DropzoneUploader
            fileNames={uploadedFileNames}
            onSelectFiles={handleSelectFiles}
            uploading={loadingUpload}
          />

          {uploadedResumes.length ? (
            <section className="glass-panel space-y-3 p-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Uploaded Resumes
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Select a resume to preview it, edit its saved candidate details, and compare scores.
                </p>
              </div>

              <div className="space-y-2">
                {uploadedResumes.map((item) => {
                  const isActive = item.resume.resume_id === activeResumeId;
                  const scoredResult = analysisByResumeId[item.resume.resume_id];
                  return (
                    <button
                      key={item.resume.resume_id}
                      type="button"
                      className={clsx(
                        "w-full rounded-xl border px-4 py-3 text-left transition",
                        isActive
                          ? "border-brand-400 bg-brand-500/10"
                          : "border-slate-300/80 bg-white/40 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-brand-400/70",
                      )}
                      onClick={() => handleSelectResume(item.resume.resume_id)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">
                            {item.resume.filename}
                          </p>
                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {item.resume.page_count} page{item.resume.page_count === 1 ? "" : "s"} |{" "}
                            {(item.resume.file_size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                        <span
                          className={clsx(
                            "rounded-full px-2.5 py-1 text-xs font-medium",
                            scoredResult
                              ? "bg-brand-500/15 text-brand-700 dark:text-brand-300"
                              : "bg-slate-200 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400",
                          )}
                        >
                          {scoredResult ? `${scoredResult.match_score}% scored` : "Not analyzed"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}

          <ResumePreview fileUrl={activeFileUrl} />
        </div>

        <div className="space-y-4">
          <section className="glass-panel space-y-4 p-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Candidate Intake
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Edit the selected resume's profile. Each uploaded resume keeps its own saved details.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Name</label>
                <input
                  className="field"
                  name="name"
                  value={candidateForm.name}
                  onChange={handleCandidateChange}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Email</label>
                <input
                  className="field"
                  type="email"
                  name="email"
                  value={candidateForm.email}
                  onChange={handleCandidateChange}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Phone</label>
                <input
                  className="field"
                  name="phone"
                  value={candidateForm.phone}
                  onChange={handleCandidateChange}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Location</label>
                <input
                  className="field"
                  name="location"
                  value={candidateForm.location}
                  onChange={handleCandidateChange}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Source</label>
                <select
                  className="field"
                  name="source"
                  value={candidateForm.source}
                  onChange={handleCandidateChange}
                >
                  <option>Direct</option>
                  <option>LinkedIn</option>
                  <option>Referral</option>
                  <option>Website</option>
                  <option>Agency</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">
                  Experience (years)
                </label>
                <input
                  className="field"
                  type="number"
                  min="0"
                  step="0.5"
                  name="years_experience"
                  value={candidateForm.years_experience}
                  onChange={handleCandidateChange}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">
                Skills (comma-separated)
              </label>
              <input
                className="field"
                name="skills"
                value={candidateForm.skills}
                onChange={handleCandidateChange}
                placeholder="Python, FastAPI, SQL"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Summary</label>
              <textarea
                className="field min-h-20"
                name="summary"
                value={candidateForm.summary}
                onChange={handleCandidateChange}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">Job role</label>
              <select
                className="field"
                value={selectedJobId}
                onChange={(event) => setSelectedJobId(event.target.value)}
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="primary-btn w-full"
              disabled={!canScore || loadingUpload}
              onClick={handleAnalyze}
            >
              {loadingUpload
                ? "Uploading Resumes..."
                : loadingScore
                  ? "Running AI Analysis..."
                  : "Analyze Candidate"}
            </button>
          </section>

          <AnalysisPanel
            activeResultId={activeAnalysis?.id || ""}
            onSelectResult={(result) => {
              setActiveAnalysisId(result.id);
              setActiveResumeId(result.resume_id);
            }}
            results={analysisResults}
            totalResumes={uploadedResumes.length}
          />
        </div>
      </div>
    </div>
  );
}

export default ResumeScreeningPage;
