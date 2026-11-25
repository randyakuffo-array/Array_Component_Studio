/** Documented Array sandbox identities for Test User creation. */

const KBA_KNOWN_ANSWERS = [
  '$200 - $249',
  '$385 - $484',
  '2021',
  '5518',
  '7515',
  'Ashwood',
  'ASI Medical',
  'Bachelor Degree',
  'Bechtelcon',
  'Bethel',
  'BMW X5',
  'Ford F100 Pickup',
  'Carroll County Bank &',
  'Dentist / Dental Hygienist',
  'Dr Ralph Alperin MD',
  'Dr Ira Adler',
  'Great Financial SVC',
  'Histo Tec Laboratory',
  'IEC',
  'KIA Sorento',
  'Lynn Lee Const Co In',
  'Maggies Flowers & Gift',
  'Morrison Mahoney Miller',
  'New Hampshire',
  'Sallie Mae Servicing',
  'SN Katz Jewelry',
  'The Toronto-Dominion Bank',
  'Toyota Highlander',
  'Tuscaloosa',
  'Volkswagen Passat',
  'Wells Fargo & Company'
];

const TU_OTP = '12345';
const PHONE_TU = '4045049006';
const PHONE_EFX = '6660000001';

/**
 * @typedef {'efx'|'exp'|'tui'} Provider
 * @typedef {{
 *   id: string,
 *   name: string,
 *   providers: Provider[],
 *   notes?: string,
 *   profiles: Record<string, object>
 * }} SandboxIdentity
 */

