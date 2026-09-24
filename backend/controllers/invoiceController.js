const Invoice = require('../models/Invoice');

// @desc    Create invoice
// @route   POST /api/invoices
// @access  Private
const createInvoice = async (req, res) => {
  try {
    const {
      supplier,
      material,
      amount,
      gstNumber,
      image,
      mode,
      contractorId,
      workerId,
      projectId,
      hiringRequestId,
      status,
    } = req.body;

    const invoice = await Invoice.create({
      userId: req.user._id,
      contractorId: contractorId || (req.user.role === 'contractor' || req.user.role === 'builder' ? req.user._id : null),
      workerId: workerId || (req.user.role === 'worker' ? req.user._id : null),
      projectId: projectId || '',
      hiringRequestId: hiringRequestId || null,
      status: status || 'pending',
      invoiceNumber: 'INV' + Date.now(),
      supplier: supplier || '',
      material: material || '',
      amount: amount || 0,
      gstNumber: gstNumber || '',
      image: image || '',
      mode: mode || 'manual',
      date: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Invoice created',
      invoice,
    });
  } catch (error) {
    console.error('CreateInvoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating invoice',
    });
  }
};

// @desc    Get user's invoices
// @route   GET /api/invoices
// @access  Private
const getInvoices = async (req, res) => {
  try {
    const { search } = req.query;

    let filter = { userId: req.user._id };

    const invoices = await Invoice.find(filter).sort({ createdAt: -1 });

    let results = invoices;
    if (search) {
      const q = search.toLowerCase();
      results = invoices.filter((inv) => {
        return (
          (inv.invoiceNumber && inv.invoiceNumber.toLowerCase().includes(q)) ||
          (inv.supplier && inv.supplier.toLowerCase().includes(q)) ||
          (inv.material && inv.material.toLowerCase().includes(q)) ||
          (inv.gstNumber && inv.gstNumber.toLowerCase().includes(q))
        );
      });
    }

    res.json({
      success: true,
      count: results.length,
      invoices: results,
    });
  } catch (error) {
    console.error('GetInvoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Get single invoice
// @route   GET /api/invoices/:id
// @access  Private
const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    // Check ownership
    if (invoice.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    res.json({
      success: true,
      invoice,
    });
  } catch (error) {
    console.error('GetInvoiceById error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Update invoice
// @route   PUT /api/invoices/:id
// @access  Private
const updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    // Check ownership
    if (invoice.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const { supplier, material, amount, gstNumber, image, status, projectId } = req.body;

    if (supplier !== undefined) invoice.supplier = supplier;
    if (material !== undefined) invoice.material = material;
    if (amount !== undefined) invoice.amount = amount;
    if (gstNumber !== undefined) invoice.gstNumber = gstNumber;
    if (image !== undefined) invoice.image = image;
    if (status !== undefined) invoice.status = status;
    if (projectId !== undefined) invoice.projectId = projectId;

    await invoice.save();

    res.json({
      success: true,
      message: 'Invoice updated',
      invoice,
    });
  } catch (error) {
    console.error('UpdateInvoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = { createInvoice, getInvoices, getInvoiceById, updateInvoice };
