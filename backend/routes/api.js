const express = require('express');
const router = express.Router();

// Middlewares
const authMiddleware = require('../middlewares/auth');
const roleMiddleware = require('../middlewares/role');
const upload = require('../middlewares/upload');

// Controllers
const authController = require('../controllers/auth.controller');
const userController = require('../controllers/user.controller');
const livreController = require('../controllers/livre.controller');
const categoryController = require('../controllers/category.controller');
const empruntController = require('../controllers/emprunt.controller');
const reservationController = require('../controllers/reservation.controller');
const historiqueController = require('../controllers/historique.controller');
const notificationController = require('../controllers/notification.controller');
const dashboardController = require('../controllers/dashboard.controller');

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/profile', authMiddleware, authController.getProfile);
router.put('/auth/profile', authMiddleware, authController.updateProfile);

// ==========================================
// 2. USER MANAGEMENT ROUTES (Admin Only)
// ==========================================
router.get('/users', authMiddleware, roleMiddleware(['Administrateur']), userController.getAll);
router.get('/users/roles', authMiddleware, roleMiddleware(['Administrateur']), userController.getRoles);
router.put('/users/:id/role', authMiddleware, roleMiddleware(['Administrateur']), userController.updateRole);
router.delete('/users/:id', authMiddleware, roleMiddleware(['Administrateur']), userController.delete);

// ==========================================
// 3. BOOKS (LIVRES) ROUTES
// ==========================================
router.get('/livres', livreController.getAll);
router.get('/livres/:id', livreController.getOne);

// Files upload config
const livreUpload = upload.fields([
  { name: 'couverture', maxCount: 1 },
  { name: 'fichier_pdf', maxCount: 1 }
]);

router.post('/livres', authMiddleware, roleMiddleware(['Administrateur', 'Bibliothécaire']), livreUpload, livreController.create);
router.put('/livres/:id', authMiddleware, roleMiddleware(['Administrateur', 'Bibliothécaire']), livreUpload, livreController.update);
router.delete('/livres/:id', authMiddleware, roleMiddleware(['Administrateur', 'Bibliothécaire']), livreController.delete);

// ==========================================
// 4. CATEGORIES ROUTES
// ==========================================
router.get('/categories', categoryController.getAll);
router.post('/categories', authMiddleware, roleMiddleware(['Administrateur']), categoryController.create);
router.put('/categories/:id', authMiddleware, roleMiddleware(['Administrateur']), categoryController.update);
router.delete('/categories/:id', authMiddleware, roleMiddleware(['Administrateur']), categoryController.delete);

// ==========================================
// 5. BORROWS (EMPRUNTS) ROUTES
// ==========================================
router.get('/emprunts', authMiddleware, empruntController.getAll);
router.post('/emprunts', authMiddleware, roleMiddleware(['Lecteur']), empruntController.create);
router.put('/emprunts/:id/retour', authMiddleware, empruntController.retourner);

// ==========================================
// 6. RESERVATIONS ROUTES
// ==========================================
router.get('/reservations', authMiddleware, reservationController.getAll);
router.post('/reservations', authMiddleware, roleMiddleware(['Lecteur']), reservationController.create);
router.delete('/reservations/:id', authMiddleware, reservationController.cancel);
router.put('/reservations/:id/valider', authMiddleware, roleMiddleware(['Administrateur', 'Bibliothécaire']), reservationController.valider);

// ==========================================
// 7. HISTORY ROUTES
// ==========================================
router.get('/historique', authMiddleware, historiqueController.getAll);

// ==========================================
// 8. NOTIFICATIONS ROUTES
// ==========================================
router.get('/notifications', authMiddleware, notificationController.getAll);
router.put('/notifications/:id/lu', authMiddleware, notificationController.markAsRead);

// ==========================================
// 9. DASHBOARD ROUTE
// ==========================================
router.get('/dashboard', authMiddleware, roleMiddleware(['Administrateur', 'Bibliothécaire']), dashboardController.getStats);

module.exports = router;
