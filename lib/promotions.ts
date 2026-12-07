import type {Product} from './catalogue-utils';
// A configured percentage alone is not enough: only advertise a real, priced reduction.
export function isCurrentPromotion(product:Pick<Product,'price'|'originalPrice'|'discount'|'isDemo'|'availability'>){
 return !product.isDemo&&product.availability!=='out_of_stock'&&Number.isFinite(product.discount)&&product.discount>0&&product.discount<=100&&product.price!==null&&product.originalPrice!==null&&Number.isFinite(product.price)&&Number.isFinite(product.originalPrice)&&product.price>=0&&product.originalPrice>product.price;
}
