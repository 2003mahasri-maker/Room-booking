const fs = require('fs');
const Gallery = require('../models/Gallery');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

exports.getGallery = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.mediaType && req.query.mediaType !== 'All') {
      filter.mediaType = req.query.mediaType;
    }
    const items = await Gallery.find(filter).sort({ featured: -1, createdAt: -1 });
    res.json({ success: true, count: items.length, items });
  } catch (err) {
    next(err);
  }
};

exports.createGalleryItem = async (req, res, next) => {
  try {
    let mediaUrl = req.body.mediaUrl || '';
    let mediaType = req.body.mediaType || 'image';
    let publicId = '';

    if (req.file) {
      const isVideo = req.file.mimetype.startsWith('video/');
      mediaType = isVideo ? 'video' : 'image';

      if (isCloudinaryConfigured()) {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'mahalakshmi/gallery',
          resource_type: isVideo ? 'video' : 'image',
        });
        mediaUrl = result.secure_url;
        publicId = result.public_id;
        fs.unlink(req.file.path, () => {});
      } else {
        mediaUrl = `/uploads/${req.file.filename}`;
      }
    }

    if (!mediaUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file or provide a media URL.',
      });
    }

    const item = await Gallery.create({
      title: req.body.title || 'MAHALAKSHMI Gallery Item',
      description: req.body.description || '',
      mediaType,
      mediaUrl,
      publicId,
      category: req.body.category || 'Hotel Interior',
      featured: req.body.featured === 'true' || req.body.featured === true,
    });

    res.status(201).json({
      success: true,
      message: 'Media added to gallery successfully.',
      item,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteGalleryItem = async (req, res, next) => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Gallery item not found.' });
    }

    if (item.publicId && isCloudinaryConfigured()) {
      await cloudinary.uploader
        .destroy(item.publicId, { resource_type: item.mediaType === 'video' ? 'video' : 'image' })
        .catch(() => {});
    }

    await item.deleteOne();
    res.json({ success: true, message: 'Gallery item deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
