const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');

router.post('/', deliveryController.createDeliveryNote);
router.get('/', deliveryController.getDeliveryNotes);
router.get('/:id', deliveryController.getDeliveryNoteById);
router.put('/:id', deliveryController.updateDeliveryNote);
router.delete('/:id', deliveryController.deleteDeliveryNote);

module.exports = router;
