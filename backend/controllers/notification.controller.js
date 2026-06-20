const { Notification } = require('../models');

// GET /api/notifications
exports.getAll = async (req, res, next) => {
  try {
    const notifications = await Notification.findAll({
      where: { user_id: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    return res.json(notifications);
  } catch (error) {
    next(error);
  }
};

// PUT /api/notifications/:id/lu
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification non trouvée.' });
    }

    notification.lu = true;
    await notification.save();

    return res.json({ message: 'Notification marquée comme lue.', notification });
  } catch (error) {
    next(error);
  }
};
