const Settings = require('../models/Settings');
const { getOrCreateSettings } = require('../utils/priceCalculator');

exports.getSettings = async (_req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create(req.body);
    } else {
      const allowedFields = [
        'hotelName',
        'tagline',
        'logo',
        'contact',
        'secondaryPhone',
        'whatsapp',
        'email',
        'businessHours',
        'socialLinks',
        'address',
        'googleMapsUrl',
        'googleMapsEmbed',
        'googleReviewUrl',
        'taxConfiguration',
        'mealPricing',
        'defaultCheckInTime',
        'defaultCheckOutTime',
        'facilities',
        'policies',
      ];
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          settings[field] = req.body[field];
        }
      }
      await settings.save();
    }
    res.json({
      success: true,
      message: 'Hotel settings updated successfully.',
      settings,
    });
  } catch (err) {
    next(err);
  }
};
