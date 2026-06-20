const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { nom, prenom, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'L\'email et le mot de passe sont requis.' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
    }

    // Default to 'Lecteur' role (role_id = 3)
    const lecteurRole = await Role.findOne({ where: { nom_role: 'Lecteur' } });
    const roleId = lecteurRole ? lecteurRole.id : 3;

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const newUser = await User.create({
      nom,
      prenom,
      email,
      password: hashedPassword,
      role_id: roleId
    });

    // Generate token
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role_id: newUser.role_id },
      process.env.JWT_SECRET || 'mon_secret_jwt',
      { expiresIn: '24h' }
    );

    return res.status(201).json({
      message: 'Inscription réussie.',
      token,
      user: {
        id: newUser.id,
        nom: newUser.nom,
        prenom: newUser.prenom,
        email: newUser.email,
        role_id: newUser.role_id
      }
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'L\'email et le mot de passe sont requis.' });
    }

    const user = await User.findOne({
      where: { email },
      include: [{ model: Role, as: 'role' }]
    });

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ message: 'Identifiants incorrects.' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role_id: user.role_id },
      process.env.JWT_SECRET || 'mon_secret_jwt',
      { expiresIn: '24h' }
    );

    return res.json({
      message: 'Connexion réussie.',
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role_id: user.role_id,
        role: user.role.nom_role
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/profile
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Role, as: 'role' }]
    });
    return res.json(user);
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { nom, prenom, email, password } = req.body;
    const user = await User.findByPk(req.user.id);

    if (email && email !== user.email) {
      const emailExists = await User.findOne({ where: { email } });
      if (emailExists) {
        return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
      }
      user.email = email;
    }

    if (nom !== undefined) user.nom = nom;
    if (prenom !== undefined) user.prenom = prenom;

    if (password) {
      const salt = bcrypt.genSaltSync(10);
      user.password = bcrypt.hashSync(password, salt);
    }

    await user.save();

    const updatedUser = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Role, as: 'role' }]
    });

    return res.json({
      message: 'Profil mis à jour avec succès.',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};
