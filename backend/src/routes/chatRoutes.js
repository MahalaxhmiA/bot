const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

router.post('/', chatController.handleChat);
router.post('/clear', chatController.clearConversation);
router.get('/models', chatController.getModels);

module.exports = router;
