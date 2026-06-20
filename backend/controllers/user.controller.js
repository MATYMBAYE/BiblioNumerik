const { User, Role } = require('../models');

// GET /api/users
exports.getAll = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      include: [{ model: Role, as: 'role' }],
      order: [['nom', 'ASC']]
    });
    return res.json(users);
  } catch (error) {
    next(error);
  }
};

// GET /api/users/roles
exports.getRoles = async (req, res, next) => {
  try {
    const roles = await Role.findAll();
    return res.json(roles);
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/:id/role
exports.updateRole = async (req, res, next) => {
  try {
    const { role_id } = req.body;
    if (!role_id) {
      return res.status(400).json({ message: 'L\'id du rôle est requis.' });
    }

    const roleExists = await Role.findByPk(role_id);
    if (!roleExists) {
      return res.status(404).json({ message: 'Rôle non trouvé.' });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    // Prevent changing own role
    if (user.id === req.user.id) {
      return res.status(400).json({ message: 'Vous ne pouvez pas modifier votre propre rôle.' });
    }

    user.role_id = role_id;
    await user.save();

    const updatedUser = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Role, as: 'role' }]
    });

    return res.json({
      message: 'Rôle de l\'utilisateur mis à jour avec succès.',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/:id
exports.delete = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    if (user.id === req.user.id) {
      return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte.' });
    }

    await user.destroy();
    return res.json({ message: 'Utilisateur supprimé avec succès.' });
  } catch (error) {
    next(error);
  }
};
