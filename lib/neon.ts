'use client';

import { createClient } from '@neondatabase/neon-js';
import { BetterAuthReactAdapter } from '@neondatabase/neon-js/auth/react/adapters';

export const NEON_AUTH_URL = 'https://ep-aged-paper-bbn4adcw.neonauth.c-15.us-east-1.aws.neon.tech/midiamap/auth';
export const NEON_DATA_API_URL = 'https://ep-aged-paper-bbn4adcw.apirest.c-15.us-east-1.aws.neon.tech/midiamap/rest/v1';

export const neon = createClient<any>({
  auth: {
    adapter: BetterAuthReactAdapter(),
    url: NEON_AUTH_URL,
    allowAnonymous: true,
  },
  dataApi: { url: NEON_DATA_API_URL },
});
