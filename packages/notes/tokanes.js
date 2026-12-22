/** Quiet Ledger colour tokens: 12 values, nothing else. */

// Web + Electron (Tailwind v3.4+ / v4 compatible, oklch)
const webColors = {
    'light-primary': 'oklch(0.353 0.087 260.4)', // primary, ring
    'light-on-primary': 'oklch(0.979 0.007 88.6)', // primary-foreground
    'light-surface': 'oklch(0.979 0.007 88.6)', // background, card, popover
    'light-on-surface': 'oklch(0.218 0.004 264.5)', // foreground
    'light-on-surface-variant': 'oklch(0.503 0.010 91.6)', // muted-foreground
    'light-outline': 'oklch(0.907 0.014 88.7)', // border

    'dark-primary': 'oklch(0.749 0.079 262.5)',
    'dark-on-primary': 'oklch(0.204 0.013 264.2)',
    'dark-surface': 'oklch(0.231 0.006 271.2)',
    'dark-on-surface': 'oklch(0.937 0.008 91.5)',
    'dark-on-surface-variant': 'oklch(0.709 0.009 91.5)',
    'dark-outline': 'oklch(0.333 0.009 268.4)',
};

// Mobile (Expo / React Native / NativeWind): sRGB hex, round-tripped from the oklch values above
const mobileColors = {
    'light-primary': '#1F3A68',
    'light-on-primary': '#FAF8F3',
    'light-surface': '#FAF8F3',
    'light-on-surface': '#191A1C',
    'light-on-surface-variant': '#66645E',
    'light-outline': '#E4E0D6',

    'dark-primary': '#93AEE0',
    'dark-on-primary': '#14171D',
    'dark-surface': '#1C1D20',
    'dark-on-surface': '#ECEAE4',
    'dark-on-surface-variant': '#A3A19B',
    'dark-outline': '#34363B',
};

// Web / Electron config. In the mobile app's config, use `mobileColors` instead.
module.exports = {
    darkMode: 'class',
    theme: { extend: { colors: webColors } },
    webColors,
    mobileColors,
};