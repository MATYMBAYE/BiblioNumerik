module.exports = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ message: 'Accès refusé. Rôle non spécifié.' });
    }

    const userRole = req.user.role.nom_role;

    if (allowedRoles.includes(userRole)) {
      return next();
    }

    return res.status(403).json({ message: `Accès refusé. Rôle requis : ${allowedRoles.join(' ou ')}` });
  };
};
