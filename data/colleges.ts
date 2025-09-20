import { College } from '../types';
import { iits } from './iits';
import { nits } from './nits';
import { govtColleges } from './govtColleges';
import { pvtColleges } from './pvtColleges';
import { internationalColleges } from './internationalColleges';

// Export individual categories for specific filtering
export { iits, nits, govtColleges, pvtColleges, internationalColleges };

// Export a combined array for general use (e.g., searching all colleges)
export const colleges: College[] = [
    ...iits,
    ...nits,
    ...govtColleges,
    ...pvtColleges,
    ...internationalColleges
];
