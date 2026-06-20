const { Reservation, Livre, User, Emprunt, Notification, HistoriqueLecture, sequelize } = require('../models');
const { Op } = require('sequelize');

// GET /api/reservations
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
      if (req.query.statut) {
        whereClause.statut = req.query.statut;
      }
    }

    const reservations = await Reservation.findAll({
      where: whereClause,
      include: [
        { model: Livre, as: 'livre' },
        { model: User, as: 'user', attributes: ['id', 'nom', 'prenom', 'email'] }
      ],
      order: [['date_reservation', 'ASC']]
    });

    return res.json(reservations);
  } catch (error) {
    next(error);
  }
};

// POST /api/reservations
exports.create = async (req, res, next) => {
  try {
    const { livre_id } = req.body;
    const userId = req.user.id;

    if (!livre_id) {
      return res.status(400).json({ message: 'L\'id du livre est requis.' });
    }

    const livre = await Livre.findByPk(livre_id);
    if (!livre) {
      return res.status(404).json({ message: 'Livre non trouvé.' });
    }

    // Rule: Reservation is ONLY allowed if the document is already borrowed/unavailable
    if (livre.disponible) {
      return res.status(400).json({ message: 'Ce livre est actuellement disponible. Empruntez-le directement au lieu de le réserver.' });
    }

    // Rule: Check if the user is currently borrowing the book
    const currentBorrow = await Emprunt.findOne({
      where: {
        livre_id: livre_id,
        user_id: userId,
        statut: { [Op.in]: ['en_cours', 'retard'] }
      }
    });
    if (currentBorrow) {
      return res.status(400).json({ message: 'Vous ne pouvez pas réserver un livre que vous empruntez déjà.' });
    }

    // Rule: Check if user already has an active reservation for this book
    const existingReservation = await Reservation.findOne({
      where: {
        livre_id: livre_id,
        user_id: userId,
        statut: 'en_attente'
      }
    });
    if (existingReservation) {
      return res.status(400).json({ message: 'Vous avez déjà une réservation en attente pour ce livre.' });
    }

    const newReservation = await Reservation.create({
      user_id: userId,
      livre_id: livre_id,
      date_reservation: new Date(),
      statut: 'en_attente'
    });

    const result = await Reservation.findByPk(newReservation.id, {
      include: [{ model: Livre, as: 'livre' }]
    });

    return res.status(201).json({
      message: 'Réservation enregistrée.',
      reservation: result
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/reservations/:id (Cancel)
exports.cancel = async (req, res, next) => {
  try {
    const reservation = await Reservation.findByPk(req.params.id);

    if (!reservation) {
      return res.status(404).json({ message: 'Réservation non trouvée.' });
    }

    // Check permissions (User who created it or Admin/Bibliothécaire)
    const userRole = req.user.role.nom_role;
    if (userRole === 'Lecteur' && reservation.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Vous n\'êtes pas autorisé à annuler cette réservation.' });
    }

    reservation.statut = 'annulee';
    await reservation.save();

    // Check if the book was on hold for this reservation, and if so, release it if there are no other reservations
    const livre = await Livre.findByPk(reservation.livre_id);
    if (livre) {
      const activeBorrow = await Emprunt.findOne({
        where: { livre_id: livre.id, statut: { [Op.in]: ['en_cours', 'retard'] } }
      });

      // If the book is not currently borrowed, check if there is another reservation in line
      if (!activeBorrow) {
        const nextRes = await Reservation.findOne({
          where: { livre_id: livre.id, statut: 'en_attente' },
          order: [['date_reservation', 'ASC']]
        });

        if (!nextRes) {
          livre.disponible = true;
          await livre.save();
        } else {
          // Notify the next in line
          await Notification.create({
            user_id: nextRes.user_id,
            message: `La réservation précédente pour "${livre.titre}" a été annulée. C'est maintenant à votre tour d'emprunter ce livre.`,
            lu: false
          });
        }
      }
    }

    return res.json({ message: 'Réservation annulée avec succès.', reservation });
  } catch (error) {
    next(error);
  }
};

// PUT /api/reservations/:id/valider (Librarian validates reservation -> converts to Emprunt)
exports.valider = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const reservation = await Reservation.findByPk(req.params.id, {
      include: [{ model: Livre, as: 'livre' }],
      transaction
    });

    if (!reservation) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Réservation non trouvée.' });
    }

    if (reservation.statut !== 'en_attente') {
      await transaction.rollback();
      return res.status(400).json({ message: `Cette réservation ne peut pas être validée (statut: ${reservation.statut}).` });
    }

    const livre = reservation.livre;

    // Check if the book is currently borrowed (can't validate if another active borrow exists)
    const activeBorrow = await Emprunt.findOne({
      where: {
        livre_id: livre.id,
        statut: { [Op.in]: ['en_cours', 'retard'] }
      },
      transaction
    });

    if (activeBorrow) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Impossible de valider car le livre est toujours emprunté par un autre lecteur.' });
    }

    // Check if there is someone prior in line
    const priorReservation = await Reservation.findOne({
      where: {
        livre_id: livre.id,
        statut: 'en_attente',
        date_reservation: { [Op.lt]: reservation.date_reservation }
      },
      transaction
    });

    if (priorReservation) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Une autre réservation plus ancienne est prioritaire pour ce livre.' });
    }

    // Update reservation status
    reservation.statut = 'validee';
    await reservation.save({ transaction });

    // Create Emprunt
    const dateEmprunt = new Date();
    const dateRetourPrevue = new Date();
    dateRetourPrevue.setDate(dateRetourPrevue.getDate() + 14);

    await Emprunt.create({
      user_id: reservation.user_id,
      livre_id: reservation.livre_id,
      date_emprunt: dateEmprunt,
      date_retour_prevue: dateRetourPrevue,
      statut: 'en_cours'
    }, { transaction });

    // Keep book unavailable
    livre.disponible = false;
    await livre.save({ transaction });

    // Create Reading History entry
    await HistoriqueLecture.create({
      user_id: reservation.user_id,
      livre_id: reservation.livre_id,
      date_lecture: dateEmprunt
    }, { transaction });

    // Notify the user
    await Notification.create({
      user_id: reservation.user_id,
      message: `Votre réservation pour le livre "${livre.titre}" a été validée par le bibliothécaire. Vous disposez maintenant de 14 jours pour le lire.`,
      lu: false
    }, { transaction });

    await transaction.commit();

    return res.json({ message: 'Réservation validée et emprunt créé.', reservation });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};
