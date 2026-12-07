const express = require('express');
const { getGalleryImages, createGalleryImage, deleteGalleryImage } = require('../controllers/galleryController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

router.get('/', getGalleryImages); // Public website portfolio
router.post('/', requireAdminAuth, createGalleryImage); // Admin dashboard upload
router.delete('/:id', requireAdminAuth, deleteGalleryImage); // Admin dashboard removal

module.exports = router;
