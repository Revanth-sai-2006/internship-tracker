import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client.js";
import Spinner from "../components/Spinner.jsx";
import ErrorState from "../components/ErrorState.jsx";

const EMPTY_FORM = {
  company: "",
  role: "",
  jobLink: "",
  location: "",
  stipend: "",
  appliedDate: "",
  deadline: "",
  notes: "",
};

// "YYYY-MM-DD" for <input type="date">, or "" if the value is empty/invalid.
function toDateInputValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Client-side validation mirroring the API rules. Returns { field: message }.
function validateForm(values) {
  const errors = {};

  if (!values.company.trim()) errors.company = "Company is required";
  if (!values.role.trim()) errors.role = "Role is required";

  if (values.jobLink.trim()) {
    try {
      const url = new URL(values.jobLink.trim());
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        errors.jobLink = "Job link must be a valid http/https URL";
      }
    } catch {
      errors.jobLink = "Job link must be a valid http/https URL";
    }
  }

  if (values.stipend !== "" && values.stipend !== null && values.stipend !== undefined) {
    const amount = Number(values.stipend);
    if (Number.isNaN(amount)) {
      errors.stipend = "Stipend must be a number";
    } else if (amount < 0) {
      errors.stipend = "Stipend cannot be negative";
    }
  }

  if (values.notes.length > 1000) {
    errors.notes = "Notes cannot exceed 1000 characters";
  }

  return errors;
}

// Build the request payload: trimmed strings, stipend as a number, empty
// optional fields omitted, and never a status (PUT ignores it server-side;
// status only changes via PATCH /:id/status).
function buildPayload(values) {
  const payload = {
    company: values.company.trim(),
    role: values.role.trim(),
  };
  if (values.jobLink.trim()) payload.jobLink = values.jobLink.trim();
  if (values.location.trim()) payload.location = values.location.trim();
  if (values.stipend !== "" && values.stipend !== null && values.stipend !== undefined) {
    payload.stipend = Number(values.stipend);
  }
  if (values.appliedDate) payload.appliedDate = values.appliedDate;
  if (values.deadline) payload.deadline = values.deadline;
  if (values.notes.trim()) payload.notes = values.notes.trim();
  return payload;
}

// Map API validation details to { field: message }. express-validator
// details look like { path, msg }; Mongoose details look like { field, message }.
function mapApiErrors(details) {
  const mapped = {};
  if (!Array.isArray(details)) return mapped;
  for (const detail of details) {
    const field = detail.path || detail.field;
    const message = detail.msg || detail.message;
    if (field && message && !mapped[field]) mapped[field] = message;
  }
  return mapped;
}

// Shared add/edit form. Add mode (/applications/new): starts blank, POSTs on
// submit. Edit mode (/applications/:id/edit): GET /applications/:id to
// prefill, PUTs on submit. API validation details are shown under each field.
export default function ApplicationFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadApplication = useCallback(async () => {
    if (!isEdit) return;
    setLoading(true);
    setLoadError(null);
    try {
      const res = await api.get(`/applications/${id}`);
      const app = res.data;
      setValues({
        company: app.company || "",
        role: app.role || "",
        jobLink: app.jobLink || "",
        location: app.location || "",
        stipend: app.stipend ?? "",
        appliedDate: toDateInputValue(app.appliedDate),
        deadline: toDateInputValue(app.deadline),
        notes: app.notes || "",
      });
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, isEdit]);

  useEffect(() => {
    loadApplication();
  }, [loadApplication]);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const clientErrors = validateForm(values);
    setFieldErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    const payload = buildPayload(values);
    setSaving(true);
    setFormError(null);
    try {
      if (isEdit) {
        await api.put(`/applications/${id}`, payload);
      } else {
        await api.post("/applications", payload);
      }
      navigate("/applications");
    } catch (err) {
      setFormError(err.message);
      setFieldErrors((prev) => ({ ...prev, ...mapApiErrors(err.details) }));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner />;
  if (loadError) return <ErrorState message={loadError} onRetry={loadApplication} />;

  const fieldClass = (name) =>
    fieldErrors[name] ? "field mb-0" : "field";

  const renderFieldError = (name) =>
    fieldErrors[name] ? <span className="field-error">{fieldErrors[name]}</span> : null;

  const inputClass = (name) => (fieldErrors[name] ? "invalid" : undefined);

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? "Edit application" : "Add application"}</h1>
      </div>

      <div className="form-card">
        {formError && (
          <div className="form-error" role="alert">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className={fieldClass("company")}>
              <label htmlFor="company">Company *</label>
              <input
                id="company"
                name="company"
                type="text"
                value={values.company}
                onChange={handleChange}
                className={inputClass("company")}
                autoComplete="organization"
              />
              {renderFieldError("company")}
            </div>

            <div className={fieldClass("role")}>
              <label htmlFor="role">Role *</label>
              <input
                id="role"
                name="role"
                type="text"
                value={values.role}
                onChange={handleChange}
                className={inputClass("role")}
              />
              {renderFieldError("role")}
            </div>

            <div className={`${fieldClass("jobLink")} field-full`}>
              <label htmlFor="jobLink">Job link</label>
              <input
                id="jobLink"
                name="jobLink"
                type="url"
                placeholder="https://…"
                value={values.jobLink}
                onChange={handleChange}
                className={inputClass("jobLink")}
              />
              {renderFieldError("jobLink")}
            </div>

            <div className={fieldClass("location")}>
              <label htmlFor="location">Location</label>
              <input
                id="location"
                name="location"
                type="text"
                placeholder="City or Remote"
                value={values.location}
                onChange={handleChange}
              />
            </div>

            <div className={fieldClass("stipend")}>
              <label htmlFor="stipend">Stipend</label>
              <input
                id="stipend"
                name="stipend"
                type="number"
                min="0"
                step="any"
                value={values.stipend}
                onChange={handleChange}
                className={inputClass("stipend")}
              />
              {renderFieldError("stipend")}
            </div>

            <div className={fieldClass("appliedDate")}>
              <label htmlFor="appliedDate">Applied date</label>
              <input
                id="appliedDate"
                name="appliedDate"
                type="date"
                value={values.appliedDate}
                onChange={handleChange}
              />
            </div>

            <div className={fieldClass("deadline")}>
              <label htmlFor="deadline">Deadline</label>
              <input
                id="deadline"
                name="deadline"
                type="date"
                value={values.deadline}
                onChange={handleChange}
              />
            </div>

            <div className={`${fieldClass("notes")} field-full`}>
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                name="notes"
                maxLength={1100}
                value={values.notes}
                onChange={handleChange}
                className={inputClass("notes")}
              />
              <div className="char-count">{values.notes.length} / 1000</div>
              {renderFieldError("notes")}
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : isEdit ? "Save changes" : "Add application"}
            </button>
            <Link to="/applications" className="btn">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}
