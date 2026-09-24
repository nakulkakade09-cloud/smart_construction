const HiringRequest = require('../models/HiringRequest');
const Worker = require('../models/Worker');
const User = require('../models/User');

// @desc    Create hiring request (Contractor hires Worker)
// @route   POST /api/hiring
// @access  Private (contractor/builder)
const createHiringRequest = async (req, res) => {
  try {
    const {
      workerId,
      jobTitle,
      workDescription,
      workerType,
      location,
      startDate,
      endDate,
      duration,
      paymentType,
      fixedPrice,
      dailyRate,
      urgency,
      numWorkers,
      notes,
    } = req.body;

    if (!workerId) {
      return res.status(400).json({
        success: false,
        message: 'Worker ID is required',
      });
    }

    // Verify worker exists (accepting either User._id or Worker._id)
    let targetWorkerUserId = workerId;
    let workerUser = await User.findById(workerId);
    if (!workerUser || workerUser.role !== 'worker') {
      const workerDoc = await Worker.findById(workerId);
      if (workerDoc) {
        targetWorkerUserId = workerDoc.userId;
        workerUser = await User.findById(targetWorkerUserId);
      }
    }

    if (!workerUser || workerUser.role !== 'worker') {
      return res.status(404).json({
        success: false,
        message: 'Worker not found',
      });
    }

    // ContractorId comes from authenticated user (JWT), NOT from request body
    const contractorId = req.user._id;

    const hiringRequest = await HiringRequest.create({
      contractorId,
      workerId: targetWorkerUserId,
      projectId: req.body.projectId || '',
      jobTitle: jobTitle || '',
      workDescription: workDescription || '',
      workerType: workerType || '',
      location: location || '',
      startDate: startDate || null,
      endDate: endDate || null,
      duration: duration || 1,
      paymentType: paymentType || 'fixed',
      fixedPrice: fixedPrice || 0,
      dailyRate: dailyRate || 0,
      urgency: urgency || 'normal',
      numWorkers: numWorkers || 1,
      notes: notes || '',
      status: 'pending',
    });

    // Populate contractor and worker info for response
    const populated = await HiringRequest.findById(hiringRequest._id)
      .populate('contractorId', 'name email role')
      .populate('workerId', 'name email role');

    res.status(201).json({
      success: true,
      message: 'Hiring request created successfully',
      hiringRequest: populated,
    });
  } catch (error) {
    console.error('CreateHiringRequest error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating hiring request',
    });
  }
};

// @desc    Get contractor's hiring requests
// @route   GET /api/hiring/contractor/my-requests
// @access  Private (contractor/builder)
const getContractorHiringRequests = async (req, res) => {
  try {
    const { status } = req.query;

    let filter = { contractorId: req.user._id };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const requests = await HiringRequest.find(filter)
      .populate('workerId', 'name email role')
      .sort({ createdAt: -1 });

    // Enrich with worker profile data
    const enriched = [];
    for (const req of requests) {
      const workerProfile = await Worker.findOne({ userId: req.workerId._id });
      enriched.push({
        ...req.toObject(),
        workerProfile: workerProfile ? {
          skills: workerProfile.skills,
          experience: workerProfile.experience,
          location: workerProfile.location,
          rating: workerProfile.rating,
          profilePic: workerProfile.profilePic,
          prices: workerProfile.prices,
        } : null,
      });
    }

    res.json({
      success: true,
      count: enriched.length,
      requests: enriched,
    });
  } catch (error) {
    console.error('GetContractorHiringRequests error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Get worker's hiring requests (requests sent TO this worker)
// @route   GET /api/hiring/worker/my-requests
// @access  Private (worker)
const getWorkerHiringRequests = async (req, res) => {
  try {
    const { status } = req.query;

    let filter = { workerId: req.user._id };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const requests = await HiringRequest.find(filter)
      .populate('contractorId', 'name email role')
      .sort({ createdAt: -1 });

    // Enrich with contractor profile data
    const enriched = [];
    for (const r of requests) {
      const contractorProfile = await (require('../models/Contractor')).findOne({ userId: r.contractorId._id });
      enriched.push({
        ...r.toObject(),
        contractorProfile: contractorProfile ? {
          companyName: contractorProfile.companyName,
          location: contractorProfile.location,
          phone: contractorProfile.phone,
        } : null,
      });
    }

    res.json({
      success: true,
      count: enriched.length,
      requests: enriched,
    });
  } catch (error) {
    console.error('GetWorkerHiringRequests error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Accept hiring request (Worker accepts)
// @route   PATCH /api/hiring/:id/accept
// @access  Private (worker)
const acceptHiringRequest = async (req, res) => {
  try {
    const request = await HiringRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Hiring request not found',
      });
    }

    // Verify this request belongs to the logged-in worker
    if (request.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to accept this request',
      });
    }

    // Verify status is pending
    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot accept a request with status '${request.status}'`,
      });
    }

    request.status = 'accepted';
    request.updatedAt = Date.now();
    await request.save();

    const populated = await HiringRequest.findById(request._id)
      .populate('contractorId', 'name email role')
      .populate('workerId', 'name email role');

    res.json({
      success: true,
      message: 'Hiring request accepted',
      hiringRequest: populated,
    });
  } catch (error) {
    console.error('AcceptHiringRequest error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Reject hiring request (Worker rejects)
// @route   PATCH /api/hiring/:id/reject
// @access  Private (worker)
const rejectHiringRequest = async (req, res) => {
  try {
    const request = await HiringRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Hiring request not found',
      });
    }

    // Verify ownership
    if (request.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reject this request',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject a request with status '${request.status}'`,
      });
    }

    request.status = 'rejected';
    request.updatedAt = Date.now();
    await request.save();

    const populated = await HiringRequest.findById(request._id)
      .populate('contractorId', 'name email role')
      .populate('workerId', 'name email role');

    res.json({
      success: true,
      message: 'Hiring request rejected',
      hiringRequest: populated,
    });
  } catch (error) {
    console.error('RejectHiringRequest error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Cancel hiring request (Contractor cancels)
// @route   PATCH /api/hiring/:id/cancel
// @access  Private (contractor/builder)
const cancelHiringRequest = async (req, res) => {
  try {
    const request = await HiringRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Hiring request not found',
      });
    }

    // Verify this request was created by the logged-in contractor
    if (request.contractorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this request',
      });
    }

    if (request.status === 'completed' || request.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a request with status '${request.status}'`,
      });
    }

    request.status = 'cancelled';
    request.updatedAt = Date.now();
    await request.save();

    res.json({
      success: true,
      message: 'Hiring request cancelled',
      hiringRequest: request,
    });
  } catch (error) {
    console.error('CancelHiringRequest error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Complete hiring request
// @route   PATCH /api/hiring/:id/complete
// @access  Private
const completeHiringRequest = async (req, res) => {
  try {
    const request = await HiringRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Hiring request not found',
      });
    }

    // Only contractor who created it or the assigned worker can complete
    const isContractor = request.contractorId.toString() === req.user._id.toString();
    const isWorker = request.workerId.toString() === req.user._id.toString();

    if (!isContractor && !isWorker) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    if (request.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only accepted requests can be completed',
      });
    }

    request.status = 'completed';
    request.updatedAt = Date.now();
    await request.save();

    res.json({
      success: true,
      message: 'Hiring request completed',
      hiringRequest: request,
    });
  } catch (error) {
    console.error('CompleteHiringRequest error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = {
  createHiringRequest,
  getContractorHiringRequests,
  getWorkerHiringRequests,
  acceptHiringRequest,
  rejectHiringRequest,
  cancelHiringRequest,
  completeHiringRequest,
};
