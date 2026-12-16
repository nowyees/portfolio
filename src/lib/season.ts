// Seasonal theme switch. Set CHRISTMAS to false (or delete src/app/components/christmas/) to turn the
// Christmas look off: snow over every page, snow piling on the top menu, and the Space orb dressed as a tree.
// `?xmas=0` / `?xmas=1` in the address overrides it for a visit, to compare.
const FLAG = true;

function readOverride() {
  try {
    const value = new URLSearchParams(window.location.search).get('xmas');
    if (value === '0' || value === '1') sessionStorage.setItem('ljw-xmas', value);
    return sessionStorage.getItem('ljw-xmas');
  } catch { return null; }
}
const override = typeof window === 'undefined' ? null : readOverride();
export const CHRISTMAS = override ? override === '1' : FLAG;