/** @type {SandboxIdentity[]} */
const SANDBOX_IDENTITIES = [
  {
    id: 'atkzh-ovrvqcx',
    name: 'Atkzh Ovrvqcx',
    providers: ['efx'],
    notes: 'Equifax VantageScore 3',
    profiles: {
      efx: {
        firstName: 'ATKZH', lastName: 'OVRVQCX', ssn: '666024972', dob: '1967-09-12',
        phoneNumber: '4045049006',
        address: { street: 'AD8 3678', city: 'AUSTIN', state: 'TX', zip: '78980', country: 'US' }
      }
    }
  },
  {
    id: 'bdazftwb-xtfkzdjz',
    name: 'Bdazftwb Xtfkzdjz',
    providers: ['efx'],
    notes: 'Equifax VantageScore 3',
    profiles: {
      efx: {
        firstName: 'BDAZFTWB', lastName: 'XTFKZDJZ', ssn: '666021710', dob: '1965-09-02',
        phoneNumber: PHONE_EFX,
        address: { street: 'AD8 65', city: 'LEHIGH VALLEY', state: 'PA', zip: '18098', country: 'US' }
      }
    }
  },
  {
    id: 'brenda-gray',
    name: 'Brenda Gray',
    providers: ['tui'],
    notes: 'TransUnion VantageScore 4 · OTP',
    profiles: {
      tui: {
        firstName: 'Brenda', lastName: 'Gray', ssn: '666526018', dob: '1955-11-01',
        phoneNumber: PHONE_TU,
        address: { street: '1571 WILLOW PARK DR APT 426', city: 'CHARLOTTE', state: 'NC', zip: '28205', country: 'US' }
      }
    }
  },
  {
    id: 'dalton-lot',
    name: 'Dalton Lot',
    providers: ['tui'],
    notes: 'TransUnion VantageScore 3 · OTP',
    profiles: {
      tui: {
        firstName: 'DALTON', lastName: 'LOT', dob: '1955-01-01', ssn: '666603445',
        phoneNumber: PHONE_TU,
        address: { street: '758 E 103RD ST', city: 'CLEVELAND', state: 'OH', zip: '44108', country: 'US' }
      }
    }
  },
  {
    id: 'donald-blair',
    name: 'Donald Blair',
    providers: ['efx', 'exp', 'tui'],
    notes: '3-bureau · SMFA / KBA / OTP',
    profiles: {
      efx: {
        firstName: 'DONALD', lastName: 'BLAIR', dob: '1939-09-20', ssn: '666285344',
        phoneNumber: PHONE_EFX,
        address: { street: '3627 W POPLAR ST', city: 'SAN ANTONIO', state: 'TX', zip: '78228', country: 'US' }
      },
      tui: {
        firstName: 'DONALD', lastName: 'BLAIR', dob: '1939-09-20', ssn: '666285344',
        phoneNumber: PHONE_TU,
        address: { street: '3627 W POPLAR ST', city: 'SAN ANTONIO', state: 'TX', zip: '78228', country: 'US' }
      }
    }
  },
  {
    id: 'donna-kohler',
    name: 'Donna Kohler',
    providers: ['efx'],
    notes: 'Equifax VantageScore 3',
    profiles: {
      efx: {
        firstName: 'DONNA', lastName: 'KOHLER', dob: '1930-01-01', ssn: '666640946',
        phoneNumber: PHONE_EFX,
        address: { street: '5505 24TH AVE', city: 'SEATTLE', state: 'WA', zip: '98107', country: 'US' }
      }
    }
  },
  {
    id: 'dxpumeh-xsrcs',
    name: 'Dxpumeh Xsrcs',
    providers: ['efx'],
    notes: 'Equifax VantageScore 3',
    profiles: {
      efx: {
        firstName: 'DXPUMEH', lastName: 'XSRCS', ssn: '666022614', dob: '1961-11-23',
        phoneNumber: PHONE_EFX,
        address: { street: 'A8 730', city: 'HOUSTON', state: 'TX', zip: '77068', country: 'US' }
      }
    }
  },
  {
    id: 'eidtest-itintest',
    name: 'Eidtest Itintest (ITIN)',
    providers: ['efx'],
    notes: 'Equifax · ITIN',
    profiles: {
      efx: {
        firstName: 'EIDTEST', lastName: 'ITINTEST', ssn: '955726666', dob: '1991-06-09',
        phoneNumber: PHONE_EFX,
        address: { street: '25 TRIANGLE PARK', city: 'CONCORD', state: 'NH', zip: '03301', country: 'US' }
      }
    }
  },
  {
    id: 'elrl-bijk',
    name: 'Elrl Bijk (ITIN)',
    providers: ['efx'],
    notes: 'Equifax · ITIN',
    profiles: {
      efx: {
        firstName: 'ELRL', lastName: 'BIJK', dob: '2007-12-12', ssn: '998847451',
        phoneNumber: PHONE_EFX,
        address: { street: '869 HIJKLGN ST', city: 'TELLURIDE', state: 'CO', zip: '81435', country: 'US' }
      }
    }
  },
  {
    id: 'hcjkfm-hcje',
    name: 'Hcjkfm Hcje (ITIN)',
    providers: ['efx'],
    notes: 'Equifax · ITIN',
    profiles: {
      efx: {
        firstName: 'HCJKFM', lastName: 'HCJE', dob: '1996-01-16', ssn: '998871942',
        phoneNumber: PHONE_EFX,
        address: { street: '6579 HCDELGHOJQLMN ST', city: 'HURLOCK', state: 'MD', zip: '21643', country: 'US' }
      }
    }
  },
  {
    id: 'hopks-efgwq',
    name: 'Hopks Efgwq (ITIN)',
    providers: ['efx'],
    notes: 'Equifax · ITIN',
    profiles: {
      efx: {
        firstName: 'HOPKS', lastName: 'EFGWQ', dob: '1987-10-07', ssn: '998874655',
        phoneNumber: PHONE_EFX,
        address: { street: '3610 BCDEF ST', city: 'TOLAR', state: 'TX', zip: '76476', country: 'US' }
      }
    }
  },
  {
    id: 'james-holloway',
    name: 'James Holloway',
    providers: ['tui'],
    notes: 'TransUnion FICO · OTP',
    profiles: {
      tui: {
        firstName: 'JAMES', lastName: 'HOLLOWAY', ssn: '666600312', dob: '1962-07-01',
        phoneNumber: PHONE_TU,
        address: { street: '192 HUNTERS GREEN LN', city: 'EUREKA', state: 'MO', zip: '63025', country: 'US' }
      }
    }
  },
  {
    id: 'jennifer-sprier',
    name: 'Jennifer Sprier',
    providers: ['tui'],
    notes: 'TransUnion FICO · OTP',
    profiles: {
      tui: {
        firstName: 'JENNIFER', lastName: 'SPRIER', dob: '1976-07-01', ssn: '666688538',
        phoneNumber: PHONE_TU,
        address: { street: '1601 BROWN ST', city: 'ABILINE', state: 'KS', zip: '67410', country: 'US' }
      }
    }
  },
  {
    id: 'kimberly-olstrup',
    name: 'Kimberly Olstrup',
    providers: ['tui'],
    notes: 'TransUnion VantageScore 3 · OTP',
    profiles: {
      tui: {
        firstName: 'KIMBERLY', lastName: 'OLSTRUP', dob: '1947-01-01', ssn: '666561858',
        phoneNumber: PHONE_TU,
        address: { street: '125 W 100 N', city: 'JEROME', state: 'ID', zip: '83338', country: 'US' }
      }
    }
  },
  {
    id: 'moon-cho',
    name: 'Moon Cho',
    providers: ['tui'],
    notes: 'TransUnion VantageScore 4 · OTP',
    profiles: {
      tui: {
        firstName: 'Moon', lastName: 'Cho', ssn: '666544093', dob: '1951-11-01',
        phoneNumber: PHONE_TU,
        address: { street: '162 WILLIS LAKE RD', city: 'NORMAN PARK', state: 'GA', zip: '31771', country: 'US' }
      }
    }
  },
  {
    id: 'richard-johannes',
    name: 'Richard Johannes',
    providers: ['tui'],
    notes: 'TransUnion VantageScore 4 · OTP',
    profiles: {
      tui: {
        firstName: 'Richard', lastName: 'Johannes', ssn: '666479414', dob: '1981-11-01',
        phoneNumber: PHONE_TU,
        address: { street: '11321 NW 18TH DR APT 308', city: 'POMPANO BEACH', state: 'FL', zip: '33069', country: 'US' }
      }
    }
  },
  {
    id: 'robert-davis',
    name: 'Robert Davis',
    providers: ['tui'],
    notes: 'TransUnion FICO · OTP',
    profiles: {
      tui: {
        firstName: 'ROBERT', lastName: 'DAVIS', dob: '1970-07-01', ssn: '666816516',
        phoneNumber: PHONE_TU,
        address: { street: '2317 WEXFORD RD', city: 'LATHROP', state: 'MO', zip: '64465', country: 'US' }
      }
    }
  },
  {
    id: 'taylor-davis',
    name: 'Taylor Davis',
    providers: ['tui'],
    notes: 'TransUnion VantageScore 4 · OTP',
    profiles: {
      tui: {
        firstName: 'Taylor', lastName: 'Davis', ssn: '666202200', dob: '1990-11-01',
        phoneNumber: PHONE_TU,
        address: { street: '114612 W MOSS SPRINGS RD', city: 'ANTHEM', state: 'AZ', zip: '85086', country: 'US' }
      }
    }
  },
  {
    id: 'thomas-devos',
    name: 'Thomas Devos',
    providers: ['efx', 'exp', 'tui'],
    notes: '3-bureau · SMFA / KBA / OTP',
    profiles: {
      efx: {
        firstName: 'THOMAS', lastName: 'DEVOS', dob: '1957-09-06', ssn: '666023511',
        phoneNumber: PHONE_EFX,
        address: { street: '1206 BEAR CREEK RD APT 110', city: 'TUSCALOOSA', state: 'AL', zip: '35405', country: 'US' }
      },
      tui: {
        firstName: 'THOMAS', lastName: 'DEVOS', dob: '1957-09-06', ssn: '666023511',
        phoneNumber: PHONE_TU,
        address: { street: '1206 BEAR CREEK RD APT 110', city: 'TUSCALOOSA', state: 'AL', zip: '35405', country: 'US' }
      }
    }
  },
  {
    id: 'thomas-friedman',
    name: 'Thomas Friedman',
    providers: ['tui'],
    notes: 'TransUnion VantageScore 3 · OTP',
    profiles: {
      tui: {
        firstName: 'THOMAS', lastName: 'FRIEDMAN', dob: '1975-01-01', ssn: '666234390',
        phoneNumber: PHONE_TU,
        address: { street: '535 30 RD A', city: 'GRAND JUNCTION', state: 'CO', zip: '81504', country: 'US' }
      }
    }
  },
  {
    id: 'tippy-dowell',
    name: 'Tippy Dowell',
    providers: ['tui'],
    notes: 'TransUnion FICO · OTP',
    profiles: {
      tui: {
        firstName: 'TIPPY', lastName: 'DOWELL', dob: '1955-07-01', ssn: '666364030',
        phoneNumber: PHONE_TU,
        address: { street: '1229 BLUESTONE TE', city: 'SAINT LOUIS', state: 'MO', zip: '63119', country: 'US' }
      }
    }
  }
];

