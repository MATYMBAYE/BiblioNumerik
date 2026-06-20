/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Gestion de l'authentification et du profil
 *   - name: Livres
 *     description: Catalogue de livres numériques
 *   - name: Catégories
 *     description: Gestion des catégories de livres
 *   - name: Emprunts
 *     description: Enregistrement et retours des emprunts
 *   - name: Réservations
 *     description: Gestion de la file d'attente de réservations
 *   - name: Historique
 *     description: Suivi des lectures passées
 *   - name: Notifications
 *     description: Suivi et lecture des alertes utilisateur
 *   - name: Dashboard
 *     description: Statistiques d'administration
 *   - name: Utilisateurs (Admin)
 *     description: Gestion d'administration des utilisateurs et rôles
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Inscrire un nouvel utilisateur (Lecteur par défaut)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               nom:
 *                 type: string
 *               prenom:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Inscription réussie et token renvoyé.
 *       400:
 *         description: Données manquantes ou email déjà utilisé.
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Connecter un utilisateur
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Connexion réussie et token JWT renvoyé.
 *       401:
 *         description: Identifiants invalides.
 */

/**
 * @swagger
 * /auth/profile:
 *   get:
 *     summary: Récupérer le profil de l'utilisateur connecté
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil récupéré avec succès.
 *       401:
 *         description: Non authentifié.
 *   put:
 *     summary: Mettre à jour le profil de l'utilisateur connecté
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nom:
 *                 type: string
 *               prenom:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profil mis à jour.
 *       400:
 *         description: Email déjà utilisé.
 */

/**
 * @swagger
 * /livres:
 *   get:
 *     summary: Obtenir tous les livres du catalogue
 *     tags: [Livres]
 *     parameters:
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: integer
 *         description: Filtrer par identifiant de catégorie
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Recherche textuelle sur le titre ou l'auteur
 *     responses:
 *       200:
 *         description: Liste des livres renvoyée.
 *   post:
 *     summary: Créer un nouveau livre (Admin / Bibliothécaire)
 *     tags: [Livres]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - categorie_id
 *               - titre
 *               - auteur
 *             properties:
 *               categorie_id:
 *                 type: integer
 *               titre:
 *                 type: string
 *               auteur:
 *                 type: string
 *               isbn:
 *                 type: string
 *               description:
 *                 type: string
 *               couverture:
 *                 type: string
 *                 format: binary
 *               fichier_pdf:
 *                 type: string
 *                 format: binary
 *               disponible:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Livre créé avec succès.
 *       400:
 *         description: Paramètres manquants.
 *       403:
 *         description: Rôle insuffisant.
 */

