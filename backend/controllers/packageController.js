const Package = require('../models/Package');

exports.getPackages = async (req, res, next) => {
  try {
    const filter = req.query.includeAll ? {} : { status: 'active' };
    const packages = await Package.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: packages.length, packages });
  } catch (err) {
    next(err);
  }
};

exports.getPackageById = async (req, res, next) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found.' });
    }
    res.json({ success: true, package: pkg });
  } catch (err) {
    next(err);
  }
};

exports.createPackage = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.facilities === 'string') {
      body.facilities = body.facilities
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);
    }
    const pkg = await Package.create(body);
    res.status(201).json({ success: true, message: 'Package created successfully.', package: pkg });
  } catch (err) {
    next(err);
  }
};

exports.updatePackage = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.facilities === 'string') {
      body.facilities = body.facilities
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);
    }
    const pkg = await Package.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    });
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found.' });
    }
    res.json({ success: true, message: 'Package updated successfully.', package: pkg });
  } catch (err) {
    next(err);
  }
};

exports.deletePackage = async (req, res, next) => {
  try {
    const pkg = await Package.findByIdAndDelete(req.params.id);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found.' });
    }
    res.json({ success: true, message: 'Package deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
