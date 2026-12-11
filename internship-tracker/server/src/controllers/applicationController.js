import Application from "../models/Application.js";

// Helper to escape special regex characters so user input is treated literally
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---------- GET /api/applications ----------
export async function getApplications(req, res, next) {
  try {
    const { status, search, sort } = req.query;

    // build filter object
    let filter = {};
    if (status) {
      filter.status = status;
    }
    if (search) {
      // Escape special regex characters in search so input like "c++" or ".*"
      // can't break the query; treat it as literal text.
      filter.$or = [
        { company: { $regex: new RegExp(escapeRegExp(search)), $options: "i" } },
        { role: { $regex: new RegExp(escapeRegExp(search)), $options: "i" } },
      ];
    }

    // determine sort
    let sortOption = {};
    if (sort === "deadline") {
      sortOption = { deadline: 1 };
    } else if (sort === "-createdAt") {
      sortOption = { createdAt: -1 };
    } else {
      // default sort by createdAt descending
      sortOption = { createdAt: -1 };
    }

    const applications = await Application.find(filter).sort(sortOption);
    res.json(applications);
  } catch (err) {
    next(err);
  }
}

// ---------- GET /api/applications/:id ----------
export async function getApplicationById(req, res, next) {
  try {
    const { id } = req.params;
    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    res.json(application);
  } catch (err) {
    next(err);
  }
}

// ---------- POST /api/applications ----------
export async function createApplication(req, res, next) {
  try {
    // req.body already validated by middleware
    const { company, role, jobLink, location, stipend, status, appliedDate, deadline, notes } = req.body;

    // default status to Wishlist if not provided
    const appStatus = status || "Wishlist";

    // on create, add the first statusHistory entry for the initial status
    const statusHistoryEntry = {
      status: appStatus,
      changedAt: new Date(),
    };

    const application = new Application({
      company,
      role,
      jobLink,
      location,
      stipend,
      status: appStatus,
      appliedDate,
      deadline,
      notes,
      statusHistory: [statusHistoryEntry],
    });

    const created = await application.save();
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

// ---------- PUT /api/applications/:id ----------
export async function updateApplication(req, res, next) {
  try {
    const { id } = req.params;
    // expected full replace of mutable fields (excluding _id and statusHistory)
    const payload = { ...req.body };
    delete payload.statusHistory; // status only changes via PATCH /:id/status
    delete payload.status;
    delete payload._id;

    const application = await Application.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    res.json(application);
  } catch (err) {
    next(err);
  }
}

// ---------- DELETE /api/applications/:id ----------
export async function deleteApplication(req, res, next) {
  try {
    const { id } = req.params;
    const application = await Application.findByIdAndDelete(id);
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    res.json({ message: "Application deleted" });
  } catch (err) {
    next(err);
  }
}

// ---------- PATCH /api/applications/:id/status ----------
export async function patchApplicationStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // validate status value (route middleware also checks, but double-guard)
    const VALID_STATUSES = ["Wishlist", "Applied", "Assessment", "Interview", "Offer", "Rejected"];
    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }

    // push the new status into statusHistory and update the main status field
    application.status = status;
    application.statusHistory.push({
      status,
      changedAt: new Date(),
    });

    await application.save();

    res.json(application);
  } catch (err) {
    next(err);
  }
}

// ---------- GET /api/applications/stats ----------
export async function getApplicationStats(req, res, next) {
  try {
    // count per status
    const statusCounts = await Application.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const countsMap = {};
    statusCounts.forEach((item) => {
      countsMap[item._id] = item.count;
    });

    // applications with a deadline in the next 7 days (from now)
    const now = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const upcomingApplications = await Application.find({
      deadline: { $gte: now, $lte: sevenDaysFromNow },
    }).sort({ deadline: 1 }); // sort by deadline ascending

    const upcomingCount = upcomingApplications.length;

    // Return both the count and the list of applications
    res.json({
      statusCounts: countsMap,
      upcomingDeadlines7Days: upcomingCount,
      upcomingApplications: upcomingApplications.map((app) => ({
        company: app.company,
        role: app.role,
        deadline: app.deadline,
      })),
    });
  } catch (err) {
    next(err);
  }
}