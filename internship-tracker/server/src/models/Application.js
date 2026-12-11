import mongoose from "mongoose";

// A job application record: company, role, status, dates, notes, etc.
// validation rules are listed per field below.
const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["Wishlist", "Applied", "Assessment", "Interview", "Offer", "Rejected"],
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    // Required. The name of the company the application is with.
    company: {
      type: String,
      required: [true, "Company is required"],
      trim: true,
      minlength: 1,
    },

    // Required. The job role/title applied for.
    role: {
      type: String,
      required: [true, "Role is required"],
      trim: true,
      minlength: 1,
    },

    // Optional URL of the job posting. Must be a valid absolute URL.
    jobLink: {
      type: String,
      trim: true,
      validate: {
        validator: function (v) {
          if (!v || v.length === 0) return true; // empty/undefined is allowed
          try {
            const url = new URL(v);
            return url.protocol === "http:" || url.protocol === "https:";
          } catch (_) {
            return false;
          }
        },
        message: (props) => `${props.value} is not a valid http/https URL`,
      },
    },

    // Optional location of the role (city, remote, etc.).
    location: {
      type: String,
      trim: true,
    },

    // Optional stipend amount; must be zero or greater.
    stipend: {
      type: Number,
      min: [0, "Stipend cannot be negative"],
    },

    // Application status. Defaults to Wishlist.
    status: {
      type: String,
      enum: [
        "Wishlist",
        "Applied",
        "Assessment",
        "Interview",
        "Offer",
        "Rejected",
      ],
      default: "Wishlist",
      required: true,
    },

    // Date the application was submitted.
    appliedDate: {
      type: Date,
    },

    // Application deadline, if any.
    deadline: {
      type: Date,
    },

    // Optional free-text notes, capped at 1000 characters.
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },

    // Audit trail of status changes.
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

export default mongoose.model("Application", applicationSchema);
