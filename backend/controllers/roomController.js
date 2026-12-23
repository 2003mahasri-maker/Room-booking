const Room = require('../models/Room');
const { checkRoomAvailability, countBookedUnits } = require('../utils/availabilityChecker');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const fs = require('fs');

exports.getCategories = async (_req, res) => {
  res.json({
    success: true,
    categories: Room.ROOM_CATEGORIES,
  });
};

exports.getRooms = async (req, res, next) => {
  try {
    const {
      category,
      airConditioning,
      bedType,
      minPrice,
      maxPrice,
      guests,
      adults,
      children,
      rooms: requestedRooms,
      facilities,
      breakfast,
      checkIn,
      checkOut,
      status,
      sort,
      search,
      includeAll,
    } = req.query;

    const filter = {};
    if (!includeAll) {
      filter.status = 'available';
    } else if (status) {
      filter.status = status;
    }

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (airConditioning && airConditioning !== 'All') {
      filter.airConditioning = airConditioning;
    }
    if (bedType && bedType !== 'All') {
      filter.bedType = bedType;
    }
    if (breakfast === 'true') {
      filter.breakfastAvailable = true;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerNight = {};
      if (minPrice !== '' && minPrice !== undefined) filter.pricePerNight.$gte = Number(minPrice);
      if (maxPrice !== '' && maxPrice !== undefined) filter.pricePerNight.$lte = Number(maxPrice);
    }

    const numRooms = Math.max(1, Number(requestedRooms) || 1);
    const numAdults = Number(adults) || 0;
    const numChildren = Number(children) || 0;
    const totalGuestsParam = Number(guests) || numAdults + numChildren;

    if (numAdults > 0) {
      filter.maxAdults = { $gte: Math.ceil(numAdults / numRooms) };
    }
    if (numChildren > 0) {
      filter.maxChildren = { $gte: Math.ceil(numChildren / numRooms) };
    }
    if (totalGuestsParam > 0 && numAdults === 0) {
      filter.$expr = {
        $gte: [{ $add: ['$maxAdults', '$maxChildren'] }, Math.ceil(totalGuestsParam / numRooms)],
      };
    }

    if (facilities) {
      const list = Array.isArray(facilities)
        ? facilities
        : String(facilities)
            .split(',')
            .map((f) => f.trim())
            .filter(Boolean);
      if (list.length > 0) {
        filter.facilities = { $all: list };
      }
    }

    if (search) {
      const rx = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ roomName: rx }, { category: rx }, { description: rx }, { roomNumber: rx }];
    }

    let sortObj = { isRecommended: -1, pricePerNight: 1 };
    if (sort === 'price_asc') sortObj = { pricePerNight: 1 };
    else if (sort === 'price_desc') sortObj = { pricePerNight: -1 };
    else if (sort === 'popular') sortObj = { isPopular: -1, pricePerNight: -1 };
    else if (sort === 'recommended') sortObj = { isRecommended: -1, isPopular: -1, pricePerNight: 1 };

    let rooms = await Room.find(filter).sort(sortObj).lean();

    // If checkIn & checkOut are supplied, filter by live availability in MongoDB
    if (checkIn && checkOut) {
      const availableRooms = [];
      for (const room of rooms) {
        const booked = await countBookedUnits(room._id, checkIn, checkOut);
        const totalUnits = Math.max(1, Number(room.totalUnits) || 1);
        const availableUnits = Math.max(0, totalUnits - booked);
        if (availableUnits >= numRooms) {
          availableRooms.push({
            ...room,
            availableUnits,
            isAvailableForDates: true,
          });
        }
      }
      rooms = availableRooms;
    } else {
      rooms = rooms.map((r) => ({ ...r, availableUnits: Math.max(1, Number(r.totalUnits) || 1) }));
    }

    res.json({
      success: true,
      count: rooms.length,
      rooms,
    });
  } catch (err) {
    next(err);
  }
};

exports.getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }
    res.json({ success: true, room });
  } catch (err) {
    next(err);
  }
};

exports.checkSingleRoomAvailability = async (req, res, next) => {
  try {
    const { checkIn, checkOut, numberOfRooms = 1 } = req.query;
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }
    const result = await checkRoomAvailability(room, checkIn, checkOut, numberOfRooms);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

const handleUploadedImages = async (files) => {
  const urls = [];
  if (!files || !files.length) return urls;
  for (const file of files) {
    if (isCloudinaryConfigured()) {
      const uploaded = await cloudinary.uploader.upload(file.path, {
        folder: 'mahalakshmi/rooms',
      });
      urls.push(uploaded.secure_url);
      fs.unlink(file.path, () => {});
    } else {
      urls.push(`/uploads/${file.filename}`);
    }
  }
  return urls;
};

exports.createRoom = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.facilities === 'string') {
      try {
        body.facilities = JSON.parse(body.facilities);
      } catch {
        body.facilities = body.facilities
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }
    if (typeof body.images === 'string') {
      try {
        body.images = JSON.parse(body.images);
      } catch {
        body.images = body.images
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    const uploadedUrls = await handleUploadedImages(req.files);
    if (uploadedUrls.length > 0) {
      body.images = [...(Array.isArray(body.images) ? body.images : []), ...uploadedUrls];
    }

    const room = await Room.create(body);
    res.status(201).json({
      success: true,
      message: 'Room added successfully.',
      room,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }

    const body = { ...req.body };
    if (typeof body.facilities === 'string') {
      try {
        body.facilities = JSON.parse(body.facilities);
      } catch {
        body.facilities = body.facilities
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }
    if (typeof body.images === 'string') {
      try {
        body.images = JSON.parse(body.images);
      } catch {
        body.images = body.images
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    const uploadedUrls = await handleUploadedImages(req.files);
    if (uploadedUrls.length > 0) {
      const existing = Array.isArray(body.images) ? body.images : room.images;
      body.images = [...existing, ...uploadedUrls];
    }

    // Never allow overwriting lock fields via API
    delete body.reservationLock;
    delete body.reservationLockOwner;

    Object.assign(room, body);
    await room.save();

    res.json({
      success: true,
      message: 'Room updated successfully.',
      room,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }
    res.json({
      success: true,
      message: 'Room deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};
