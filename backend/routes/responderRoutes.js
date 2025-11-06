const express = require('express');
const router = express.Router();
const {
    getAllResponders,
    getResponderById,
    createResponder,
    updateResponder,
    deleteResponder
} = require('../controllers/responderController');

router.get('/', getAllResponders);
router.get('/:id', getResponderById);
router.post('/', createResponder);
router.put('/:id', updateResponder);
router.delete('/:id', deleteResponder);

module.exports = router;