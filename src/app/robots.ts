import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots {return {rules:{userAgent:'*',allow:process.env.ALLOW_INDEXING==='true'?'/':undefined,disallow:process.env.ALLOW_INDEXING==='true'?['/admin','/api/','/demo-enquiries','/track-booking']:'/'},sitemap:'https://www.holidaysyatri.in/sitemap.xml'};}