/**
 * @swagger
 * /livres/{id}:
 *   get:
 *     summary: Obtenir les détails d'un livre
 *     tags: [Livres]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Livre trouvé.
 *       404:
 *         description: Livre non trouvé.
 *   put:
 *     summary: Modifier un livre existant (Admin / Bibliothécaire)
 *     tags: [Livres]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               categorie_id:
 *                 type: integer
 *               titre:
 *                 type: string
 *               auteur:
 *                 type: string
 *               isbn:
 *                 type: string
 *               description:
 *                 type: string
 *               couverture:
 *                 type: string
 *                 format: binary
 *               fichier_pdf:
 *                 type: string
 *                 format: binary
 *               disponible:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Livre mis à jour.
 *       404:
 *         description: Livre non trouvé.
 *   delete:
 *     summary: Supprimer un livre (Admin / Bibliothécaire)
 *     tags: [Livres]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Livre supprimé.
 *       404:
 *         description: Livre non trouvé.
 */

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Obtenir toutes les catégories
 *     tags: [Catégories]
 *     responses:
 *       200:
 *         description: Liste des catégories.
 *   post:
 *     summary: Créer une nouvelle catégorie (Admin uniquement)
 *     tags: [Catégories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nom
 *             properties:
 *               nom:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Catégorie créée.
 *       403:
 *         description: Rôle insuffisant.
 */

/**
 * @swagger
 * /categories/{id}:
 *   put:
 *     summary: Modifier une catégorie (Admin uniquement)
 *     tags: [Catégories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nom:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Catégorie modifiée.
 *       404:
 *         description: Non trouvé.
 *   delete:
 *     summary: Supprimer une catégorie vide (Admin uniquement)
 *     tags: [Catégories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Catégorie supprimée.
 *       400:
 *         description: Catégorie non vide.
 */

/**
 * @swagger
 * /emprunts:
 *   get:
 *     summary: Lister les emprunts (Lecteur voit les siens, Admin/Biblio voient tout)
 *     tags: [Emprunts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: integer
 *         description: Filtrer par utilisateur (réservé aux gestionnaires)
 *       - in: query
 *         name: statut
 *         schema:
 *           type: string
 *           enum: [en_cours, retourne, retard]
 *         description: Filtrer par statut
 *     responses:
 *       200:
 *         description: Liste des emprunts renvoyée.
 *   post:
 *     summary: Emprunter un livre disponible (Lecteur uniquement)
 *     tags: [Emprunts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - livre_id
 *             properties:
 *               livre_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Emprunt enregistré avec succès.
 *       400:
 *         description: Livre indisponible ou déjà emprunté par l'utilisateur.
 */

/**
 * @swagger
 * /emprunts/{id}/retour:
 *   put:
 *     summary: Enregistrer le retour d'un livre emprunté
 *     tags: [Emprunts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Livre retourné. Met à jour les réservations et le stock.
 *       404:
 *         description: Emprunt non trouvé.
 */

/**
 * @swagger
 * /reservations:
 *   get:
 *     summary: Lister les réservations (Lecteur voit les siennes, Admin/Biblio voient tout)
 *     tags: [Réservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: statut
 *         schema:
 *           type: string
 *           enum: [en_attente, validee, annulee]
 *     responses:
 *       200:
 *         description: Liste des réservations.
 *   post:
 *     summary: Réserver un livre indisponible (Lecteur uniquement)
 *     tags: [Réservations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - livre_id
 *             properties:
 *               livre_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Réservation effectuée.
 *       400:
 *         description: Le livre est disponible ou l'utilisateur l'emprunte déjà.
 */

/**
 * @swagger
 * /reservations/{id}:
 *   delete:
 *     summary: Annuler une réservation (Créateur de la résa ou Admin/Biblio)
 *     tags: [Réservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Réservation annulée.
 *       403:
 *         description: Droit insuffisant.
 */

/**
 * @swagger
 * /reservations/{id}/valider:
 *   put:
 *     summary: Valider une réservation pour en faire un emprunt (Admin / Bibliothécaire)
 *     tags: [Réservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Réservation validée, emprunt créé.
 *       400:
 *         description: Le livre est toujours emprunté par un autre, ou une réservation plus ancienne a la priorité.
 */

/**
 * @swagger
 * /historique:
 *   get:
 *     summary: Récupérer l'historique des lectures
 *     tags: [Historique]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Historique de lecture retourné.
 */

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: Lister les notifications de l'utilisateur connecté
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications renvoyées.
 */

/**
 * @swagger
 * /notifications/{id}/lu:
 *   put:
 *     summary: Marquer une notification comme lue
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Notification marquée comme lue.
 */

/**
 * @swagger
 * /dashboard:
 *   get:
 *     summary: Récupérer les statistiques d'administration (Admin / Bibliothécaire)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques retournées avec succès.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 livres_total:
 *                   type: integer
 *                 livres_disponibles:
 *                   type: integer
 *                 livres_empruntes:
 *                   type: integer
 *                 lecteurs_total:
 *                   type: integer
 *                 emprunts_en_cours:
 *                   type: integer
 *                 retards:
 *                   type: integer
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Lister tous les utilisateurs (Admin uniquement)
 *     tags: [Utilisateurs (Admin)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des utilisateurs.
 */

/**
 * @swagger
 * /users/roles:
 *   get:
 *     summary: Obtenir tous les rôles du système (Admin uniquement)
 *     tags: [Utilisateurs (Admin)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des rôles.
 */

/**
 * @swagger
 * /users/{id}/role:
 *   put:
 *     summary: Attribuer un nouveau rôle à un utilisateur (Admin uniquement)
 *     tags: [Utilisateurs (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role_id
 *             properties:
 *               role_id:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Rôle utilisateur mis à jour.
 *       400:
 *         description: Modification invalide (ex. modifier son propre rôle).
 */
