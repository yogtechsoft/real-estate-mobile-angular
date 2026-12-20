export interface Property { id:number; title:string; description:string; propertyType:string; category?:string; listingType:string; price:number; location:string; address?:string; bedrooms?:number; bathrooms?:number; areaSqft?:number; amenities?:string; imageUrl?:string; featured:boolean; }
export interface PropertyPage { content:Property[]; page:number; totalPages:number; totalElements:number; }
