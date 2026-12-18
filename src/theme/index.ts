export { colors } from './colors';

/**
 * Poppins, bundled in src/assets/fonts. Each weight is its own font file, so
 * pick the weight here instead of setting `fontWeight` (Android ignores it for
 * custom fonts).
 */
export const fonts = {
  regular: 'Poppins-Regular',
  medium: 'Poppins-Medium',
  semiBold: 'Poppins-SemiBold',
  bold: 'Poppins-Bold',
  extraBold: 'Poppins-ExtraBold',
} as const;
