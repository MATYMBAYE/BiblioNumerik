'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Roles
    await queryInterface.bulkInsert('Roles', [
      { id: 1, nom_role: 'Administrateur', createdAt: new Date(), updatedAt: new Date() },
      { id: 2, nom_role: 'Bibliothécaire', createdAt: new Date(), updatedAt: new Date() },
      { id: 3, nom_role: 'Lecteur', createdAt: new Date(), updatedAt: new Date() }
    ], {});

    // 2. Categories
    await queryInterface.bulkInsert('Categories', [
      { id: 1, nom: 'Informatique', description: 'Développement, bases de données, réseaux et IA', createdAt: new Date(), updatedAt: new Date() },
      { id: 2, nom: 'Sciences', description: 'Physique, mathématiques, biologie et espace', createdAt: new Date(), updatedAt: new Date() },
      { id: 3, nom: 'Littérature', description: 'Romans, poésie et théâtre classique/moderne', createdAt: new Date(), updatedAt: new Date() },
      { id: 4, nom: 'Histoire', description: 'Histoire mondiale et biographies historiques', createdAt: new Date(), updatedAt: new Date() }
    ], {});

    // 3. Users
    const salt = bcrypt.genSaltSync(10);
    const passwordAdmin = bcrypt.hashSync('admin123', salt);
    const passwordBiblio = bcrypt.hashSync('biblio123', salt);
    const passwordLecteur = bcrypt.hashSync('lecteur123', salt);

    await queryInterface.bulkInsert('Users', [
      {
        id: 1,
        nom: 'Mbaye',
        prenom: 'Maty',
        email: 'admin@biblio.sn',
        password: passwordAdmin,
        role_id: 1, // Administrateur
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 2,
        nom: 'Martin',
        prenom: 'Alicia',
        email: 'biblio@biblio.sn',
        password: passwordBiblio,
        role_id: 2, // Bibliothécaire
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 3,
        nom: 'Bernard',
        prenom: 'Lucas',
        email: 'lecteur@biblio.sn',
        password: passwordLecteur,
        role_id: 3, // Lecteur
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});

    // 4. Livres
    await queryInterface.bulkInsert('Livres', [
      {
        id: 1,
        categorie_id: 1,
        titre: 'Apprendre JavaScript et Node.js',
        auteur: 'John Doe',
        auteur_biographie: 'John Doe est un développeur full stack renommé et enseignant spécialisé dans l\'écosystème JavaScript, avec plus de 15 ans d\'expérience dans le web.',
        isbn: '978-3-16-148410-0',
        description: 'Un guide complet pour maîtriser le développement web moderne avec JS et Node.',
        fichier_pdf: 'javascript_guide.pdf',
        couverture: 'javascript_cover.jpg',
        disponible: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 2,
        categorie_id: 1,
        titre: 'Bases de Données SQL & NoSQL',
        auteur: 'Jane Smith',
        auteur_biographie: 'Jane Smith est une architecte de bases de données et consultante experte en optimisation de systèmes de stockage d\'informations et de Big Data.',
        isbn: '978-1-40-289462-6',
        description: 'Comprendre la modélisation de données, le SQL et les architectures NoSQL.',
        fichier_pdf: 'database_sql_nosql.pdf',
        couverture: 'database_cover.jpg',
        disponible: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 3,
        categorie_id: 2,
        titre: 'La Physique Quantique pour Tous',
        auteur: 'Albert Einstein II',
        auteur_biographie: 'Albert Einstein II est un chercheur en physique théorique et vulgarisateur scientifique, passionné par la transmission des mystères de l\'infiniment petit.',
        isbn: '978-0-12-345678-9',
        description: 'Une introduction accessible aux concepts fascinants de la mécanique quantique.',
        fichier_pdf: 'physique_quantique.pdf',
        couverture: 'quantique_cover.jpg',
        disponible: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 4,
        categorie_id: 3,
        titre: 'Les Misérables',
        auteur: 'Victor Hugo',
        auteur_biographie: 'Victor Hugo (1802-1885) est l\'un des plus grands écrivains, poètes et dramaturges de la langue française, figure emblématique du mouvement romantique et grand engagé politique.',
        isbn: '978-2-07-040924-2',
        description: 'Le chef-d’œuvre incontournable de Victor Hugo narrant la rédemption de Jean Valjean.',
        fichier_pdf: 'les_miserables.pdf',
        couverture: 'miserables_cover.jpg',
        disponible: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Livres', null, {});
    await queryInterface.bulkDelete('Users', null, {});
    await queryInterface.bulkDelete('Categories', null, {});
    await queryInterface.bulkDelete('Roles', null, {});
  }
};
