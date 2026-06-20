const { Livre, Category } = require('../models');
const { Op } = require('sequelize');
const fs = require('fs');
const path = require('path');

// GET /api/livres
exports.getAll = async (req, res, next) => {
  try {
    const { category_id, search } = req.query;
    const whereClause = {};

    if (category_id) {
      whereClause.categorie_id = category_id;
    }

    if (search) {
      whereClause[Op.or] = [
        { titre: { [Op.like]: `%${search}%` } },
        { auteur: { [Op.like]: `%${search}%` } }
      ];
    }

    const livres = await Livre.findAll({
      where: whereClause,
      include: [{ model: Category, as: 'category' }],
      order: [['createdAt', 'DESC']]
    });

    return res.json(livres);
  } catch (error) {
    next(error);
  }
};

// GET /api/livres/:id
exports.getOne = async (req, res, next) => {
  try {
    const livre = await Livre.findByPk(req.params.id, {
      include: [{ model: Category, as: 'category' }]
    });

    if (!livre) {
      return res.status(404).json({ message: 'Livre non trouvé.' });
    }

    return res.json(livre);
  } catch (error) {
    next(error);
  }
};

// POST /api/livres
exports.create = async (req, res, next) => {
  try {
    const { categorie_id, titre, auteur, auteur_biographie, isbn, description, disponible } = req.body;

    if (!categorie_id || !titre || !auteur) {
      return res.status(400).json({ message: 'La catégorie, le titre et l\'auteur sont requis.' });
    }

    let couverture = null;
    let fichier_pdf = null;

    if (req.files) {
      if (req.files.couverture && req.files.couverture[0]) {
        couverture = req.files.couverture[0].filename;
      }
      if (req.files.fichier_pdf && req.files.fichier_pdf[0]) {
        fichier_pdf = req.files.fichier_pdf[0].filename;
      }
    }

    const newLivre = await Livre.create({
      categorie_id,
      titre,
      auteur,
      auteur_biographie,
      isbn,
      description,
      couverture,
      fichier_pdf,
      disponible: disponible !== undefined ? disponible : true
    });

    const createdLivre = await Livre.findByPk(newLivre.id, {
      include: [{ model: Category, as: 'category' }]
    });

    return res.status(201).json({
      message: 'Livre créé avec succès.',
      livre: createdLivre
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/livres/:id
exports.update = async (req, res, next) => {
  try {
    const livre = await Livre.findByPk(req.params.id);

    if (!livre) {
      return res.status(404).json({ message: 'Livre non trouvé.' });
    }

    const { categorie_id, titre, auteur, auteur_biographie, isbn, description, disponible } = req.body;

    if (categorie_id !== undefined) livre.categorie_id = categorie_id;
    if (titre !== undefined) livre.titre = titre;
    if (auteur !== undefined) livre.auteur = auteur;
    if (auteur_biographie !== undefined) livre.auteur_biographie = auteur_biographie;
    if (isbn !== undefined) livre.isbn = isbn;
    if (description !== undefined) livre.description = description;
    if (disponible !== undefined) livre.disponible = disponible;

    if (req.files) {
      // If new cover uploaded, delete the old cover file
      if (req.files.couverture && req.files.couverture[0]) {
        if (livre.couverture) {
          const oldPath = path.join(__dirname, '../uploads', livre.couverture);
          if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath);
          }
        }
        livre.couverture = req.files.couverture[0].filename;
      }

      // If new PDF uploaded, delete the old PDF file
      if (req.files.fichier_pdf && req.files.fichier_pdf[0]) {
        if (livre.fichier_pdf) {
          const oldPath = path.join(__dirname, '../uploads', livre.fichier_pdf);
          if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath);
          }
        }
        livre.fichier_pdf = req.files.fichier_pdf[0].filename;
      }
    }

    await livre.save();

    const updatedLivre = await Livre.findByPk(livre.id, {
      include: [{ model: Category, as: 'category' }]
    });

    return res.json({
      message: 'Livre mis à jour avec succès.',
      livre: updatedLivre
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/livres/:id
exports.delete = async (req, res, next) => {
  try {
    const livre = await Livre.findByPk(req.params.id);

    if (!livre) {
      return res.status(404).json({ message: 'Livre non trouvé.' });
    }

    // Delete associated physical files
    if (livre.couverture) {
      const coverPath = path.join(__dirname, '../uploads', livre.couverture);
      if (fs.existsSync(coverPath)) {
        fs.unlinkSync(coverPath);
      }
    }

    if (livre.fichier_pdf) {
      const pdfPath = path.join(__dirname, '../uploads', livre.fichier_pdf);
      if (fs.existsSync(pdfPath)) {
        fs.unlinkSync(pdfPath);
      }
    }

    await livre.destroy();

    return res.json({ message: 'Livre supprimé avec succès.' });
  } catch (error) {
    next(error);
  }
};
