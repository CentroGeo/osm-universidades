const databasePool = require('../config/db');
const { searchEduByNameStrict } = require('../osm/overpassEduNameStrict.node12');
const controllersEduByNameStrict = {};

// Front manda bbox como: minLon,minLat,maxLon,maxLat
function parseBboxParam(bboxStr) {
  const nums = String(bboxStr || '').split(',').map(s => Number(s.trim()));
  if (nums.length !== 4 || nums.some(n => Number.isNaN(n))) return null;
  const minLon = nums[0], minLat = nums[1], maxLon = nums[2], maxLat = nums[3];
  if (minLon >= maxLon || minLat >= maxLat) return null;
  if (minLon < -180 || maxLon > 180 || minLat < -90 || maxLat > 90) return null;
  // Overpass: (minLat,minLon,maxLat,maxLon)
  return [minLat, minLon, maxLat, maxLon];
}


controllersEduByNameStrict.states = async (req, res) => {
	let query = `
			SELECT ent.entidad_cvegeo, ent.entidad_nombre,
			ROUND(ST_XMin(ST_Envelope(ent.entidad_geom_4326))::numeric, 2) AS min_x,
			ROUND(ST_YMin(ST_Envelope(ent.entidad_geom_4326))::numeric, 2) AS min_y,
			ROUND(ST_XMax(ST_Envelope(ent.entidad_geom_4326))::numeric, 2) AS max_x,
			ROUND(ST_YMax(ST_Envelope(ent.entidad_geom_4326))::numeric, 2) AS max_y
			FROM dim_entidad ent
	`	
		try {
			const { rows } = await databasePool.query({
				text: query
			});

			return res.status(200).send({
				total: rows.length,
				states: rows
			});
		} catch (error) {
			console.log(error)
			return res.status(400).send({ 
				status: 'Error',
				error: error,
				message: error.message 
			
			});
		}		
	
}


controllersEduByNameStrict.statesById = async (req, res) => {
	let query = `
			SELECT ent.entidad_cvegeo, ent.entidad_nombre,
			ROUND(ST_XMin(ST_Envelope(ent.entidad_geom_4326))::numeric, 2) AS min_x,
			ROUND(ST_YMin(ST_Envelope(ent.entidad_geom_4326))::numeric, 2) AS min_y,
			ROUND(ST_XMax(ST_Envelope(ent.entidad_geom_4326))::numeric, 2) AS max_x,
			ROUND(ST_YMax(ST_Envelope(ent.entidad_geom_4326))::numeric, 2) AS max_y
			FROM dim_entidad ent
			where ent.entidad_cvegeo = $1
	`	
		try {
			const { rows } = await databasePool.query({
				text: query,
				values: [req.params.id]
			});

			return res.status(200).send({
				total: rows.length,
				states: rows
			});
		} catch (error) {
			console.log(error)
			return res.status(400).send({ 
				status: 'Error',
				error: error,
				message: error.message 
			
			});
		}		
	
}


controllersEduByNameStrict.localities = async (req, res) => {	
	let query = `
			select mun.entidad_cvegeo, mun.municipio_cvegeo, mun.municipio_nombre,
			ROUND(ST_XMin(ST_Envelope(mun.municipio_geom_4326))::numeric, 2) AS min_x,
			ROUND(ST_YMin(ST_Envelope(mun.municipio_geom_4326))::numeric, 2) AS min_y,
			ROUND(ST_XMax(ST_Envelope(mun.municipio_geom_4326))::numeric, 2) AS max_x,
			ROUND(ST_YMax(ST_Envelope(mun.municipio_geom_4326))::numeric, 2) AS max_y
			FROM dim_municipio mun		
			where mun.entidad_cvegeo = $1	
	`	
		try {
			const { rows } = await databasePool.query({
				text: query,
				values: [req.params.id]
			});

			return res.status(200).send({
				total: rows.length,
				localities: rows
			});
		} catch (error) {
			console.log(error)
			return res.status(400).send({ 
				status: 'Error',
				error: error,
				message: error.message 
			
			});
		}		
	
}

