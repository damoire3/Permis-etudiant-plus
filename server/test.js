const bcrypt = require('bcryptjs');
const hash = '$2b$10$lKDGsicaY4DPzgqe.e.0b.SjHPv7RNTixCs0pMNVFAj/6KbHxLFN.';
bcrypt.compare('Admin2026!', hash).then(function(r) { console.log('Resultat:', r); });