// AMFI Master Circular for MFDs (Jan 2026):
//  - 1.3.5: an MFD's name must reflect its registration and it must state
//    clearly that it is acting as an MFD.
//  - 1.3.6: name + tagline + ARN shown together, clear and legible, on
//    every form of communication (website included).
//  - 3.6:  distributors also registered with AMFI for SIFs must use the
//    tagline "AMFI Registered Mutual Fund Distributor & SIF Distributor".
// The ARN is held in the individual's name; Vemuri Financial Services is
// the brand. Taglines stay in English in every language — they are the
// prescribed regulatory wording, not UI copy.
export const ARN = 'ARN-302882'
export const ARN_HOLDER = 'Sita Rama Ranganadha Ramanujadasu Vemuri'
export const BRAND = 'Vemuri Financial Services'

// Flip to true only once AMFI registration under the SIF category is
// granted (needs NISM Series-XIII + separate AMFI SIF registration).
export const SIF_DISTRIBUTOR = false
export const TAGLINE = SIF_DISTRIBUTOR
  ? 'AMFI Registered Mutual Fund Distributor & SIF Distributor'
  : 'AMFI-registered Mutual Fund Distributor'
