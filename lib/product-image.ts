// Versioned correction for the complete MK-520-MD set. Uploaded replacements remain untouched.
export function productImage(image:string|undefined):string|undefined {
 return image==='/images/catalogue-sourced/retouched-real-069-v1.webp'
  ? '/images/catalogue-sourced/koln-mk-520-md-complete-set-v2.webp' : image;
}
