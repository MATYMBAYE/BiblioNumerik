const { HistoriqueLecture, Livre, User } = require('../models');

// GET /api/historique
exports.getAll = async (req, res, next) => {
  try {
    const userRole = req.user.role.nom_role;
    let whereClause = {};

    if (userRole === 'Lecteur') {
      whereClause.user_id = req.user.id;
    } else {
      if (req.query.user_id) {
        whereClause.user_id = req.query.user_id;
      }
    }

    const historique = await HistoriqueLecture.findAll({
      where: whereClause,
      include: [
        { model: Livre, as: 'livre' },
        { model: User, as: 'user', attributes: ['id', 'nom', 'prenom', 'email'] }
      ],
      order: [['date_lecture', 'DESC']]
    });

    return res.json(historique);
  } catch (error) {
    next(error);
  }
};
