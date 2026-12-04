import { config } from 'dotenv';

/** Carga backend/.env antes de importar los módulos que leen configuración. */
config({ quiet: true });