function listSandboxIdentities() {
  return SANDBOX_IDENTITIES.map(({ id, name, providers, notes }) => ({ id, name, providers, notes }));
}

function getSandboxIdentity(id) {
  return SANDBOX_IDENTITIES.find(i => i.id === id) || null;
}

/** Pick create-user PII for selected providers (TU-only → TU phone; otherwise prefer efx/exp profile). */
function buildUserPayload(identityId, appKey, selectedProviders) {
  const identity = getSandboxIdentity(identityId);
  if (!identity) throw new Error(`Unknown sandbox identity: ${identityId}`);
  const providers = (selectedProviders || identity.providers).filter(p => identity.providers.includes(p));
  if (!providers.length) throw new Error('Select at least one bureau for this identity.');

  const onlyTui = providers.length === 1 && providers[0] === 'tui';
  const profileKey = onlyTui && identity.profiles.tui
    ? 'tui'
    : (identity.profiles.efx ? 'efx' : Object.keys(identity.profiles)[0]);
  const profile = identity.profiles[profileKey];
  if (!profile) throw new Error(`No PII profile for ${identity.name}`);

  return {
    appKey,
    ...profile,
    address: { ...profile.address, country: profile.address.country || 'US' }
  };
}

module.exports = {
  KBA_KNOWN_ANSWERS,
  TU_OTP,
  SANDBOX_IDENTITIES,
  listSandboxIdentities,
  getSandboxIdentity,
  buildUserPayload
};
