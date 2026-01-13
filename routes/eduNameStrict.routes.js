const express = require('express');
const router = express.Router();
const controllersEduByNameStrict = require('../controllers/eduNameStrict.controller');

/**
 * GET /api/osm/edu/by-name/strict
 * Params:
 *   - q: string (>=2)
 *   - state: string (ISO 3166-2 o nombre, opcional si hay bbox)
 *   - limit: number (opcional, 10–50 recomendado)
 *   - bbox: string (opcional) => minLon,minLat,maxLon,maxLat
 *        Ej: bbox=-99.24,19.283,-99.12,19.38
 * Nota: si llega bbox, se prioriza plan "bbox"; si no, se usa área por estado.
 */
router.get('/api/countries', controllersEduByNameStrict.countries);
router.get('/api/countries/:id', controllersEduByNameStrict.countryById);

router.get('/api/countries/:id/states', controllersEduByNameStrict.states);
router.get('/api/states/:id', controllersEduByNameStrict.statesById);

router.get('/api/states/:id/localities', controllersEduByNameStrict.localities);
router.get('/api/localities/:loc_id', controllersEduByNameStrict.localitiesById);

router.get('/api/osm/edu/by-name/strict', controllersEduByNameStrict.eduByNameStrict);


module.exports = router;
