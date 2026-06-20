const { Category } = require('../models');

// GET /api/categories
exports.getAll = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      order: [['nom', 'ASC']]
    });
    return res.json(categories);
  } catch (error) {
    next(error);
  }
};

// POST /api/categories
exports.create = async (req, res, next) => {
  try {
    const { nom, description } = req.body;

    if (!nom) {
      return res.status(400).json({ message: 'Le nom de la catégorie est requis.' });
    }

    const newCategory = await Category.create({ nom, description });
    return res.status(201).json({
      message: 'Catégorie créée avec succès.',
      category: newCategory
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/categories/:id
exports.update = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Catégorie non trouvée.' });
    }

    const { nom, description } = req.body;

    if (nom !== undefined) category.nom = nom;
    if (description !== undefined) category.description = description;

    await category.save();

    return res.json({
      message: 'Catégorie mise à jour avec succès.',
      category
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/categories/:id
exports.delete = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Catégorie non trouvée.' });
    }

    // Optional: check if books are linked to this category
    // Let's allow deletion only if empty, or cascade? To avoid database error, let's forbid if there are books.
    const { Livre } = require('../models');
    const linkedBooksCount = await Livre.count({ where: { categorie_id: category.id } });
    if (linkedBooksCount > 0) {
      return res.status(400).json({ message: 'Impossible de supprimer cette catégorie car des livres y sont associés.' });
    }

    await category.destroy();
    return res.json({ message: 'Catégorie supprimée avec succès.' });
  } catch (error) {
    next(error);
  }
};
