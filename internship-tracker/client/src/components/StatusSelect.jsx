import { STATUSES } from "../constants/statuses.js";

export default function StatusSelect({ value, onChange, disabled = false, ariaLabel }) {
  return (
    <select
      className="status-select"
      value={value}
      disabled={disabled}
      aria-label={ariaLabel || "Change status"}
      onChange={(e) => onChange && onChange(e.target.value)}
    >
      {STATUSES.map((status) => (
        <option key={status} value={status}>
          {status}
        </option>
      ))}
    </select>
  );
}
