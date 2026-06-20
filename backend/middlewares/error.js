module.exports = (err, req, res, next) => {
  console.error('Error Stack:', err.stack);

  const status = err.status || 500;
  const message = err.message || 'Une erreur interne du serveur est survenue.';

  return res.status(status).json({
    message,
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};