controllersEduByNameStrict.localitiesById = async (req, res) => {	
	let query = `
			select mun.entidad_cvegeo, mun.municipio_cvegeo, mun.municipio_nombre,
			ROUND(ST_XMin(ST_Envelope(mun.municipio_geom_4326))::numeric, 2) AS min_x,
			ROUND(ST_YMin(ST_Envelope(mun.municipio_geom_4326))::numeric, 2) AS min_y,
			ROUND(ST_XMax(ST_Envelope(mun.municipio_geom_4326))::numeric, 2) AS max_x,
			ROUND(ST_YMax(ST_Envelope(mun.municipio_geom_4326))::numeric, 2) AS max_y
			FROM dim_municipio mun		
			where mun.entidad_cvegeo = $1 and mun.municipio_cvegeo = $2
	`	
		try {
			const { rows } = await databasePool.query({
				text: query,
				values: [req.params.id, req.params.loc_id]
			});

			return res.status(200).send({
				total: rows.length,
				localities: rows
			});
		} catch (error) {
			console.log(error)
			return res.status(400).send({ 
				status: 'Error',
				error: error,
				message: error.message 
			
			});
		}		
	
}


/*
  example:
    información devuelta de la api de localities registro de Mérida:
    GET /api/states/31/localities

      entidad_cvegeo	"31"
      municipio_cvegeo	"31050"
      municipio_nombre	"Mérida"
      min_x	"-89.80"
      min_y	"20.70"
      max_x	"-89.45"
      max_y	"21.19"
    
    Api para obtener la universidad anahuac de Mérida:
    GET /api/osm/edu/by-name/strict?&q=anahua&limit=10&bbox=-89.80%2C20.70%2C-89.45%2C21.19
*/
controllersEduByNameStrict.eduByNameStrict = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    if (q.length < 2) {
      return res.status(400).json({ error: 'q debe tener >= 2 caracteres' });
    }

    const state = req.query.state ? String(req.query.state).trim() : '';
    // Nota: si llega bbox, el estado es opcional
    const limit = Math.min(parseInt(req.query.limit || '20', 10), 50);
    const bboxOW = req.query.bbox ? parseBboxParam(req.query.bbox) : null;
	const locality = req.query.locality ? String(req.query.locality) : '';

    const out = await searchEduByNameStrict({
      q,
      limit,
      state,
      bbox: bboxOW
    });

    // Headers de diagnóstico
    const meta = (out && out.meta) ? out.meta : {};
    res.set('X-Area-Plan', meta.areaPlan || '');
    res.set('X-State-ISO', meta.stateISO || '');
    res.set('X-Overpass-Url', meta.overpassUrl || '');
    if (meta.bbox) res.set('X-BBOX', String(meta.bbox.join(',')));
    if (meta.stateBBox) res.set('X-State-BBox', String(meta.stateBBox.join(',')));
    if (meta.cache) res.set('X-Cache', String(meta.cache));
	
	resp_feature = [];
	for (const feature of out.geojson.features) {

		const query = `
			SELECT ST_Contains(
				mun.municipio_geom_4326,
				ST_SetSRID(ST_MakePoint($1, $2), 4326)
			) AS point_in_entidad
			FROM dim_municipio mun
			WHERE mun.municipio_cvegeo = $3;
		`;
	
		const { rows } = await databasePool.query({
			text: query,
			values: [
				feature.geometry.coordinates[0], // x
				feature.geometry.coordinates[1], // y
				locality
			]
		});
		
		if(rows.length > 0 && rows[0].point_in_entidad === true) {
			resp_feature.push(feature);	
		}
		console.log(rows, out.geojson.features.length)
	}

	console.log(resp_feature.length)
	out.geojson.features = resp_feature;
    return res.status(200).json(out.geojson);
  } catch (e) {
    if (e && (e.name === 'AbortError' || e.code === 'ABORT_ERR')) {
      return res.status(504).json({ error: 'Timeout de Overpass' });
    }
    return res.status(502).json({ error: 'Error consultando Overpass', detail: (e && e.message) ? e.message : String(e) });
  }
};

module.exports = controllersEduByNameStrict;
