const { Livre, User, Role, Emprunt } = require('../models');
const { Op } = require('sequelize');

// GET /api/dashboard
exports.getStats = async (req, res, next) => {
  try {
    // 1. Refresh overdue borrows status before counting
    const now = new Date();
    await Emprunt.update(
      { statut: 'retard' },
      {
        where: {
          statut: 'en_cours',
          date_retour_prevue: { [Op.lt]: now }
        }
      }
    );

    // 2. Count livres
    const livres_total = await Livre.count();
    const livres_disponibles = await Livre.count({ where: { disponible: true } });
    const livres_empruntes = livres_total - livres_disponibles;

    // 3. Count lecteurs
    const lecteurRole = await Role.findOne({ where: { nom_role: 'Lecteur' } });
    const lecteurRoleId = lecteurRole ? lecteurRole.id : 3;
    const lecteurs_total = await User.count({ where: { role_id: lecteurRoleId } });

    // 4. Count borrows
    const emprunts_en_cours = await Emprunt.count({ where: { statut: 'en_cours' } });
    const retards = await Emprunt.count({ where: { statut: 'retard' } });

    return res.json({
      livres_total,
      livres_disponibles,
      livres_empruntes,
      lecteurs_total,
      emprunts_en_cours,
      retards
    });
  } catch (error) {
    next(error);
  }
};
