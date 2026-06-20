const { Emprunt, Livre, User, Role, Reservation, Notification, HistoriqueLecture, sequelize } = require('../models');
const { Op } = require('sequelize');

// Utility helper to update overdue borrows
const checkAndUpdateOverdue = async () => {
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
};

// GET /api/emprunts
exports.getAll = async (req, res, next) => {
  try {
    await checkAndUpdateOverdue();

    const userRole = req.user.role.nom_role;
    let whereClause = {};

    // Readers can only see their own borrows
    if (userRole === 'Lecteur') {
      whereClause.user_id = req.user.id;
    } else {
      // Librarians and Admins can filter by user_id or status
      if (req.query.user_id) {
        whereClause.user_id = req.query.user_id;
      }
      if (req.query.statut) {
        whereClause.statut = req.query.statut;
      }
    }

    const emprunts = await Emprunt.findAll({
      where: whereClause,
      include: [
        { model: Livre, as: 'livre' },
        { model: User, as: 'user', attributes: ['id', 'nom', 'prenom', 'email'] }
      ],
      order: [['date_emprunt', 'DESC']]
    });

    return res.json(emprunts);
  } catch (error) {
    next(error);
  }
};

// POST /api/emprunts
exports.create = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { livre_id } = req.body;
    const userId = req.user.id;

    if (!livre_id) {
      await transaction.rollback();
      return res.status(400).json({ message: 'L\'id du livre est requis.' });
    }

    // 1. Check if the book exists
    const livre = await Livre.findByPk(livre_id, { transaction });
    if (!livre) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Livre non trouvé.' });
    }

    // 2. Check availability
    if (!livre.disponible) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Ce document n\'est pas disponible pour l\'emprunt.' });
    }

    // 3. Check if the user already has an active borrow for the SAME book
    const existingBorrow = await Emprunt.findOne({
      where: {
        user_id: userId,
        livre_id: livre_id,
        statut: { [Op.in]: ['en_cours', 'retard'] }
      },
      transaction
    });

    if (existingBorrow) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Vous empruntez déjà ce livre actuellement.' });
    }

    // 4. Create the borrow (duration: 14 days)
    const dateEmprunt = new Date();
    const dateRetourPrevue = new Date();
    dateRetourPrevue.setDate(dateRetourPrevue.getDate() + 14);

    const newEmprunt = await Emprunt.create({
      user_id: userId,
      livre_id: livre_id,
      date_emprunt: dateEmprunt,
      date_retour_prevue: dateRetourPrevue,
      statut: 'en_cours'
    }, { transaction });

    // 5. Update book availability
    livre.disponible = false;
    await livre.save({ transaction });

    // 6. Add to reading history
    await HistoriqueLecture.create({
      user_id: userId,
      livre_id: livre_id,
      date_lecture: dateEmprunt
    }, { transaction });

    await transaction.commit();

    const result = await Emprunt.findByPk(newEmprunt.id, {
      include: [{ model: Livre, as: 'livre' }]
    });

    return res.status(201).json({
      message: 'Emprunt enregistré avec succès.',
      emprunt: result
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// PUT /api/emprunts/:id/retour
exports.retourner = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const emprunt = await Emprunt.findByPk(req.params.id, {
      include: [{ model: Livre, as: 'livre' }],
      transaction
    });

    if (!emprunt) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Emprunt non trouvé.' });
    }

    if (emprunt.statut === 'retourne') {
      await transaction.rollback();
      return res.status(400).json({ message: 'Ce livre a déjà été retourné.' });
    }

    const dateRetour = new Date();
    emprunt.date_retour = dateRetour;
    emprunt.statut = 'retourne';
    await emprunt.save({ transaction });

    // Check if there are active reservations for this book
    const nextReservation = await Reservation.findOne({
      where: {
        livre_id: emprunt.livre_id,
        statut: 'en_attente'
      },
      order: [['date_reservation', 'ASC']],
      transaction
    });

    const livre = emprunt.livre;

    if (nextReservation) {
      // Keep book unavailable because it is now reserved/held for the next user in line
      livre.disponible = false;
      await livre.save({ transaction });

      // Notify the next user that the book is returned and their reservation is ready
      await Notification.create({
        user_id: nextReservation.user_id,
        message: `Le livre "${livre.titre}" que vous avez réservé est maintenant retourné. Le bibliothécaire va valider votre emprunt sous peu.`,
        lu: false
      }, { transaction });
    } else {
      // Make book available
      livre.disponible = true;
      await livre.save({ transaction });
    }

    await transaction.commit();

    // Calculate delay days
    const datePrevue = new Date(emprunt.date_retour_prevue);
    let retardJours = 0;
    if (dateRetour > datePrevue) {
      const diffTime = Math.abs(dateRetour - datePrevue);
      retardJours = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    return res.json({
      message: 'Livre retourné avec succès.',
      retard_jours: retardJours,
      emprunt
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};
