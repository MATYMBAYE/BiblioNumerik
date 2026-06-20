# Rapport de Projet – BiblioNumerik

Ce document présente l'analyse fonctionnelle, la conception de la base de données, les diagrammes UML (Cas d'utilisation, Classes) et le modèle relationnel pour la plateforme de gestion de bibliothèque numérique **BiblioNumerik**.

---

## 1. Analyse Fonctionnelle

BiblioNumerik est une plateforme modulaire structurée autour de trois acteurs distincts.

### Rôles et Droits des Acteurs
1. **Lecteur**
   * **Authentification** : Création de compte, connexion avec mot de passe crypté par bcrypt, consultation et mise à jour de son profil.
   * **Consultation** : Recherche globale et filtrage thématique des livres dans le catalogue.
   * **Emprunts** : Emprunter un livre disponible pour une durée fixe de 14 jours. Téléchargement direct du document au format PDF. Notification automatique et blocage en cas de retard.
   * **Réservations** : Réserver un document actuellement emprunté par un autre utilisateur. Possibilité d'annulation.
   * **Historique** : Consulter l'historique complet de ses lectures passées.

2. **Bibliothécaire**
   * **Catalogue** : Ajouter, modifier ou supprimer des fiches de livres (y compris upload de fichiers PDF et couvertures d'images).
   * **Suivi** : Visionner tous les emprunts actifs et en retard de la bibliothèque. Valider le retour manuel des ouvrages physiques/numériques.
   * **Réservations** : Valider les réservations prioritaires en attente pour les affecter à de nouveaux emprunts.

3. **Administrateur**
   * **Gestion Utilisateurs** : Consulter tous les comptes utilisateurs du système, attribuer ou modifier les rôles (Lecteur, Bibliothécaire, Administrateur), ou supprimer des comptes.
   * **Catégories** : Administrer les catégories thématiques (CRUD).
   * **Rapports & Statistiques** : Visualiser les indicateurs clés du tableau de bord (nombre de livres totaux, disponibles, empruntés, lecteurs enregistrés, retards de restitution).

---

## 2. Diagramme de Cas d'Utilisation UML

```mermaid
usecaseDiagram
    actor Lecteur
    actor Bibliothécaire
    actor Administrateur

    left to right direction

    Lecteur --> (S'inscrire / Se connecter)
    Lecteur --> (Rechercher & Filtrer des livres)
    Lecteur --> (Emprunter un livre disponible)
    Lecteur --> (Télécharger le PDF d'un livre emprunté)
    Lecteur --> (Réserver un livre indisponible)
    Lecteur --> (Consulter son historique de lecture)

    Bibliothécaire --> (Gérer le catalogue de livres)
    Bibliothécaire --> (Valider les réservations en attente)
    Bibliothécaire --> (Suivre les retards & Valider les retours)

    Administrateur --> (Gérer les utilisateurs et les rôles)
    Administrateur --> (Gérer les catégories)
    Administrateur --> (Consulter les rapports statistiques)
```

---

## 3. Diagramme de Classes UML

Le diagramme ci-dessous illustre la structure des classes de l'application (modèles Sequelize) et leurs associations.

```mermaid
classDiagram
    class Role {
        +int id
        +string nom_role
    }

    class User {
        +int id
        +string nom
        +string prenom
        +string email
        +string password
        +int role_id
    }

    class Category {
        +int id
        +string nom
        +string description
    }

    class Livre {
        +int id
        +int categorie_id
        +string titre
        +string auteur
        +string isbn
        +string description
        +string fichier_pdf
        +string couverture
        +boolean disponible
    }

    class Emprunt {
        +int id
        +int user_id
        +int livre_id
        +date date_emprunt
        +date date_retour_prevue
        +date date_retour
        +string statut
    }

    class Reservation {
        +int id
        +int user_id
        +int livre_id
        +date date_reservation
        +string statut
    }

    class HistoriqueLecture {
        +int id
        +int user_id
        +int livre_id
        +date date_lecture
    }

    class Notification {
        +int id
        +int user_id
        +string message
        +boolean lu
    }

    Role "1" -- "*" User : a
    Category "1" -- "*" Livre : contient
    User "1" -- "*" Emprunt : effectue
    Livre "1" -- "*" Emprunt : fait l'objet de
    User "1" -- "*" Reservation : effectue
    Livre "1" -- "*" Reservation : fait l'objet de
    User "1" -- "*" HistoriqueLecture : possede
    Livre "1" -- "*" HistoriqueLecture : possede
    User "1" -- "*" Notification : recoit
```

---

## 4. Modèle Relationnel (MLD)

Les relations logiques de notre base de données MySQL `biblionumerik_db` sont configurées ainsi :

*   **Roles** (<u>id</u>, nom_role, createdAt, updatedAt)
*   **Users** (<u>id</u>, nom, prenom, email [unique], password, #role_id, createdAt, updatedAt)
    *   *Clé étrangère* : `role_id` référence `Roles(id)` (ON DELETE RESTRICT)
*   **Categories** (<u>id</u>, nom, description, createdAt, updatedAt)
*   **Livres** (<u>id</u>, #categorie_id, titre, auteur, isbn, description, fichier_pdf, couverture, disponible, createdAt, updatedAt)
    *   *Clé étrangère* : `categorie_id` référence `Categories(id)` (ON DELETE RESTRICT)
*   **Emprunts** (<u>id</u>, #user_id, #livre_id, date_emprunt, date_retour_prevue, date_retour, statut, createdAt, updatedAt)
    *   *Clé étrangère* : `user_id` référence `Users(id)` (ON DELETE CASCADE)
    *   *Clé étrangère* : `livre_id` référence `Livres(id)` (ON DELETE CASCADE)
*   **Reservations** (<u>id</u>, #user_id, #livre_id, date_reservation, statut, createdAt, updatedAt)
    *   *Clé étrangère* : `user_id` référence `Users(id)` (ON DELETE CASCADE)
    *   *Clé étrangère* : `livre_id` référence `Livres(id)` (ON DELETE CASCADE)
*   **HistoriqueLectures** (<u>id</u>, #user_id, #livre_id, date_lecture, createdAt, updatedAt)
    *   *Clé étrangère* : `user_id` référence `Users(id)` (ON DELETE CASCADE)
    *   *Clé étrangère* : `livre_id` référence `Livres(id)` (ON DELETE CASCADE)
*   **Notifications** (<u>id</u>, #user_id, message, lu, createdAt, updatedAt)
    *   *Clé étrangère* : `user_id` référence `Users(id)` (ON DELETE CASCADE)
